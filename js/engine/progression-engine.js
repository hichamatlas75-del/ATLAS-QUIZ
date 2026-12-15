/**
 * ATLAS QUIZ — Progression Engine (XP, Player Levels 1..8, Category Levels, Badges)
 */

import { PLAYER_LEVELS, CATEGORY_LEVEL_THRESHOLDS, BADGES } from '../data/game-rules.js';

export function computePlayerLevel(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  let current = PLAYER_LEVELS[0];
  let next = null;

  for (let i = 0; i < PLAYER_LEVELS.length; i++) {
    if (safeXp >= PLAYER_LEVELS[i].minXp) {
      current = PLAYER_LEVELS[i];
      next = PLAYER_LEVELS[i + 1] || null;
    } else {
      break;
    }
  }

  let progressPercent = 100;
  let xpIntoLevel = safeXp - current.minXp;
  let xpNeededForNext = 0;

  if (next) {
    const span = next.minXp - current.minXp;
    xpNeededForNext = next.minXp - safeXp;
    progressPercent = Math.max(0, Math.min(100, Math.round((xpIntoLevel / span) * 100)));
  }

  return {
    level: current.level,
    titleKey: current.key,
    minXp: current.minXp,
    nextMinXp: next ? next.minXp : null,
    xpIntoLevel,
    xpNeededForNext,
    progressPercent,
    isMaxLevel: !next
  };
}

export function computeCategoryLevel(categoryXp) {
  const safeXp = Math.max(0, Math.floor(Number(categoryXp) || 0));
  let level = 1;
  let nextThreshold = CATEGORY_LEVEL_THRESHOLDS[1];

  for (let i = 0; i < CATEGORY_LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= CATEGORY_LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      nextThreshold = CATEGORY_LEVEL_THRESHOLDS[i + 1] || null;
    }
  }

  const floorXp = CATEGORY_LEVEL_THRESHOLDS[level - 1] || 0;
  const progressPercent = nextThreshold
    ? Math.max(0, Math.min(100, Math.round(((safeXp - floorXp) / (nextThreshold - floorXp)) * 100)))
    : 100;

  return {
    level,
    xp: safeXp,
    nextThreshold,
    progressPercent
  };
}

export function evaluateNewBadges(state, latestMatchSummary = null) {
  const alreadyUnlocked = new Set(state.unlockedBadges || []);
  const snapshot = {
    gamesPlayed: state.stats.gamesPlayed,
    bestStreak: state.stats.bestStreak,
    totalCorrect: state.stats.totalCorrect,
    dailyCompletedCount: Object.keys(state.dailyChallenges || {}).length,
    categoryStats: state.categoryStats,
    explorerDiscoveredCount: (state.explorer?.discoveredCountries || []).length,
    explorerMasteredCount: (state.explorer?.masteredCountries || []).length
  };

  const newlyUnlocked = [];
  for (const badge of BADGES) {
    if (!alreadyUnlocked.has(badge.id)) {
      try {
        if (badge.condition(snapshot, latestMatchSummary)) {
          newlyUnlocked.push(badge);
        }
      } catch (_) {
        // Ignore individual badge condition error
      }
    }
  }

  return newlyUnlocked;
}

export function getFavoriteCategory(state) {
  const stats = state?.categoryStats || {};
  let bestId = null;
  let bestScore = 0;
  for (const [catId, cs] of Object.entries(stats)) {
    const activity = (cs?.questionsAnswered || 0) * 2 + (cs?.played || 0);
    if (activity > bestScore) {
      bestScore = activity;
      bestId = catId;
    }
  }
  return bestId;
}
