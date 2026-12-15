/**
 * ATLAS QUIZ — Question Bank Engine
 * Handles asynchronous JSON loading, offline caching in memory, deterministic Daily Challenge seeding,
 * progressive difficulty waves, zero-duplicate selection, Flag Mode, Country Quizzes, and Custom Question Packs.
 */

import { CATEGORIES, SUPPORTED_LANGUAGES } from '../data/game-rules.js';
import { loadItem, saveItem } from '../core/storage.js';
import { logAppError } from '../core/error-handler.js';

const CUSTOM_QUESTIONS_STORAGE_KEY = 'custom_questions_pack';

/**
 * Deterministic 32-bit PRNG (Mulberry32) for Daily Challenge reproducible selection.
 */
export function createSeededRng(seedString) {
  let h = 2166136261 >>> 0;
  const str = String(seedString);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng(array, rng = Math.random) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function validateQuestionRecord(q) {
  if (!q || typeof q !== 'object') return false;
  if (typeof q.id !== 'string' || !q.id.trim()) return false;
  if (typeof q.category !== 'string' || !q.category.trim()) return false;
  if (!['easy', 'medium', 'hard'].includes(q.difficulty)) return false;
  if (typeof q.question !== 'string' || !q.question.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (q.options.some((o) => typeof o !== 'string' || !o.trim())) return false;
  if (!Number.isInteger(q.correctAnswer) || q.correctAnswer < 0 || q.correctAnswer > 3) return false;
  if (typeof q.explanation !== 'string' || !q.explanation.trim()) return false;
  return true;
}

class QuestionEngine {
  constructor() {
    // bankCache[lang][category] = Question[]
    this.bankCache = { fr: {}, en: {}, ar: {} };
    this.customQuestions = loadItem(CUSTOM_QUESTIONS_STORAGE_KEY, { fr: [], en: [], ar: [] });
    this.baseUrl = './data/questions';
    this.customFetcher = null; // Optional injectable loader for Node unit tests
  }

  setCustomFetcher(fn) {
    this.customFetcher = fn;
  }

  async loadCategory(lang, categoryId) {
    const safeLang = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'fr';
    if (this.bankCache[safeLang]?.[categoryId]?.length) {
      return this.bankCache[safeLang][categoryId];
    }

    const url = `${this.baseUrl}/${safeLang}/${categoryId}.json`;
    try {
      let data;
      if (this.customFetcher) {
        data = await this.customFetcher(safeLang, categoryId, url);
      } else {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
        data = await res.json();
      }

      const valid = Array.isArray(data) ? data.filter(validateQuestionRecord) : [];
      const customForCat = (this.customQuestions?.[safeLang] || []).filter(
        (q) => q.category === categoryId && validateQuestionRecord(q)
      );

      // Deduplicate by ID
      const byId = new Map();
      for (const item of [...valid, ...customForCat]) {
        if (!byId.has(item.id)) {
          byId.set(item.id, item);
        }
      }

      const merged = Array.from(byId.values());
      this.bankCache[safeLang][categoryId] = merged;
      return merged;
    } catch (err) {
      logAppError(`QuestionEngine.loadCategory(${safeLang}/${categoryId})`, err);
      return [];
    }
  }

  async loadAllCategories(lang) {
    const safeLang = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'fr';
    const results = await Promise.all(
      CATEGORIES.map((cat) => this.loadCategory(safeLang, cat.id))
    );
    return results.flat();
  }

  getCategoryQuestionCount(lang, categoryId) {
    const safeLang = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'fr';
    return this.bankCache[safeLang]?.[categoryId]?.length || 100;
  }

  /**
   * Extensibility API: allows registering additional verified questions at runtime or via JSON import.
   */
  registerCustomQuestions(lang, questions = []) {
    const safeLang = SUPPORTED_LANGUAGES.includes(lang) ? lang : 'fr';
    if (!this.customQuestions[safeLang]) this.customQuestions[safeLang] = [];
    let added = 0;
    const existingIds = new Set(this.customQuestions[safeLang].map((q) => q.id));

    for (const q of questions) {
      if (validateQuestionRecord(q) && !existingIds.has(q.id)) {
        this.customQuestions[safeLang].push({ ...q, language: safeLang });
        existingIds.add(q.id);
        // Clear cached category so next read merges the new question
        if (this.bankCache[safeLang]?.[q.category]) {
          delete this.bankCache[safeLang][q.category];
        }
        added += 1;
      }
    }
    saveItem(CUSTOM_QUESTIONS_STORAGE_KEY, this.customQuestions);
    return added;
  }

  /**
   * Synchronizes new question packs published by the scheduled GitHub Action
   * (`./data/questions/packs/manifest.json`). Safe & non-blocking when offline.
   */
  async syncRemotePacks(customPackFetcher = null) {
    const SYNCED_PACKS_KEY = 'synced_question_packs';
    const syncedIds = new Set(loadItem(SYNCED_PACKS_KEY, []));
    const manifestUrl = `${this.baseUrl}/packs/manifest.json`;

    const fetchJson = async (url) => {
      if (typeof customPackFetcher === 'function') {
        return customPackFetcher(url);
      }
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    };

    try {
      const manifest = await fetchJson(manifestUrl);
      const packs = Array.isArray(manifest?.packs) ? manifest.packs : [];
      let totalAdded = 0;

      for (const entry of packs) {
        if (!entry?.id || !entry?.file || syncedIds.has(entry.id)) continue;
        try {
          const packData = await fetchJson(`${this.baseUrl}/packs/${entry.file}`);
          if (!packData || typeof packData !== 'object') continue;
          for (const lang of SUPPORTED_LANGUAGES) {
            if (Array.isArray(packData[lang]) && packData[lang].length > 0) {
              totalAdded += this.registerCustomQuestions(lang, packData[lang]);
            }
          }
          syncedIds.add(entry.id);
        } catch (packErr) {
          logAppError(`QuestionEngine.syncRemotePacks(${entry.id})`, packErr);
        }
      }

      if (syncedIds.size > 0) {
        saveItem(SYNCED_PACKS_KEY, Array.from(syncedIds));
      }
      return { ok: true, totalAdded, syncedCount: syncedIds.size };
    } catch (_) {
      // Offline or manifest unavailable: silently keep embedded + already cached packs
      return { ok: false, totalAdded: 0, syncedCount: syncedIds.size };
    }
  }

  /**
   * Builds a deterministic 10-question Daily Challenge for a given YYYY-MM-DD local date.
   * Progressive difficulty: 4 easy -> 4 medium -> 2 hard across diverse categories.
   */
  async selectDailyQuestions(lang, dateKey) {
    const all = await this.loadAllCategories(lang);
    // Sort canonically by ID so FR, EN, and AR pick the exact same 10 IDs on the same date!
    const sorted = [...all].sort((a, b) => a.id.localeCompare(b.id));
    const rng = createSeededRng(`ATLAS_QUIZ_DAILY_V1_${dateKey}`);

    const easy = shuffleWithRng(sorted.filter((q) => q.difficulty === 'easy'), rng);
    const medium = shuffleWithRng(sorted.filter((q) => q.difficulty === 'medium'), rng);
    const hard = shuffleWithRng(sorted.filter((q) => q.difficulty === 'hard'), rng);

    const picked = [];
    const usedIds = new Set();
    const catQuota = {};

    const pickWithDiversity = (pool, targetCount) => {
      for (const q of pool) {
        if (picked.length >= targetCount) break;
        if (usedIds.has(q.id)) continue;
        if ((catQuota[q.category] || 0) >= 2) continue;
        usedIds.add(q.id);
        catQuota[q.category] = (catQuota[q.category] || 0) + 1;
        picked.push(q);
      }
      // Fallback without category cap if needed
      for (const q of pool) {
        if (picked.length >= targetCount) break;
        if (!usedIds.has(q.id)) {
          usedIds.add(q.id);
          picked.push(q);
        }
      }
    };

    pickWithDiversity(easy, 4);
    pickWithDiversity(medium, 8);
    pickWithDiversity(hard, 10);

    return picked;
  }

  /**
   * Builds an ordered or dynamic question pool for any mode with ZERO duplicates.
   */
  async buildPoolForConfig(config) {
    const {
      lang = 'fr',
      mode = 'classic',
      category = 'mixed',
      subcategory = null,
      difficulty = null,
      countryCode = null,
      countryKeywords = [],
      moroccoSubcategories = null,
      moroccoKeywords = []
    } = config;

    if (mode === 'daily' && config.dateKey) {
      return this.selectDailyQuestions(lang, config.dateKey);
    }

    let sourcePool = [];
    if (mode === 'flags') {
      const geo = await this.loadCategory(lang, 'geography');
      sourcePool = geo.filter((q) => Boolean(q.flagCode) || q.subcategory === 'flags');
    } else if (countryCode) {
      const all = await this.loadAllCategories(lang);
      const upperCode = countryCode.toUpperCase();
      const kwLower = (countryKeywords || []).map((k) => k.toLowerCase()).filter(Boolean);

      const directMatches = all.filter((q) => {
        if (q.countryTag && q.countryTag.toUpperCase() === upperCode) return true;
        if (q.flagCode && q.flagCode.toUpperCase() === upperCode) return true;
        if (kwLower.length) {
          const hay = `${q.question} ${q.explanation}`.toLowerCase();
          return kwLower.some((kw) => kw.length >= 3 && hay.includes(kw));
        }
        return false;
      });

      if (directMatches.length >= 8) {
        sourcePool = shuffleWithRng(directMatches);
      } else {
        const geo = await this.loadCategory(lang, 'geography');
        const used = new Set(directMatches.map((q) => q.id));
        const supplement = shuffleWithRng(geo.filter((q) => !used.has(q.id)));
        sourcePool = [...shuffleWithRng(directMatches), ...supplement.slice(0, 12)];
      }
    } else if (moroccoSubcategories || moroccoKeywords?.length) {
      const mar = await this.loadCategory(lang, 'morocco');
      const kwLower = (moroccoKeywords || []).map((k) => k.toLowerCase());
      const subSet = new Set(moroccoSubcategories || []);
      const stageMatches = mar.filter((q) => {
        if (subSet.has(q.subcategory)) return true;
        const hay = `${q.question} ${q.explanation} ${(q.options || []).join(' ')}`.toLowerCase();
        return kwLower.some((kw) => kw.length >= 3 && hay.includes(kw));
      });
      const used = new Set(stageMatches.map((q) => q.id));
      const rest = shuffleWithRng(mar.filter((q) => !used.has(q.id)));
      sourcePool = [...shuffleWithRng(stageMatches), ...rest];
    } else if (category && category !== 'mixed') {
      sourcePool = await this.loadCategory(lang, category);
    } else {
      sourcePool = await this.loadAllCategories(lang);
    }

    // Optional subcategory / difficulty filter for Category Challenges
    let filtered = [...sourcePool];
    if (subcategory) {
      const subMatches = filtered.filter((q) => q.subcategory === subcategory);
      if (subMatches.length >= 5) {
        const used = new Set(subMatches.map((q) => q.id));
        const pad = shuffleWithRng(filtered.filter((q) => !used.has(q.id)));
        filtered = [...shuffleWithRng(subMatches), ...pad];
      }
    }
    if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) {
      const diffMatches = filtered.filter((q) => q.difficulty === difficulty);
      if (diffMatches.length >= 5) {
        filtered = diffMatches;
      }
    }

    // Deduplicate strictly by ID
    const uniqueMap = new Map();
    for (const q of filtered) {
      if (!uniqueMap.has(q.id)) uniqueMap.set(q.id, q);
    }
    const uniquePool = Array.from(uniqueMap.values());

    if (subcategory && !difficulty) {
      // Preserve primary subcategory matches first when doing a specific subcategory challenge
      const primary = shuffleWithRng(uniquePool.filter((q) => q.subcategory === subcategory));
      const secondary = shuffleWithRng(uniquePool.filter((q) => q.subcategory !== subcategory));
      return [...primary, ...secondary];
    }

    // Progressive ordering for Survival & Marathon
    if (mode === 'survival' || mode === 'marathon') {
      const easy = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'easy'));
      const medium = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'medium'));
      const hard = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'hard'));

      // Wave 1: 5 easy -> Wave 2: 7 medium -> Wave 3: alternating medium/hard -> Wave 4: all remaining hard + unused
      const ordered = [];
      ordered.push(...easy.splice(0, 5));
      ordered.push(...medium.splice(0, 7));
      while (medium.length || hard.length) {
        if (hard.length) ordered.push(hard.shift());
        if (hard.length) ordered.push(hard.shift());
        if (medium.length) ordered.push(medium.shift());
      }
      ordered.push(...easy);
      return ordered;
    }

    // Classic, Flags, Duel Local: balanced difficulty mix (40% easy, 40% medium, 20% hard)
    if (!difficulty && (mode === 'classic' || mode === 'duel_local' || mode === 'flags')) {
      const targetCount = config.questionCount || (mode === 'duel_local' ? 6 : 10);
      if (countryCode || moroccoSubcategories || moroccoKeywords?.length) {
        // Pool is already ordered: relevant questions first, supplements after
        return uniquePool.slice(0, targetCount);
      }
      const easy = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'easy'));
      const medium = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'medium'));
      const hard = shuffleWithRng(uniquePool.filter((q) => q.difficulty === 'hard'));

      const easyTarget = Math.ceil(targetCount * 0.4);
      const medTarget = Math.floor(targetCount * 0.4);
      const hardTarget = Math.max(1, targetCount - easyTarget - medTarget);

      const picked = [
        ...easy.slice(0, easyTarget),
        ...medium.slice(0, medTarget),
        ...hard.slice(0, hardTarget)
      ];
      const used = new Set(picked.map((q) => q.id));
      for (const q of shuffleWithRng(uniquePool)) {
        if (picked.length >= targetCount) break;
        if (!used.has(q.id)) {
          used.add(q.id);
          picked.push(q);
        }
      }
      return picked.slice(0, targetCount);
    }

    // Time Attack & general fallback: full shuffled unique deck
    return shuffleWithRng(uniquePool);
  }
}

export const questionEngine = new QuestionEngine();
