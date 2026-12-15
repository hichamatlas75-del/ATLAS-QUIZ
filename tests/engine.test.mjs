/**
 * ATLAS QUIZ — Automated Engine, Modes, Economy & Progression Unit Tests
 * Run with: node --test tests/engine.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock localStorage before importing store
const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k),
  clear: () => memStorage.clear()
};

const { store } = await import('../js/core/state.js');
const { questionEngine } = await import('../js/engine/question-engine.js');
const { calculateQuestionScore, calculateMatchRewards } = await import('../js/engine/score-engine.js');
const { computePlayerLevel } = await import('../js/engine/progression-engine.js');
const { commitMatchOutcome, purchaseOrEquipShopItem } = await import('../js/engine/economy-engine.js');
const { GameEngine } = await import('../js/engine/game-engine.js');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Inject filesystem fetcher so questionEngine loads real JSON banks in Node
questionEngine.setCustomFetcher(async (lang, categoryId) => {
  const fp = path.join(root, 'data', 'questions', lang, `${categoryId}.json`);
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
});

test('Question loading: loads all 10 categories in FR/EN/AR without duplicates', async () => {
  const allFr = await questionEngine.loadAllCategories('fr');
  assert.equal(allFr.length, 1000, 'Expected 1000 FR questions across 10 categories');
  const ids = new Set(allFr.map((q) => q.id));
  assert.equal(ids.size, 1000, 'Expected 1000 unique IDs');
});

test('Daily Challenge: deterministic same 10 questions across FR, EN, AR for a given date', async () => {
  const frDaily = await questionEngine.selectDailyQuestions('fr', '2026-12-15');
  const enDaily = await questionEngine.selectDailyQuestions('en', '2026-12-15');
  const arDaily = await questionEngine.selectDailyQuestions('ar', '2026-12-15');
  assert.equal(frDaily.length, 10);
  assert.deepEqual(frDaily.map((q) => q.id), enDaily.map((q) => q.id));
  assert.deepEqual(frDaily.map((q) => q.id), arDaily.map((q) => q.id));
});

test('Scoring engine: base points + speed bonus + combo bonus', () => {
  const easyFast = calculateQuestionScore({
    isCorrect: true,
    difficulty: 'easy',
    remainingMs: 15000,
    totalTimeMs: 15000,
    streak: 1,
    mode: 'classic'
  });
  assert.equal(easyFast.basePoints, 100);
  assert.equal(easyFast.speedBonus, 50);
  assert.equal(easyFast.totalPoints, 150);

  const hardWrong = calculateQuestionScore({
    isCorrect: false,
    difficulty: 'hard',
    remainingMs: 10000,
    totalTimeMs: 15000,
    streak: 5,
    mode: 'classic'
  });
  assert.equal(hardWrong.totalPoints, 0);
});

test('Classic mode: single-validation lock prevents double scoring & completes cleanly', async () => {
  store.resetProfile(true);
  const engine = new GameEngine(store);
  const res = await engine.startMatch({ mode: 'classic', category: 'geography', lang: 'fr' });
  assert.equal(res.started, true);

  const match = engine.getActiveMatch();
  assert.equal(match.questions.length, 10);
  // Check zero duplicates in match pool
  assert.equal(new Set(match.questions.map((q) => q.id)).size, 10);

  // Answer Q1 twice — second call must return null and not increment score
  const q1 = engine.getCurrentQuestion();
  const r1 = engine.submitAnswer(q1.correctAnswer, false);
  assert.ok(r1 && r1.isCorrect);
  const scoreAfterFirst = match.score;
  const r1Dup = engine.submitAnswer(q1.correctAnswer, false);
  assert.equal(r1Dup, null, 'Double validation must be blocked');
  assert.equal(match.score, scoreAfterFirst);

  // Finish remaining 9 questions
  for (let i = 1; i < 10; i++) {
    await engine.nextQuestion();
    const q = engine.getCurrentQuestion();
    engine.submitAnswer(q.correctAnswer, false);
  }
  await engine.nextQuestion();
  assert.equal(engine.getActiveMatch().phase, 'FINISHED');
  assert.equal(engine.getActiveMatch().commitSummary.correct, 10);
  assert.equal(engine.getActiveMatch().commitSummary.accuracy, 100);
  assert.ok(store.getState().unlockedBadges.includes('first_step'));
  assert.ok(store.getState().unlockedBadges.includes('perfect_ten'));
  engine.stopTimers();
});

test('Anti-double-reward: committing the same matchId twice grants zero extra coins/XP', () => {
  store.resetProfile(true);
  const outcome = {
    matchId: 'match_unique_test_1',
    dateKey: '2026-12-15',
    mode: 'classic',
    category: 'science',
    score: 1200,
    correct: 8,
    wrong: 2,
    totalAnswered: 10,
    accuracy: 80,
    totalTimeMs: 42000,
    avgTimeMs: 4200,
    bestStreak: 5,
    xpEarned: 150,
    coinsEarned: 40,
    review: []
  };
  const first = commitMatchOutcome(store, outcome);
  assert.equal(first.alreadyClaimed, false);
  const xpAfter = store.getState().xp;
  const coinsAfter = store.getState().coins;

  const second = commitMatchOutcome(store, outcome);
  assert.equal(second.alreadyClaimed, true);
  assert.equal(store.getState().xp, xpAfter);
  assert.equal(store.getState().coins, coinsAfter);
});

test('Survival mode: 3 lives deplete on wrong answers and end match', async () => {
  store.resetProfile(true);
  const engine = new GameEngine(store);
  await engine.startMatch({ mode: 'survival', category: 'history', lang: 'fr' });
  assert.equal(engine.getActiveMatch().lives, 3);

  for (let i = 0; i < 3; i++) {
    const q = engine.getCurrentQuestion();
    const wrongIdx = (q.correctAnswer + 1) % 4;
    engine.submitAnswer(wrongIdx, false);
    await engine.nextQuestion();
  }
  assert.equal(engine.getActiveMatch().phase, 'FINISHED');
  assert.equal(engine.getActiveMatch().finishReason, 'NO_LIVES');
  engine.stopTimers();
});

test('Daily Challenge: single attempt per calendar day enforced', async () => {
  store.resetProfile(true);
  const engine = new GameEngine(store);
  const dateKey = '2026-12-15';
  await engine.startMatch({ mode: 'daily', dateKey, lang: 'fr' });
  for (let i = 0; i < 10; i++) {
    const q = engine.getCurrentQuestion();
    engine.submitAnswer(q.correctAnswer, false);
    await engine.nextQuestion();
  }
  assert.equal(engine.getActiveMatch().phase, 'FINISHED');

  const secondTry = await engine.startMatch({ mode: 'daily', dateKey, lang: 'fr' });
  assert.equal(secondTry.alreadyCompletedDaily, true);
  engine.stopTimers();
});

test('Local Duel: alternating turns on identical questions & Online Duel disabled', async () => {
  store.resetProfile(true);
  const engine = new GameEngine(store);

  await assert.rejects(
    () => engine.startMatch({ mode: 'duel_online' }),
    /ONLINE_DUEL_DISABLED_NO_BACKEND/
  );

  await engine.startMatch({
    mode: 'duel_local',
    category: 'morocco',
    player1Name: 'Amina',
    player2Name: 'Youssef',
    lang: 'fr'
  });
  const m = engine.getActiveMatch();
  assert.equal(m.phase, 'DUEL_HANDOFF');
  assert.equal(m.questions.length, 6);

  for (let r = 0; r < 6; r++) {
    assert.equal(m.phase, 'DUEL_HANDOFF');
    engine.beginDuelPlayerTurn();
    const q = engine.getCurrentQuestion();
    engine.submitAnswer(q.correctAnswer, false); // P1 right
    assert.equal(m.phase, 'DUEL_HANDOFF');
    engine.beginDuelPlayerTurn();
    engine.submitAnswer((q.correctAnswer + 1) % 4, false); // P2 wrong
    assert.equal(m.phase, 'DUEL_ROUND_REVEAL');
    await engine.nextQuestion();
  }
  assert.equal(m.phase, 'FINISHED');
  assert.equal(m.commitSummary.duelPlayers[0].correct, 6);
  assert.equal(m.commitSummary.duelPlayers[1].correct, 0);
  engine.stopTimers();
});

test('Lifelines, Shop, Progression levels & Session Save/Restore', async () => {
  store.resetProfile(true);
  store.update((s) => { s.coins = 500; });

  const engine = new GameEngine(store);
  await engine.startMatch({ mode: 'classic', category: 'logic', lang: 'fr' });

  const res50 = engine.useLifeline('fifty');
  assert.equal(res50.ok, true);
  assert.equal(engine.getActiveMatch().eliminatedOptions.length, 2);

  // Repeat 50/50 on same question must fail
  const res50Dup = engine.useLifeline('fifty');
  assert.equal(res50Dup.ok, false);
  assert.equal(res50Dup.reason, 'already_used_on_question');

  // Pause, save, and restore in a fresh GameEngine instance
  engine.pauseAndSaveOnLeave();
  const saved = store.loadActiveSession();
  assert.ok(saved && saved.matchId);

  const engine2 = new GameEngine(store);
  assert.equal(engine2.resumeSavedSession(saved), true);
  assert.equal(engine2.getActiveMatch().matchId, saved.matchId);
  engine2.stopTimers();

  // Shop purchase & equip
  const buy = purchaseOrEquipShopItem(store, 'theme_kasbah');
  assert.equal(buy.ok, true);
  assert.equal(store.getState().profile.theme, 'theme_kasbah');

  // Level calculation check
  assert.equal(computePlayerLevel(0).level, 1);
  assert.equal(computePlayerLevel(300).level, 2);
  assert.equal(computePlayerLevel(10500).level, 8);
});

test('Dynamic Question Packs: syncRemotePacks merges & deduplicates, validateGeneratedPack enforces parity', async () => {
  const { validateGeneratedPack } = await import('../scripts/generate-weekly-pack.mjs');

  const samplePack = {
    fr: [{
      id: 'PK20261215_01', category: 'morocco', subcategory: 'regions', difficulty: 'easy',
      question: 'Quelle ville marocaine est surnommée la perle bleue ?',
      options: ['Chefchaouen', 'Oujda', 'Safi', 'Kénitra'], correctAnswer: 0,
      hint: 'Située dans les montagnes du Rif.', explanation: 'Chefchaouen est célèbre pour ses ruelles peintes en bleu.',
      source: 'ONMT', language: 'fr', countryTag: 'MA'
    }],
    en: [{
      id: 'PK20261215_01', category: 'morocco', subcategory: 'regions', difficulty: 'easy',
      question: 'Which Moroccan city is nicknamed the Blue Pearl?',
      options: ['Chefchaouen', 'Oujda', 'Safi', 'Kenitra'], correctAnswer: 0,
      hint: 'Located in the Rif Mountains.', explanation: 'Chefchaouen is famous for its blue-washed streets.',
      source: 'ONMT', language: 'en', countryTag: 'MA'
    }],
    ar: [{
      id: 'PK20261215_01', category: 'morocco', subcategory: 'regions', difficulty: 'easy',
      question: 'ما هي المدينة المغربية الملقبة بالجوهرة الزرقاء؟',
      options: ['شفشاون', 'وجدة', 'آسفي', 'القنيطرة'], correctAnswer: 0,
      hint: 'تقع في جبال الريف.', explanation: 'تشتهر شفشاون بأزقتها المطلية باللون الأزرق.',
      source: 'ONMT', language: 'ar', countryTag: 'MA'
    }]
  };

  const { accepted, rejected } = validateGeneratedPack(samplePack, {
    existingIds: new Set(),
    existingStems: { fr: new Set(), en: new Set(), ar: new Set() }
  });
  assert.equal(accepted.fr.length, 1);
  assert.equal(rejected.length, 0);

  const mockFetcher = async (url) => {
    if (url.endsWith('manifest.json')) {
      return { version: 1, packs: [{ id: 'pack-test-1', file: 'pack-test-1.json' }] };
    }
    if (url.endsWith('pack-test-1.json')) return samplePack;
    throw new Error('404');
  };

  const syncRes = await questionEngine.syncRemotePacks(mockFetcher);
  assert.equal(syncRes.ok, true);
  assert.equal(syncRes.totalAdded, 3);

  const moroccoFr = await questionEngine.loadCategory('fr', 'morocco');
  assert.equal(moroccoFr.length, 101);
  assert.ok(moroccoFr.some((q) => q.id === 'PK20261215_01'));

  // Re-syncing the same pack must add 0 duplicates
  const syncAgain = await questionEngine.syncRemotePacks(mockFetcher);
  assert.equal(syncAgain.totalAdded, 0);
});
