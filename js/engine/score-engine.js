/**
 * ATLAS QUIZ — Score Calculation Engine
 * Implements exact scoring rules:
 * - Easy: 100 pts | Medium: 200 pts | Hard: 300 pts
 * - Speed bonus: up to +50 pts proportional to remaining question time
 * - Streak / Combo bonus for Time Attack, Survival, and Marathon
 */

import { DIFFICULTY_POINTS, SPEED_BONUS_MAX } from '../data/game-rules.js';

export function calculateQuestionScore({
  isCorrect,
  difficulty = 'easy',
  remainingMs = 0,
  totalTimeMs = 15000,
  streak = 1,
  mode = 'classic'
}) {
  if (!isCorrect) {
    return { basePoints: 0, speedBonus: 0, comboBonus: 0, totalPoints: 0 };
  }

  const basePoints = DIFFICULTY_POINTS[difficulty] || DIFFICULTY_POINTS.easy;

  let speedBonus = 0;
  if (totalTimeMs > 0 && remainingMs > 0) {
    const ratio = Math.max(0, Math.min(1, remainingMs / totalTimeMs));
    speedBonus = Math.round(ratio * SPEED_BONUS_MAX);
  } else if (mode === 'time_attack') {
    // In global 60s Time Attack, speed bonus rewards answering in under 6 seconds
    const elapsedMs = Math.max(0, totalTimeMs);
    const ratio = Math.max(0, Math.min(1, (6000 - elapsedMs) / 6000));
    speedBonus = Math.round(ratio * SPEED_BONUS_MAX);
  }

  let comboBonus = 0;
  if (mode === 'time_attack' || mode === 'marathon' || mode === 'survival') {
    if (streak >= 10) comboBonus = 100;
    else if (streak >= 5) comboBonus = 50;
    else if (streak >= 3) comboBonus = 25;
  }

  return {
    basePoints,
    speedBonus,
    comboBonus,
    totalPoints: basePoints + speedBonus + comboBonus
  };
}

export function calculateMatchRewards({
  mode,
  correct,
  totalAnswered,
  bestStreak,
  score,
  isDailyFirstAttempt = false
}) {
  if (totalAnswered <= 0 || correct <= 0) {
    return { xpEarned: 0, coinsEarned: 0, accuracy: 0 };
  }

  const accuracy = Math.round((correct / totalAnswered) * 100);

  // XP scales honestly with performance, difficulty score & accuracy
  let xpEarned = Math.round(correct * 16 + score * 0.04);
  if (accuracy === 100 && totalAnswered >= 5) xpEarned += 35;
  if (bestStreak >= 5) xpEarned += 20;
  if (mode === 'daily' && isDailyFirstAttempt) xpEarned += 120;

  // Atlas Coins reward completion, streaks, and daily victory
  let coinsEarned = Math.round(correct * 3 + (accuracy >= 80 && totalAnswered >= 5 ? 12 : 0));
  if (bestStreak >= 5) coinsEarned += 10;
  if (bestStreak >= 10) coinsEarned += 15;
  if (mode === 'daily' && isDailyFirstAttempt) coinsEarned += 60;

  return {
    xpEarned: Math.max(0, xpEarned),
    coinsEarned: Math.max(0, coinsEarned),
    accuracy
  };
}
