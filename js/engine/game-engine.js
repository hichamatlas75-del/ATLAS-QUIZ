/**
 * ATLAS QUIZ — Core Game Engine (All 6 Game Modes + Special Modes)
 * Centralized finite-state machine enforcing:
 * - Single validation lock per question (zero double-answer or timer race conditions)
 * - Monotonic performance.now() countdown timers
 * - 4 Lifelines (50/50, Hint, +5s Time, Skip) with per-match caps & coin deduction
 * - Pass-and-play Local Duel on identical question series with secret turns & comparative round reveal
 * - Mid-game session save & restore for solo modes
 */

import { GAME_MODES, LIFELINES } from '../data/game-rules.js';
import { questionEngine, shuffleWithRng } from './question-engine.js';
import { calculateQuestionScore, calculateMatchRewards } from './score-engine.js';
import { canAffordLifeline, spendLifelineCoins, commitMatchOutcome } from './economy-engine.js';
import { getLocalDateKey } from '../core/storage.js';
import { audioEngine } from './audio-engine.js';

function nowMs() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export class GameEngine {
  constructor(store) {
    this.store = store;
    this.match = null;
    this.timerInterval = null;
    this.autoAdvanceTimeout = null;
    this.onStateChange = null;
    this.onTimerTick = null;
    this.onMatchFinished = null;
  }

  bindCallbacks({ onStateChange, onTimerTick, onMatchFinished }) {
    this.onStateChange = onStateChange;
    this.onTimerTick = onTimerTick;
    this.onMatchFinished = onMatchFinished;
  }

  stopTimers() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.autoAdvanceTimeout) {
      clearTimeout(this.autoAdvanceTimeout);
      this.autoAdvanceTimeout = null;
    }
  }

  getActiveMatch() {
    return this.match;
  }

  isMatchInProgress() {
    return Boolean(this.match && this.match.phase !== 'FINISHED' && this.match.phase !== 'IDLE');
  }

  /**
   * Starts a brand new match in any of the 6 modes or special modes.
   */
  async startMatch(config = {}) {
    this.stopTimers();

    const state = this.store.getState();
    const lang = config.lang || state.settings.language || 'fr';
    const mode = config.mode || 'classic';
    const modeSpec = GAME_MODES[mode] || GAME_MODES.classic;

    if (modeSpec.disabledPendingBackend) {
      throw new Error('ONLINE_DUEL_DISABLED_NO_BACKEND');
    }

    const dateKey = config.dateKey || getLocalDateKey();

    // Enforce single official Daily Challenge attempt per calendar day
    if (mode === 'daily' && state.dailyChallenges?.[dateKey]) {
      return { alreadyCompletedDaily: true, dailyRecord: state.dailyChallenges[dateKey], dateKey };
    }

    const questionCount = config.questionCount || modeSpec.questionCount || null;
    const pool = await questionEngine.buildPoolForConfig({
      ...config,
      lang,
      mode,
      dateKey,
      questionCount
    });

    if (!pool || pool.length === 0) {
      throw new Error('EMPTY_QUESTION_POOL');
    }

    const isDuel = mode === 'duel_local';
    const activeQuestions = questionCount ? pool.slice(0, questionCount) : pool;
    const reserveQuestions = questionCount ? pool.slice(questionCount) : [];

    // Keep additional reserve questions for Skip lifeline in fixed-count modes
    if (questionCount && reserveQuestions.length < 3 && mode !== 'daily') {
      const extraSource =
        config.category && config.category !== 'mixed'
          ? await questionEngine.loadCategory(lang, config.category)
          : await questionEngine.loadAllCategories(lang);
      const usedSet = new Set(activeQuestions.map((q) => q.id));
      const extras = shuffleWithRng(extraSource.filter((q) => !usedSet.has(q.id))).slice(0, 5);
      reserveQuestions.push(...extras);
    }

    const matchId = `match_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    this.match = {
      matchId,
      startedAtIso: new Date().toISOString(),
      dateKey,
      lang,
      mode,
      category: config.category || (mode === 'flags' ? 'geography' : 'mixed'),
      subcategory: config.subcategory || null,
      difficulty: config.difficulty || null,
      challengeId: config.challengeId || null,
      challengeTargetAccuracy: config.challengeTargetAccuracy || null,
      challengeRewardCoins: config.challengeRewardCoins || 0,
      countryCode: config.countryCode || null,
      moroccoStageId: config.moroccoStageId || null,
      titleLabel: config.titleLabel || null,

      questions: activeQuestions,
      reserveQuestions,
      usedQuestionIds: activeQuestions.map((q) => q.id),

      currentIndex: 0,
      phase: isDuel ? 'DUEL_HANDOFF' : 'QUESTION',
      questionLocked: false,
      validatedKeys: {}, // Prevents double validation per question/player turn

      score: 0,
      correct: 0,
      wrong: 0,
      streak: 0,
      bestStreak: 0,
      totalTimeMs: 0,
      lives: modeSpec.lives,
      maxLives: modeSpec.lives,

      // Per-question lifeline state
      lifelinesAllowed: Boolean(modeSpec.allowLifelines),
      lifelinesUsed: { fifty: 0, hint: 0, time: 0, skip: 0 },
      eliminatedOptions: [],
      hintVisible: false,
      lastAnswerResult: null,

      // Timers
      isGlobalTimer: mode === 'time_attack',
      globalDurationMs: (modeSpec.globalTimeSec || 60) * 1000,
      globalDeadlineMs: null,
      globalRemainingMs: (modeSpec.globalTimeSec || 60) * 1000,

      questionDurationMs: (modeSpec.timePerQuestionSec || 15) * 1000,
      questionWindowMs: (modeSpec.timePerQuestionSec || 15) * 1000,
      questionStartedAtMs: null,
      questionDeadlineMs: null,
      questionRemainingMs: (modeSpec.timePerQuestionSec || 15) * 1000,

      // Local Duel specific state
      duel: isDuel
        ? {
            players: [
              { slot: 0, name: config.player1Name || 'Joueur 1', score: 0, correct: 0, totalTimeMs: 0 },
              { slot: 1, name: config.player2Name || 'Joueur 2', score: 0, correct: 0, totalTimeMs: 0 }
            ],
            activeSlot: 0,
            roundResponses: {} // { [questionIndex]: { 0: {...}, 1: {...} } }
          }
        : null,

      review: [],
      commitSummary: null
    };

    if (this.match.isGlobalTimer) {
      const start = nowMs();
      this.match.globalDeadlineMs = start + this.match.globalDurationMs;
      this.match.questionStartedAtMs = start;
      this._startTimerLoop();
    } else if (!isDuel) {
      this._beginQuestionClock();
    }

    this._persistSessionSnapshot();
    this._emitState();
    return { started: true, matchId };
  }

  /**
   * Restores an interrupted solo game session from LocalStorage.
   */
  resumeSavedSession(saved) {
    if (!saved || !saved.matchId || !Array.isArray(saved.questions) || saved.phase === 'FINISHED') {
      this.store.clearActiveSession();
      return false;
    }
    this.stopTimers();
    this.match = {
      ...saved,
      questionLocked: saved.phase !== 'QUESTION'
    };

    const now = nowMs();
    if (this.match.isGlobalTimer) {
      const rem = Math.max(2000, saved.globalRemainingMs || 15000);
      this.match.globalDeadlineMs = now + rem;
      this.match.questionStartedAtMs = now;
      if (this.match.phase === 'QUESTION') {
        this._startTimerLoop();
      }
    } else if (this.match.phase === 'QUESTION') {
      const rem = Math.max(3000, saved.questionRemainingMs || this.match.questionDurationMs);
      this.match.questionStartedAtMs = now;
      this.match.questionDeadlineMs = now + rem;
      this._startTimerLoop();
    }

    this._emitState();
    return true;
  }

  /**
   * Pauses & saves current active match when user navigates away mid-game.
   */
  pauseAndSaveOnLeave() {
    if (!this.isMatchInProgress()) return;
    this._syncRemainingClock();
    this.stopTimers();
    this._persistSessionSnapshot();
  }

  _persistSessionSnapshot() {
    if (!this.match) return;
    // Do not persist completed matches or local pass-and-play duel as solo resume
    if (this.match.phase === 'FINISHED' || this.match.mode === 'duel_local') {
      if (this.match.phase === 'FINISHED') {
        this.store.clearActiveSession();
      }
      return;
    }
    this._syncRemainingClock();
    this.store.saveActiveSession({
      ...this.match,
      savedAtIso: new Date().toISOString()
    });
  }

  _syncRemainingClock() {
    if (!this.match) return;
    const now = nowMs();
    if (this.match.isGlobalTimer && this.match.globalDeadlineMs) {
      this.match.globalRemainingMs = Math.max(0, Math.round(this.match.globalDeadlineMs - now));
    } else if (this.match.questionDeadlineMs && this.match.phase === 'QUESTION') {
      this.match.questionRemainingMs = Math.max(0, Math.round(this.match.questionDeadlineMs - now));
    }
  }

  _beginQuestionClock() {
    if (!this.match) return;
    this.stopTimers();
    const now = nowMs();
    this.match.questionLocked = false;
    this.match.questionWindowMs = this.match.questionDurationMs;
    this.match.questionStartedAtMs = now;
    this.match.questionDeadlineMs = now + this.match.questionDurationMs;
    this.match.questionRemainingMs = this.match.questionDurationMs;
    this._startTimerLoop();
  }

  _startTimerLoop() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (!this.match || this.match.phase === 'FINISHED') {
        this.stopTimers();
        return;
      }

      const now = nowMs();

      if (this.match.isGlobalTimer) {
        const rem = Math.max(0, this.match.globalDeadlineMs - now);
        this.match.globalRemainingMs = rem;
        if (typeof this.onTimerTick === 'function') {
          this.onTimerTick({
            remainingMs: rem,
            totalMs: this.match.globalDurationMs,
            isGlobal: true
          });
        }
        if (rem <= 0) {
          this._finishMatch('TIME_UP');
        }
      } else if (this.match.phase === 'QUESTION' && !this.match.questionLocked) {
        const rem = Math.max(0, this.match.questionDeadlineMs - now);
        this.match.questionRemainingMs = rem;
        if (typeof this.onTimerTick === 'function') {
          this.onTimerTick({
            remainingMs: rem,
            totalMs: this.match.questionWindowMs,
            isGlobal: false
          });
        }
        if (rem <= 0) {
          this.submitAnswer(-1, true);
        }
      }
    }, 90);
  }

  getCurrentQuestion() {
    if (!this.match) return null;
    return this.match.questions[this.match.currentIndex] || null;
  }

  /**
   * Local Duel: confirms the active player has taken the device and begins their timed turn.
   */
  beginDuelPlayerTurn() {
    if (!this.match || this.match.mode !== 'duel_local' || this.match.phase !== 'DUEL_HANDOFF') {
      return false;
    }
    this.match.phase = 'QUESTION';
    this.match.eliminatedOptions = [];
    this.match.hintVisible = false;
    this._beginQuestionClock();
    this._emitState();
    return true;
  }

  /**
   * Validates the player's selected option (0..3) or timeout (-1).
   * Guaranteed idempotent per question turn — double clicks cannot double-score.
   */
  submitAnswer(optionIndex, isTimeout = false) {
    if (!this.match || this.match.phase !== 'QUESTION' || this.match.questionLocked) {
      return null;
    }

    const activeSlot = this.match.duel ? this.match.duel.activeSlot : 0;
    const lockKey = `${this.match.currentIndex}_${activeSlot}`;
    if (this.match.validatedKeys[lockKey]) {
      return null;
    }

    // Lock immediately before any calculation
    this.match.questionLocked = true;
    this.match.validatedKeys[lockKey] = true;

    if (!this.match.isGlobalTimer) {
      this.stopTimers();
    }

    const q = this.getCurrentQuestion();
    if (!q) return null;

    const now = nowMs();
    const elapsedMs = Math.max(
      120,
      Math.min(
        this.match.isGlobalTimer ? 30000 : this.match.questionWindowMs,
        Math.round(now - (this.match.questionStartedAtMs || now))
      )
    );
    const remainingMs = this.match.isGlobalTimer
      ? Math.max(0, 6000 - elapsedMs)
      : Math.max(0, Math.round((this.match.questionDeadlineMs || now) - now));

    const isCorrect = !isTimeout && Number(optionIndex) === q.correctAnswer;

    // Handle Local Duel Alternating Turn Logic
    if (this.match.mode === 'duel_local' && this.match.duel) {
      return this._handleDuelSubmission(q, optionIndex, isTimeout, isCorrect, elapsedMs, remainingMs);
    }

    // Solo Modes Scoring & Lives
    if (isCorrect) {
      this.match.correct += 1;
      this.match.streak += 1;
      if (this.match.streak > this.match.bestStreak) {
        this.match.bestStreak = this.match.streak;
      }
      audioEngine.playCorrect();
    } else {
      this.match.wrong += 1;
      this.match.streak = 0;
      if (typeof this.match.lives === 'number') {
        this.match.lives = Math.max(0, this.match.lives - 1);
      }
      audioEngine.playWrong();
    }

    this.match.totalTimeMs += elapsedMs;

    const scoreBreakdown = calculateQuestionScore({
      isCorrect,
      difficulty: q.difficulty,
      remainingMs,
      totalTimeMs: this.match.isGlobalTimer ? elapsedMs : this.match.questionWindowMs,
      streak: this.match.streak,
      mode: this.match.mode
    });

    this.match.score += scoreBreakdown.totalPoints;

    const resultRecord = {
      questionId: q.id,
      category: q.category,
      subcategory: q.subcategory,
      difficulty: q.difficulty,
      flagCode: q.flagCode || null,
      question: q.question,
      options: q.options,
      selectedAnswer: isTimeout ? -1 : Number(optionIndex),
      correctAnswer: q.correctAnswer,
      isCorrect,
      isTimeout,
      timeMs: elapsedMs,
      pointsEarned: scoreBreakdown.totalPoints,
      speedBonus: scoreBreakdown.speedBonus,
      comboBonus: scoreBreakdown.comboBonus,
      explanation: q.explanation,
      source: q.source || ''
    };

    this.match.review.push(resultRecord);
    this.match.lastAnswerResult = resultRecord;

    // In Time Attack (60s rapid mode): show quick 340ms non-blocking highlight then auto-advance!
    const modeSpec = GAME_MODES[this.match.mode] || GAME_MODES.classic;
    if (!modeSpec.showExplanationImmediate) {
      this.match.phase = 'FEEDBACK';
      this._emitState();
      this.autoAdvanceTimeout = setTimeout(() => {
        if (this.match && this.match.phase !== 'FINISHED') {
          this.nextQuestion();
        }
      }, 340);
      return resultRecord;
    }

    this.match.phase = 'FEEDBACK';
    this._persistSessionSnapshot();
    this._emitState();
    return resultRecord;
  }

  _handleDuelSubmission(q, optionIndex, isTimeout, isCorrect, elapsedMs, remainingMs) {
    const duel = this.match.duel;
    const slot = duel.activeSlot;
    const player = duel.players[slot];

    const scoreBreakdown = calculateQuestionScore({
      isCorrect,
      difficulty: q.difficulty,
      remainingMs,
      totalTimeMs: this.match.questionWindowMs,
      streak: 1,
      mode: 'duel_local'
    });

    player.score += scoreBreakdown.totalPoints;
    player.totalTimeMs += elapsedMs;
    if (isCorrect) player.correct += 1;

    if (!duel.roundResponses[this.match.currentIndex]) {
      duel.roundResponses[this.match.currentIndex] = {};
    }
    duel.roundResponses[this.match.currentIndex][slot] = {
      selectedAnswer: isTimeout ? -1 : Number(optionIndex),
      isCorrect,
      isTimeout,
      timeMs: elapsedMs,
      pointsEarned: scoreBreakdown.totalPoints
    };

    audioEngine.playClick();

    if (slot === 0) {
      // Hand off device to Player 2 for the exact same question without revealing the answer yet!
      duel.activeSlot = 1;
      this.match.phase = 'DUEL_HANDOFF';
      this._emitState();
      return { duelHandoffToSlot: 1 };
    }

    // Both players have answered this round! Reveal comparative results & explanation.
    const r0 = duel.roundResponses[this.match.currentIndex][0];
    const r1 = duel.roundResponses[this.match.currentIndex][1];

    if (r0.isCorrect || r1.isCorrect) audioEngine.playCorrect();
    else audioEngine.playWrong();

    // Track aggregate stats for match review
    this.match.totalTimeMs += r0.timeMs + r1.timeMs;
    if (r0.isCorrect) this.match.correct += 1;
    else this.match.wrong += 1;
    this.match.score = Math.max(duel.players[0].score, duel.players[1].score);

    const roundSummary = {
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      flagCode: q.flagCode || null,
      question: q.question,
      options: q.options,
      selectedAnswer: r0.selectedAnswer,
      player2SelectedAnswer: r1.selectedAnswer,
      correctAnswer: q.correctAnswer,
      isCorrect: r0.isCorrect,
      player2IsCorrect: r1.isCorrect,
      timeMs: r0.timeMs,
      player2TimeMs: r1.timeMs,
      pointsEarned: r0.pointsEarned,
      player2PointsEarned: r1.pointsEarned,
      explanation: q.explanation,
      source: q.source || ''
    };

    this.match.review.push(roundSummary);
    this.match.lastAnswerResult = roundSummary;
    this.match.phase = 'DUEL_ROUND_REVEAL';
    this._emitState();
    return roundSummary;
  }

  /**
   * Advances to the next question or finishes the match when lives/questions run out.
   */
  async nextQuestion() {
    if (!this.match || this.match.phase === 'FINISHED') return;

    // Check lives depletion (Survival & Marathon)
    if (typeof this.match.lives === 'number' && this.match.lives <= 0) {
      this._finishMatch('NO_LIVES');
      return;
    }

    // Check global timer expiration (Time Attack)
    if (this.match.isGlobalTimer) {
      const rem = (this.match.globalDeadlineMs || 0) - nowMs();
      if (rem <= 0) {
        this._finishMatch('TIME_UP');
        return;
      }
    }

    const nextIdx = this.match.currentIndex + 1;

    // If mode is unlimited (Time Attack, Survival, Marathon) and we reached the end of loaded deck, recycle shuffled bank gracefully
    const modeSpec = GAME_MODES[this.match.mode] || GAME_MODES.classic;
    if (!modeSpec.questionCount && nextIdx >= this.match.questions.length) {
      const more = await questionEngine.buildPoolForConfig({
        lang: this.match.lang,
        mode: this.match.mode,
        category: this.match.category
      });
      if (more.length > 0) {
        this.match.questions.push(...more);
      }
    }

    if (nextIdx >= this.match.questions.length) {
      this._finishMatch('COMPLETED');
      return;
    }

    this.match.currentIndex = nextIdx;
    this.match.eliminatedOptions = [];
    this.match.hintVisible = false;
    this.match.lastAnswerResult = null;
    this.match.questionLocked = false;

    if (this.match.mode === 'duel_local' && this.match.duel) {
      this.match.duel.activeSlot = 0;
      this.match.phase = 'DUEL_HANDOFF';
      this._emitState();
      return;
    }

    this.match.phase = 'QUESTION';
    if (this.match.isGlobalTimer) {
      this.match.questionStartedAtMs = nowMs();
    } else {
      this._beginQuestionClock();
    }

    this._persistSessionSnapshot();
    this._emitState();
  }

  /**
   * Executes one of the 4 Lifelines: 'fifty' | 'hint' | 'time' | 'skip'
   */
  useLifeline(lifelineId) {
    if (!this.match || this.match.phase !== 'QUESTION' || this.match.questionLocked) {
      return { ok: false, reason: 'not_in_question' };
    }
    if (!this.match.lifelinesAllowed) {
      return { ok: false, reason: 'disabled_in_mode' };
    }

    const q = this.getCurrentQuestion();
    if (!q) return { ok: false, reason: 'no_question' };

    // Prevent repeating 50/50 or Hint on the exact same question
    if (lifelineId === 'fifty' && this.match.eliminatedOptions.length > 0) {
      return { ok: false, reason: 'already_used_on_question' };
    }
    if (lifelineId === 'hint' && this.match.hintVisible) {
      return { ok: false, reason: 'already_used_on_question' };
    }

    const check = canAffordLifeline(this.store.getState(), lifelineId, this.match.lifelinesUsed);
    if (!check.allowed) {
      return { ok: false, reason: check.reason };
    }

    if (lifelineId === 'skip' && this.match.mode === 'daily' && this.match.reserveQuestions.length === 0) {
      // In Daily Challenge without reserve, Skip cleanly advances without breaking streak
    }

    const spent = spendLifelineCoins(this.store, lifelineId);
    if (!spent) return { ok: false, reason: 'insufficient_coins' };

    this.match.lifelinesUsed[lifelineId] = (this.match.lifelinesUsed[lifelineId] || 0) + 1;
    audioEngine.playClick();

    if (lifelineId === 'fifty') {
      const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== q.correctAnswer);
      const toEliminate = shuffleWithRng(wrongIndices).slice(0, 2);
      this.match.eliminatedOptions = toEliminate;
    } else if (lifelineId === 'hint') {
      this.match.hintVisible = true;
    } else if (lifelineId === 'time') {
      const extraMs = (LIFELINES.time.extraSeconds || 5) * 1000;
      if (this.match.isGlobalTimer) {
        this.match.globalDeadlineMs += extraMs;
        this.match.globalDurationMs += extraMs;
      } else {
        this.match.questionDeadlineMs += extraMs;
        this.match.questionWindowMs += extraMs;
      }
    } else if (lifelineId === 'skip') {
      if (this.match.reserveQuestions.length > 0) {
        const replacement = this.match.reserveQuestions.shift();
        this.match.questions[this.match.currentIndex] = replacement;
        this.match.usedQuestionIds.push(replacement.id);
        this.match.eliminatedOptions = [];
        this.match.hintVisible = false;
        if (!this.match.isGlobalTimer) {
          this._beginQuestionClock();
        } else {
          this.match.questionStartedAtMs = nowMs();
        }
      } else {
        this.nextQuestion();
        return { ok: true, lifelineId };
      }
    }

    this._persistSessionSnapshot();
    this._emitState();
    return { ok: true, lifelineId };
  }

  _finishMatch(reason = 'COMPLETED') {
    if (!this.match || this.match.phase === 'FINISHED') return;
    this.stopTimers();
    this.match.phase = 'FINISHED';
    this.match.finishReason = reason;
    this.store.clearActiveSession();

    const isDuel = this.match.mode === 'duel_local' && this.match.duel;
    let totalAnswered = this.match.review.length;
    let correct = this.match.correct;
    let wrong = this.match.wrong;
    let avgTimeMs = totalAnswered > 0 ? Math.round(this.match.totalTimeMs / (isDuel ? totalAnswered * 2 : totalAnswered)) : 0;

    let duelPlayersSummary = null;
    if (isDuel) {
      duelPlayersSummary = this.match.duel.players.map((p) => ({
        slot: p.slot,
        name: p.name,
        score: p.score,
        correct: p.correct,
        totalAnswered,
        accuracy: totalAnswered > 0 ? Math.round((p.correct / totalAnswered) * 100) : 0,
        avgTimeMs: totalAnswered > 0 ? Math.round(p.totalTimeMs / totalAnswered) : 0
      }));
    }

    const isDailyFirstAttempt =
      this.match.mode === 'daily' &&
      !this.store.getState().antiAbuse.claimedDailyDates.includes(this.match.dateKey);

    const rewards = calculateMatchRewards({
      mode: this.match.mode,
      correct,
      totalAnswered,
      bestStreak: this.match.bestStreak,
      score: this.match.score,
      isDailyFirstAttempt
    });

    const outcome = {
      matchId: this.match.matchId,
      dateKey: this.match.dateKey,
      mode: this.match.mode,
      category: this.match.category,
      challengeId: this.match.challengeId,
      challengeTargetAccuracy: this.match.challengeTargetAccuracy,
      challengeRewardCoins: this.match.challengeRewardCoins,
      countryCode: this.match.countryCode,
      moroccoStageId: this.match.moroccoStageId,
      titleLabel: this.match.titleLabel,
      finishReason: reason,
      score: this.match.score,
      correct,
      wrong,
      totalAnswered,
      accuracy: rewards.accuracy,
      totalTimeMs: this.match.totalTimeMs,
      avgTimeMs,
      bestStreak: this.match.bestStreak,
      xpEarned: rewards.xpEarned,
      coinsEarned: rewards.coinsEarned,
      duelPlayers: duelPlayersSummary,
      review: this.match.review
    };

    const commitResult = commitMatchOutcome(this.store, outcome);
    this.match.commitSummary = {
      ...outcome,
      ...commitResult
    };

    if (commitResult.leveledUp) {
      audioEngine.playLevelUp();
    } else if (commitResult.newBadges?.length > 0) {
      audioEngine.playUnlock();
    } else {
      audioEngine.playFinish();
    }

    this._emitState();
    if (typeof this.onMatchFinished === 'function') {
      this.onMatchFinished(this.match.commitSummary);
    }
  }

  _emitState() {
    if (typeof this.onStateChange === 'function' && this.match) {
      this.onStateChange(this.match);
    }
  }
}
