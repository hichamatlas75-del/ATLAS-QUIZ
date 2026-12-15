/**
 * ATLAS QUIZ — WORLD KNOWLEDGE CHALLENGE
 * Core Game Rules, Categories, Levels, Shop Catalog, Badges & Constants
 */

export const APP_VERSION = '1.0.0';
export const STORAGE_PREFIX = 'atlas_quiz_v1_';

export const SUPPORTED_LANGUAGES = ['fr', 'en', 'ar'];

export const DIFFICULTY_POINTS = {
  easy: 100,
  medium: 200,
  hard: 300
};

export const SPEED_BONUS_MAX = 50;

export const GAME_MODES = {
  classic: {
    id: 'classic',
    questionCount: 10,
    timePerQuestionSec: 15,
    lives: null,
    showExplanationImmediate: true,
    allowLifelines: true,
    accent: '#D4AF37',
    icon: 'compass'
  },
  time_attack: {
    id: 'time_attack',
    questionCount: null, // unlimited within 60s
    globalTimeSec: 60,
    timePerQuestionSec: null,
    lives: null,
    showExplanationImmediate: false,
    allowLifelines: true,
    accent: '#E07A38',
    icon: 'timer'
  },
  survival: {
    id: 'survival',
    questionCount: null,
    timePerQuestionSec: 18,
    lives: 3,
    progressiveDifficulty: true,
    showExplanationImmediate: true,
    allowLifelines: true,
    accent: '#D64550',
    icon: 'shield'
  },
  daily: {
    id: 'daily',
    questionCount: 10,
    timePerQuestionSec: 15,
    lives: null,
    progressiveDifficulty: true,
    showExplanationImmediate: true,
    allowLifelines: true,
    singleAttemptPerDay: true,
    dailyBonusCoins: 60,
    dailyBonusXp: 120,
    accent: '#2FA88A',
    icon: 'calendar'
  },
  duel_local: {
    id: 'duel_local',
    questionCount: 6, // 6 rounds x 2 players = 12 turns on the same 6 questions
    timePerQuestionSec: 15,
    lives: null,
    showExplanationImmediate: true,
    allowLifelines: false, // fair head-to-head rules
    accent: '#3B82F6',
    icon: 'swords'
  },
  duel_online: {
    id: 'duel_online',
    disabledPendingBackend: true,
    accent: '#64748B',
    icon: 'globe_link'
  },
  marathon: {
    id: 'marathon',
    questionCount: null, // unlimited progressive run
    timePerQuestionSec: 20,
    lives: 3,
    progressiveDifficulty: true,
    showExplanationImmediate: true,
    allowLifelines: true,
    accent: '#C99E2C',
    icon: 'trophy'
  },
  flags: {
    id: 'flags',
    isSpecialSubmode: true,
    parentCategory: 'geography',
    questionCount: 10,
    timePerQuestionSec: 15,
    lives: null,
    showExplanationImmediate: true,
    allowLifelines: true,
    accent: '#2B8CBE',
    icon: 'flag'
  }
};

export const CATEGORIES = [
  {
    id: 'geography',
    code: 'GEO',
    color: '#2678C4',
    colorSoft: 'rgba(38, 120, 196, 0.16)',
    icon: 'globe',
    hasFlagMode: true,
    subcategories: ['countries', 'capitals', 'flags', 'continents', 'oceans', 'rivers', 'mountains', 'deserts', 'borders', 'cities'],
    challenges: [
      { id: 'geo_flags', type: 'flags', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'geo_capitals', subcategory: 'capitals', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'geo_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'history',
    code: 'HIS',
    color: '#B87D2E',
    colorSoft: 'rgba(184, 125, 46, 0.16)',
    icon: 'columns',
    subcategories: ['antiquity', 'civilizations', 'middle_ages', 'discoveries', 'modern_history', 'figures', 'heritage', 'inventions'],
    challenges: [
      { id: 'his_antiquity', subcategory: 'antiquity', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'his_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'science',
    code: 'SCI',
    color: '#1F9D8B',
    colorSoft: 'rgba(31, 157, 139, 0.16)',
    icon: 'atom',
    subcategories: ['physics', 'chemistry', 'biology', 'astronomy', 'human_body', 'mathematics', 'electricity', 'natural_sciences'],
    challenges: [
      { id: 'sci_cosmos', subcategory: 'astronomy', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'sci_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'sports',
    code: 'SPO',
    color: '#D95D39',
    colorSoft: 'rgba(217, 93, 57, 0.16)',
    icon: 'medal',
    subcategories: ['football', 'basketball', 'tennis', 'athletics', 'olympics', 'motorsports', 'combat_sports', 'records'],
    challenges: [
      { id: 'spo_football', subcategory: 'football', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'spo_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'nature',
    code: 'NAT',
    color: '#2E9359',
    colorSoft: 'rgba(46, 147, 89, 0.16)',
    icon: 'leaf',
    subcategories: ['animals', 'plants', 'oceans', 'ecosystems', 'environment', 'biodiversity', 'climate', 'geology'],
    challenges: [
      { id: 'nat_wildlife', subcategory: 'animals', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'nat_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'culture',
    code: 'CUL',
    color: '#C25975',
    colorSoft: 'rgba(194, 89, 117, 0.16)',
    icon: 'palette',
    subcategories: ['cinema', 'music', 'literature', 'painting', 'architecture', 'photography', 'arts', 'personalities'],
    challenges: [
      { id: 'cul_arts', subcategory: 'literature', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'cul_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'morocco',
    code: 'MAR',
    color: '#C49A2C',
    colorSoft: 'rgba(196, 154, 44, 0.18)',
    icon: 'zellige',
    isSignature: true,
    subcategories: [
      'morocco_history',
      'dynasties',
      'morocco_geography',
      'imperial_cities',
      'monuments',
      'heritage',
      'morocco_gastronomy',
      'traditions',
      'morocco_music',
      'morocco_sport',
      'personalities',
      'amazigh_culture',
      'regions'
    ],
    challenges: [
      { id: 'mar_imperial', subcategory: 'imperial_cities', questionCount: 10, targetAccuracy: 80, rewardCoins: 50 },
      { id: 'mar_heritage', subcategory: 'heritage', questionCount: 10, targetAccuracy: 80, rewardCoins: 50 },
      { id: 'mar_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 75, rewardCoins: 75 }
    ]
  },
  {
    id: 'technology',
    code: 'TEC',
    color: '#2F88B8',
    colorSoft: 'rgba(47, 136, 184, 0.16)',
    icon: 'circuit',
    subcategories: ['computing', 'internet', 'ai', 'programming', 'smartphones', 'networks', 'robotics', 'inventions', 'cybersecurity'],
    challenges: [
      { id: 'tec_ai', subcategory: 'ai', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'tec_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'logic',
    code: 'LOG',
    color: '#5C7CFA',
    colorSoft: 'rgba(92, 124, 250, 0.16)',
    icon: 'puzzle',
    subcategories: ['riddles', 'sequences', 'reasoning', 'mental_math', 'math_problems', 'deduction', 'observation', 'spatial_logic'],
    challenges: [
      { id: 'log_sequences', subcategory: 'sequences', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'log_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  },
  {
    id: 'gastronomy',
    code: 'GAS',
    color: '#C96A3B',
    colorSoft: 'rgba(201, 106, 59, 0.16)',
    icon: 'chef',
    subcategories: ['world_cuisine', 'traditional_dishes', 'ingredients', 'spices', 'techniques', 'pastry', 'moroccan_cuisine', 'regional_specialties'],
    challenges: [
      { id: 'gas_world', subcategory: 'world_cuisine', questionCount: 10, targetAccuracy: 80, rewardCoins: 45 },
      { id: 'gas_master', difficulty: 'hard', questionCount: 10, targetAccuracy: 70, rewardCoins: 65 }
    ]
  }
];

export const PLAYER_LEVELS = [
  { level: 1, key: 'lvl_1', minXp: 0, rewardCoins: 0 },
  { level: 2, key: 'lvl_2', minXp: 300, rewardCoins: 50 },
  { level: 3, key: 'lvl_3', minXp: 800, rewardCoins: 75 },
  { level: 4, key: 'lvl_4', minXp: 1600, rewardCoins: 100 },
  { level: 5, key: 'lvl_5', minXp: 2800, rewardCoins: 140 },
  { level: 6, key: 'lvl_6', minXp: 4500, rewardCoins: 180 },
  { level: 7, key: 'lvl_7', minXp: 7000, rewardCoins: 240 },
  { level: 8, key: 'lvl_8', minXp: 10500, rewardCoins: 350 }
];

export const CATEGORY_LEVEL_THRESHOLDS = [0, 200, 550, 1100, 1900, 3000];

export const LIFELINES = {
  fifty: {
    id: 'fifty',
    cost: 30,
    maxPerMatch: 2
  },
  hint: {
    id: 'hint',
    cost: 25,
    maxPerMatch: 2
  },
  time: {
    id: 'time',
    cost: 20,
    maxPerMatch: 2,
    extraSeconds: 5
  },
  skip: {
    id: 'skip',
    cost: 40,
    maxPerMatch: 1
  }
};

export const BADGES = [
  { id: 'first_step', icon: 'compass', rewardCoins: 25, condition: (s) => s.gamesPlayed >= 1 },
  { id: 'perfect_ten', icon: 'star', rewardCoins: 60, condition: (s, m) => m && m.totalAnswered >= 10 && m.accuracy === 100 },
  { id: 'speed_thinker', icon: 'bolt', rewardCoins: 45, condition: (s, m) => m && m.totalAnswered >= 10 && m.accuracy >= 80 && m.avgTimeMs <= 5000 },
  { id: 'streak_10', icon: 'flame', rewardCoins: 50, condition: (s) => s.bestStreak >= 10 },
  { id: 'streak_25', icon: 'crown', rewardCoins: 100, condition: (s) => s.bestStreak >= 25 },
  { id: 'daily_devotee', icon: 'calendar', rewardCoins: 50, condition: (s) => s.dailyCompletedCount >= 1 },
  { id: 'daily_streak_5', icon: 'sun', rewardCoins: 110, condition: (s) => s.dailyCompletedCount >= 5 },
  { id: 'morocco_ambassador', icon: 'zellige', rewardCoins: 80, condition: (s) => (s.categoryStats?.morocco?.correct || 0) >= 25 },
  { id: 'flag_expert', icon: 'flag', rewardCoins: 60, condition: (s, m) => m && m.mode === 'flags' && m.accuracy >= 90 },
  { id: 'survivor_15', icon: 'shield', rewardCoins: 75, condition: (s, m) => m && m.mode === 'survival' && m.correct >= 15 },
  { id: 'marathon_25', icon: 'trophy', rewardCoins: 90, condition: (s, m) => m && m.mode === 'marathon' && m.correct >= 25 },
  { id: 'time_sprinter', icon: 'timer', rewardCoins: 70, condition: (s, m) => m && m.mode === 'time_attack' && m.correct >= 12 },
  { id: 'world_traveler', icon: 'globe', rewardCoins: 80, condition: (s) => (s.explorerDiscoveredCount || 0) >= 10 },
  { id: 'atlas_cartographer', icon: 'map', rewardCoins: 140, condition: (s) => (s.explorerMasteredCount || 0) >= 10 },
  { id: 'polymath', icon: 'atom', rewardCoins: 120, condition: (s) => CATEGORIES.every((c) => (s.categoryStats?.[c.id]?.played || 0) >= 1) },
  { id: 'centurion', icon: 'medal', rewardCoins: 100, condition: (s) => s.totalCorrect >= 100 }
];

export const SHOP_ITEMS = [
  // Visual Themes
  { id: 'theme_midnight', category: 'themes', cost: 0, defaultUnlocked: true, previewColor: '#0A162E' },
  { id: 'theme_ivory', category: 'themes', cost: 160, defaultUnlocked: false, previewColor: '#F5F1E6' },
  { id: 'theme_kasbah', category: 'themes', cost: 220, defaultUnlocked: false, previewColor: '#1F1710' },
  { id: 'theme_ocean', category: 'themes', cost: 200, defaultUnlocked: false, previewColor: '#09242E' },

  // Avatars
  { id: 'avatar_globe', category: 'avatars', cost: 0, defaultUnlocked: true, icon: 'globe' },
  { id: 'avatar_zellige', category: 'avatars', cost: 90, defaultUnlocked: false, icon: 'zellige' },
  { id: 'avatar_astrolabe', category: 'avatars', cost: 120, defaultUnlocked: false, icon: 'compass' },
  { id: 'avatar_owl', category: 'avatars', cost: 140, defaultUnlocked: false, icon: 'owl' },
  { id: 'avatar_falcon', category: 'avatars', cost: 160, defaultUnlocked: false, icon: 'falcon' },
  { id: 'avatar_lion', category: 'avatars', cost: 220, defaultUnlocked: false, icon: 'lion' },

  // Profile Frames
  { id: 'frame_classic', category: 'frames', cost: 0, defaultUnlocked: true },
  { id: 'frame_bronze', category: 'frames', cost: 100, defaultUnlocked: false },
  { id: 'frame_sapphire', category: 'frames', cost: 170, defaultUnlocked: false },
  { id: 'frame_imperial', category: 'frames', cost: 260, defaultUnlocked: false },

  // Card Skins
  { id: 'card_velvet', category: 'cards', cost: 0, defaultUnlocked: true },
  { id: 'card_parchment', category: 'cards', cost: 130, defaultUnlocked: false },
  { id: 'card_royal', category: 'cards', cost: 190, defaultUnlocked: false },
  { id: 'card_zellige', category: 'cards', cost: 240, defaultUnlocked: false },

  // Victory Effects
  { id: 'fx_gold', category: 'effects', cost: 0, defaultUnlocked: true },
  { id: 'fx_constellation', category: 'effects', cost: 140, defaultUnlocked: false },
  { id: 'fx_fireworks', category: 'effects', cost: 190, defaultUnlocked: false },
  { id: 'fx_starlight', category: 'effects', cost: 240, defaultUnlocked: false }
];
