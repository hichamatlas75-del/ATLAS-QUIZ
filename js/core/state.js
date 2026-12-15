/**
 * ATLAS QUIZ — Centralized State Store
 * Manages Player Profile, Settings, Cosmetics, Category Progress, Explorer State,
 * Daily Challenge Records, Leaderboards, and Active Match Session Persistence.
 */

import { CATEGORIES, SHOP_ITEMS, SUPPORTED_LANGUAGES } from '../data/game-rules.js';
import { loadItem, saveItem, removeItem } from './storage.js';

const PROFILE_KEY = 'player_state';
const ACTIVE_SESSION_KEY = 'active_session';

function createInitialCategoryStats() {
  const map = {};
  for (const cat of CATEGORIES) {
    map[cat.id] = {
      played: 0,
      questionsAnswered: 0,
      correct: 0,
      wrong: 0,
      xp: 0,
      bestScore: 0,
      totalTimeMs: 0,
      completedChallenges: []
    };
  }
  return map;
}

export function createDefaultState() {
  const defaultUnlocked = SHOP_ITEMS.filter((i) => i.defaultUnlocked).map((i) => i.id);
  return {
    schemaVersion: 1,
    createdAt: new Date().toISOString(),
    profile: {
      id: `player_${Math.random().toString(36).slice(2, 10)}`,
      name: 'Explorateur',
      avatar: 'avatar_globe',
      frame: 'frame_classic',
      theme: 'theme_midnight',
      cardSkin: 'card_velvet',
      victoryFx: 'fx_gold'
    },
    settings: {
      language: 'fr',
      muted: false,
      volume: 0.75,
      reducedMotion: false
    },
    xp: 0,
    coins: 150,
    unlockedItems: defaultUnlocked,
    unlockedBadges: [],
    badgeUnlockDates: {},
    stats: {
      gamesPlayed: 0,
      questionsAnswered: 0,
      totalCorrect: 0,
      totalWrong: 0,
      bestScore: 0,
      bestStreak: 0,
      totalResponseTimeMs: 0,
      modeRecords: {
        classic: { bestScore: 0, played: 0 },
        time_attack: { bestScore: 0, bestCorrect: 0, played: 0 },
        survival: { bestScore: 0, bestStreak: 0, played: 0 },
        daily: { bestScore: 0, played: 0 },
        duel_local: { bestScore: 0, played: 0 },
        marathon: { bestScore: 0, bestQuestions: 0, bestStreak: 0, played: 0 },
        flags: { bestScore: 0, played: 0 }
      },
      dailyActivity: {} // { 'YYYY-MM-DD': { xp, played, correct, answered } }
    },
    categoryStats: createInitialCategoryStats(),
    dailyChallenges: {}, // { 'YYYY-MM-DD': { completedAt, score, correct, total, accuracy, xpEarned, coinsEarned, review } }
    explorer: {
      discoveredCountries: [], // ISO2 list
      masteredCountries: [],   // ISO2 list (quiz >= 80%)
      countryBestAccuracy: {}, // { ISO2: number }
      moroccoTrailStages: {}   // { stageId: { completed: true, bestAccuracy: number, score: number } }
    },
    history: [],      // Last 40 match summaries (with detailed review kept on last 15)
    leaderboard: [],  // Top 100 local score entries across modes/categories/dates
    antiAbuse: {
      claimedMatchIds: [],
      claimedDailyDates: [],
      claimedBadges: [],
      claimedLevels: [1],
      claimedChallenges: []
    },
    firebaseSync: {
      enabled: false,
      lastPreparedPayloadAt: null
    }
  };
}

function mergeWithDefaults(saved) {
  const base = createDefaultState();
  if (!saved || typeof saved !== 'object') return base;

  const merged = {
    ...base,
    ...saved,
    profile: { ...base.profile, ...(saved.profile || {}) },
    settings: { ...base.settings, ...(saved.settings || {}) },
    stats: {
      ...base.stats,
      ...(saved.stats || {}),
      modeRecords: { ...base.stats.modeRecords, ...(saved.stats?.modeRecords || {}) },
      dailyActivity: { ...(saved.stats?.dailyActivity || {}) }
    },
    categoryStats: { ...base.categoryStats, ...(saved.categoryStats || {}) },
    explorer: { ...base.explorer, ...(saved.explorer || {}) },
    antiAbuse: { ...base.antiAbuse, ...(saved.antiAbuse || {}) }
  };

  // Ensure all 10 categories exist even after future upgrades
  for (const cat of CATEGORIES) {
    if (!merged.categoryStats[cat.id]) {
      merged.categoryStats[cat.id] = createInitialCategoryStats()[cat.id];
    }
  }

  // Clamp non-negative invariants (Section 20: Pas de progression négative)
  merged.xp = Math.max(0, Math.floor(Number(merged.xp) || 0));
  merged.coins = Math.max(0, Math.floor(Number(merged.coins) || 0));

  if (!SUPPORTED_LANGUAGES.includes(merged.settings.language)) {
    merged.settings.language = 'fr';
  }

  return merged;
}

class StateStore {
  constructor() {
    this.state = mergeWithDefaults(loadItem(PROFILE_KEY, null));
    this.listeners = new Set();
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }

  persist() {
    saveItem(PROFILE_KEY, this.state);
    this.notify();
  }

  update(mutator) {
    mutator(this.state);
    // Enforce non-negative XP & Coins invariants
    this.state.xp = Math.max(0, Math.floor(this.state.xp));
    this.state.coins = Math.max(0, Math.floor(this.state.coins));
    this.persist();
    return this.state;
  }

  resetProfile(keepLanguage = true) {
    const currentLang = this.state.settings.language;
    this.state = createDefaultState();
    if (keepLanguage) {
      this.state.settings.language = currentLang;
    }
    removeItem(ACTIVE_SESSION_KEY);
    this.persist();
    return this.state;
  }

  exportBackupJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importBackupJson(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      throw new Error('Invalid backup format');
    }
    this.state = mergeWithDefaults(parsed);
    this.persist();
    return this.state;
  }

  saveActiveSession(sessionData) {
    if (!sessionData) {
      removeItem(ACTIVE_SESSION_KEY);
    } else {
      saveItem(ACTIVE_SESSION_KEY, sessionData);
    }
  }

  loadActiveSession() {
    return loadItem(ACTIVE_SESSION_KEY, null);
  }

  clearActiveSession() {
    removeItem(ACTIVE_SESSION_KEY);
  }
}

export const store = new StateStore();
