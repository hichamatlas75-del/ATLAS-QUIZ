/**
 * ATLAS QUIZ — Virtual Currency (ATLAS COINS), Lifelines & Shop Economy Engine
 * Enforces anti-abuse deduplication (no double rewards) and zero real-money transactions.
 */

import { LIFELINES, SHOP_ITEMS, PLAYER_LEVELS } from '../data/game-rules.js';
import { computePlayerLevel, evaluateNewBadges } from './progression-engine.js';
import { getLocalDateKey, getWeekKey, getMonthKey } from '../core/storage.js';

export function canAffordLifeline(state, lifelineId, usedCountsInMatch = {}) {
  const rule = LIFELINES[lifelineId];
  if (!rule) return { allowed: false, reason: 'invalid_lifeline' };
  const used = usedCountsInMatch[lifelineId] || 0;
  if (used >= rule.maxPerMatch) return { allowed: false, reason: 'limit_reached' };
  if (state.coins < rule.cost) return { allowed: false, reason: 'insufficient_coins' };
  return { allowed: true, cost: rule.cost, remainingUses: rule.maxPerMatch - used };
}

export function spendLifelineCoins(store, lifelineId) {
  const rule = LIFELINES[lifelineId];
  if (!rule) return false;
  const currentCoins = store.getState().coins;
  if (currentCoins < rule.cost) return false;

  store.update((s) => {
    s.coins = Math.max(0, s.coins - rule.cost);
  });
  return true;
}

export function purchaseOrEquipShopItem(store, itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'not_found' };

  const state = store.getState();
  const isUnlocked = state.unlockedItems.includes(item.id);

  if (!isUnlocked) {
    if (state.coins < item.cost) {
      return { ok: false, reason: 'insufficient_coins' };
    }
    store.update((s) => {
      s.coins = Math.max(0, s.coins - item.cost);
      if (!s.unlockedItems.includes(item.id)) {
        s.unlockedItems.push(item.id);
      }
      applyEquipToProfile(s.profile, item);
    });
    return { ok: true, action: 'purchased_and_equipped', item };
  }

  store.update((s) => {
    applyEquipToProfile(s.profile, item);
  });
  return { ok: true, action: 'equipped', item };
}

function applyEquipToProfile(profile, item) {
  if (item.category === 'themes') profile.theme = item.id;
  else if (item.category === 'avatars') profile.avatar = item.id;
  else if (item.category === 'frames') profile.frame = item.id;
  else if (item.category === 'cards') profile.cardSkin = item.id;
  else if (item.category === 'effects') profile.victoryFx = item.id;
}

/**
 * Commits an end-of-match result once and only once (anti-abuse matchId check).
 */
export function commitMatchOutcome(store, matchOutcome) {
  const state = store.getState();
  if (state.antiAbuse.claimedMatchIds.includes(matchOutcome.matchId)) {
    // Prevent double-reward if commit is ever invoked twice for the same matchId
    return {
      alreadyClaimed: true,
      leveledUp: false,
      previousLevel: computePlayerLevel(state.xp).level,
      newLevel: computePlayerLevel(state.xp).level,
      levelRewardCoins: 0,
      newBadges: [],
      totalCoinsAdded: 0,
      totalXpAdded: 0
    };
  }

  const prevLevelObj = computePlayerLevel(state.xp);
  let levelRewardCoins = 0;
  let badgeRewardCoins = 0;
  let challengeRewardCoins = 0;
  let newlyUnlockedBadges = [];
  let newLevelObj = prevLevelObj;

  const dateKey = matchOutcome.dateKey || getLocalDateKey();
  const weekKey = getWeekKey();
  const monthKey = getMonthKey();

  store.update((s) => {
    s.antiAbuse.claimedMatchIds.push(matchOutcome.matchId);
    if (s.antiAbuse.claimedMatchIds.length > 300) {
      s.antiAbuse.claimedMatchIds = s.antiAbuse.claimedMatchIds.slice(-200);
    }

    // Daily Challenge anti-abuse: only first attempt on a dateKey counts
    let xpToGrant = matchOutcome.xpEarned;
    let coinsToGrant = matchOutcome.coinsEarned;

    if (matchOutcome.mode === 'daily') {
      if (s.antiAbuse.claimedDailyDates.includes(dateKey)) {
        xpToGrant = 0;
        coinsToGrant = 0;
      } else {
        s.antiAbuse.claimedDailyDates.push(dateKey);
        s.dailyChallenges[dateKey] = {
          completedAt: new Date().toISOString(),
          score: matchOutcome.score,
          correct: matchOutcome.correct,
          total: matchOutcome.totalAnswered,
          accuracy: matchOutcome.accuracy,
          avgTimeMs: matchOutcome.avgTimeMs,
          xpEarned: xpToGrant,
          coinsEarned: coinsToGrant,
          review: matchOutcome.review
        };
      }
    }

    // Global stats update
    s.stats.gamesPlayed += 1;
    s.stats.questionsAnswered += matchOutcome.totalAnswered;
    s.stats.totalCorrect += matchOutcome.correct;
    s.stats.totalWrong += matchOutcome.wrong;
    s.stats.totalResponseTimeMs += matchOutcome.totalTimeMs;
    if (matchOutcome.score > s.stats.bestScore) s.stats.bestScore = matchOutcome.score;
    if (matchOutcome.bestStreak > s.stats.bestStreak) s.stats.bestStreak = matchOutcome.bestStreak;

    // Mode records
    const mr = s.stats.modeRecords[matchOutcome.mode] || { bestScore: 0, played: 0 };
    mr.played += 1;
    if (matchOutcome.score > (mr.bestScore || 0)) mr.bestScore = matchOutcome.score;
    if (matchOutcome.mode === 'time_attack' && matchOutcome.correct > (mr.bestCorrect || 0)) {
      mr.bestCorrect = matchOutcome.correct;
    }
    if ((matchOutcome.mode === 'survival' || matchOutcome.mode === 'marathon') && matchOutcome.bestStreak > (mr.bestStreak || 0)) {
      mr.bestStreak = matchOutcome.bestStreak;
    }
    if (matchOutcome.mode === 'marathon' && matchOutcome.totalAnswered > (mr.bestQuestions || 0)) {
      mr.bestQuestions = matchOutcome.totalAnswered;
    }
    s.stats.modeRecords[matchOutcome.mode] = mr;

    // Daily activity chart bucket
    if (!s.stats.dailyActivity[dateKey]) {
      s.stats.dailyActivity[dateKey] = { xp: 0, played: 0, correct: 0, answered: 0 };
    }
    s.stats.dailyActivity[dateKey].xp += xpToGrant;
    s.stats.dailyActivity[dateKey].played += 1;
    s.stats.dailyActivity[dateKey].correct += matchOutcome.correct;
    s.stats.dailyActivity[dateKey].answered += matchOutcome.totalAnswered;

    // Per-category stats (supports mixed-category matches by attributing per-question breakdown!)
    const touchedCategories = new Set();
    for (const item of matchOutcome.review || []) {
      const catId = item.category;
      if (catId && s.categoryStats[catId]) {
        touchedCategories.add(catId);
        const cs = s.categoryStats[catId];
        cs.questionsAnswered += 1;
        cs.totalTimeMs += item.timeMs || 0;
        if (item.isCorrect) {
          cs.correct += 1;
          cs.xp += 18;
        } else {
          cs.wrong += 1;
        }
      }
    }
    for (const catId of touchedCategories) {
      s.categoryStats[catId].played += 1;
      if (matchOutcome.category === catId && matchOutcome.score > s.categoryStats[catId].bestScore) {
        s.categoryStats[catId].bestScore = matchOutcome.score;
      }
    }

    // Specific Category Challenge completion reward (one-time per challenge ID)
    if (matchOutcome.challengeId && matchOutcome.challengeTargetAccuracy) {
      if (
        matchOutcome.accuracy >= matchOutcome.challengeTargetAccuracy &&
        !s.antiAbuse.claimedChallenges.includes(matchOutcome.challengeId)
      ) {
        s.antiAbuse.claimedChallenges.push(matchOutcome.challengeId);
        challengeRewardCoins = matchOutcome.challengeRewardCoins || 45;
        if (matchOutcome.category && s.categoryStats[matchOutcome.category]) {
          s.categoryStats[matchOutcome.category].completedChallenges.push(matchOutcome.challengeId);
        }
      }
    }

    // Atlas Explorer Country & Morocco Trail mastery updates
    if (matchOutcome.countryCode) {
      const code = matchOutcome.countryCode;
      if (!s.explorer.discoveredCountries.includes(code)) {
        s.explorer.discoveredCountries.push(code);
      }
      const prevBest = s.explorer.countryBestAccuracy[code] || 0;
      if (matchOutcome.accuracy > prevBest) {
        s.explorer.countryBestAccuracy[code] = matchOutcome.accuracy;
      }
      if (matchOutcome.accuracy >= 80 && !s.explorer.masteredCountries.includes(code)) {
        s.explorer.masteredCountries.push(code);
      }
    }

    if (matchOutcome.moroccoStageId) {
      const prevStage = s.explorer.moroccoTrailStages[matchOutcome.moroccoStageId] || { bestAccuracy: 0, score: 0 };
      s.explorer.moroccoTrailStages[matchOutcome.moroccoStageId] = {
        completed: prevStage.completed || matchOutcome.accuracy >= 60,
        mastered: prevStage.mastered || matchOutcome.accuracy >= 80,
        bestAccuracy: Math.max(prevStage.bestAccuracy || 0, matchOutcome.accuracy),
        score: Math.max(prevStage.score || 0, matchOutcome.score)
      };
    }

    // Apply XP and check one-time Level-Up Coin Milestones
    s.xp += xpToGrant;
    newLevelObj = computePlayerLevel(s.xp);
    if (newLevelObj.level > prevLevelObj.level) {
      for (const lvl of PLAYER_LEVELS) {
        if (lvl.level > prevLevelObj.level && lvl.level <= newLevelObj.level) {
          if (!s.antiAbuse.claimedLevels.includes(lvl.level)) {
            s.antiAbuse.claimedLevels.push(lvl.level);
            levelRewardCoins += lvl.rewardCoins;
          }
        }
      }
    }

    // Evaluate newly unlocked badges
    newlyUnlockedBadges = evaluateNewBadges(s, matchOutcome);
    for (const badge of newlyUnlockedBadges) {
      if (!s.unlockedBadges.includes(badge.id)) {
        s.unlockedBadges.push(badge.id);
        s.badgeUnlockDates[badge.id] = dateKey;
      }
      if (!s.antiAbuse.claimedBadges.includes(badge.id)) {
        s.antiAbuse.claimedBadges.push(badge.id);
        badgeRewardCoins += badge.rewardCoins;
      }
    }

    const totalCoinsAdded = coinsToGrant + levelRewardCoins + badgeRewardCoins + challengeRewardCoins;
    s.coins += totalCoinsAdded;

    // Record match history
    const historyEntry = {
      matchId: matchOutcome.matchId,
      playedAt: new Date().toISOString(),
      dateKey,
      weekKey,
      monthKey,
      mode: matchOutcome.mode,
      category: matchOutcome.category || 'mixed',
      score: matchOutcome.score,
      correct: matchOutcome.correct,
      wrong: matchOutcome.wrong,
      totalAnswered: matchOutcome.totalAnswered,
      accuracy: matchOutcome.accuracy,
      avgTimeMs: matchOutcome.avgTimeMs,
      bestStreak: matchOutcome.bestStreak,
      xpEarned: xpToGrant,
      coinsEarned: totalCoinsAdded,
      duelPlayers: matchOutcome.duelPlayers || null,
      review: matchOutcome.review
    };

    s.history.unshift(historyEntry);
    if (s.history.length > 35) {
      s.history = s.history.slice(0, 35);
    }
    // Strip heavy review array beyond last 12 entries to keep LocalStorage lean
    for (let i = 12; i < s.history.length; i++) {
      if (s.history[i].review) delete s.history[i].review;
    }

    // Add to Local Leaderboard if score > 0
    if (matchOutcome.score > 0) {
      if (matchOutcome.mode === 'duel_local' && Array.isArray(matchOutcome.duelPlayers)) {
        for (const dp of matchOutcome.duelPlayers) {
          if (dp.score > 0) {
            s.leaderboard.push({
              id: `${matchOutcome.matchId}_${dp.slot}`,
              playerName: dp.name,
              avatar: s.profile.avatar,
              score: dp.score,
              accuracy: dp.accuracy,
              mode: 'duel_local',
              category: matchOutcome.category || 'mixed',
              dateKey,
              weekKey,
              monthKey,
              playedAt: historyEntry.playedAt
            });
          }
        }
      } else {
        s.leaderboard.push({
          id: matchOutcome.matchId,
          playerName: s.profile.name,
          avatar: s.profile.avatar,
          score: matchOutcome.score,
          accuracy: matchOutcome.accuracy,
          mode: matchOutcome.mode,
          category: matchOutcome.category || 'mixed',
          dateKey,
          weekKey,
          monthKey,
          playedAt: historyEntry.playedAt
        });
      }

      s.leaderboard.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
      if (s.leaderboard.length > 120) {
        s.leaderboard = s.leaderboard.slice(0, 120);
      }
    }
  });

  return {
    alreadyClaimed: false,
    leveledUp: newLevelObj.level > prevLevelObj.level,
    previousLevel: prevLevelObj.level,
    newLevel: newLevelObj.level,
    levelRewardCoins,
    badgeRewardCoins,
    challengeRewardCoins,
    newBadges: newlyUnlockedBadges,
    totalCoinsAdded:
      matchOutcome.coinsEarned + levelRewardCoins + badgeRewardCoins + challengeRewardCoins,
    totalXpAdded: matchOutcome.xpEarned
  };
}
