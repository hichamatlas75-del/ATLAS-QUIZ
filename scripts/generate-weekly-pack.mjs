#!/usr/bin/env node
/**
 * ATLAS QUIZ — Automated Weekly Trilingual Question Pack Generator
 * Runs inside GitHub Actions (Node 22, zero external dependencies).
 *
 * Uses GEMINI_API_KEY (stored securely in GitHub Secrets, never exposed to browser)
 * to generate a fresh trilingual (FR/EN/AR) verified question pack, validates every
 * record strictly against existing banks & packs (schema, 4 distinct options,
 * FR/EN/AR parity, zero duplicate IDs or stems), writes:
 *   data/questions/packs/pack-YYYY-MM-DD.json
 * and updates:
 *   data/questions/packs/manifest.json
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/generate-weekly-pack.mjs [--count 10] [--category mixed]
 */
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, SUPPORTED_LANGUAGES } from '../js/data/game-rules.js';
import { validateQuestionRecord } from '../js/engine/question-engine.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PACKS_DIR = path.join(ROOT, 'data', 'questions', 'packs');
const MANIFEST_PATH = path.join(PACKS_DIR, 'manifest.json');

function parseArgs(argv) {
  const args = { count: 10, category: 'mixed', model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--count' && argv[i + 1]) args.count = Math.max(1, Math.min(30, Number(argv[++i]) || 10));
    else if (argv[i] === '--category' && argv[i + 1]) args.category = String(argv[++i]);
    else if (argv[i] === '--model' && argv[i + 1]) args.model = String(argv[++i]);
  }
  return args;
}

function loadExistingInventory() {
  const existingIds = new Set();
  const existingStems = { fr: new Set(), en: new Set(), ar: new Set() };

  // Base 30 files
  for (const lang of SUPPORTED_LANGUAGES) {
    for (const cat of CATEGORIES) {
      const fp = path.join(ROOT, 'data', 'questions', lang, `${cat.id}.json`);
      if (!fs.existsSync(fp)) continue;
      const arr = JSON.parse(fs.readFileSync(fp, 'utf8'));
      for (const q of arr) {
        if (q?.id) existingIds.add(q.id);
        if (q?.question) existingStems[lang].add(q.question.trim().toLowerCase());
      }
    }
  }

  // Existing packs
  if (fs.existsSync(MANIFEST_PATH)) {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    for (const entry of manifest.packs || []) {
      const fp = path.join(PACKS_DIR, entry.file);
      if (!fs.existsSync(fp)) continue;
      const pack = JSON.parse(fs.readFileSync(fp, 'utf8'));
      for (const lang of SUPPORTED_LANGUAGES) {
        for (const q of pack[lang] || []) {
          if (q?.id) existingIds.add(q.id);
          if (q?.question) existingStems[lang].add(q.question.trim().toLowerCase());
        }
      }
    }
  }

  return { existingIds, existingStems };
}

function buildPrompt({ count, category, dateTag, sampleRecentFr }) {
  const validCatIds = CATEGORIES.map((c) => `${c.id} (subcategories: ${c.subcategories.join(', ')})`).join('\n- ');
  const targetDesc =
    category === 'mixed'
      ? `Distribute the ${count} questions across diverse categories (including at least 1 Morocco question).`
      : `All ${count} questions MUST belong to category "${category}".`;

  return `You are a senior trivia editor for ATLAS QUIZ — World Knowledge Challenge.
Generate exactly ${count} NEW, 100% factually verified, unambiguous trivia questions in THREE languages (French "fr", English "en", Arabic "ar").

${targetDesc}

Allowed categories and subcategories:
- ${validCatIds}

STRICT RULES:
1. Return ONLY a valid JSON object with keys "fr", "en", "ar", each containing an array of exactly ${count} objects.
2. IDs must be "${dateTag}_01" through "${dateTag}_${String(count).padStart(2, '0')}".
3. For each index i (0..${count - 1}), fr[i], en[i], and ar[i] MUST share the EXACT SAME "id", "category", "subcategory", "difficulty" ("easy" | "medium" | "hard"), and "correctAnswer" (integer 0..3).
4. Balance "correctAnswer" across 0, 1, 2, 3 and mix difficulties (~40% easy, ~35% medium, ~25% hard).
5. Every question object MUST have:
   - "id", "category", "subcategory", "difficulty", "question", "options" (array of 4 distinct realistic strings), "correctAnswer" (0..3), "hint" (short clue without revealing the answer), "explanation" (clear educational explanation), "source" (verified reference), "language" ("fr" | "en" | "ar").
   - For Morocco questions, include "countryTag": "MA".
6. Never invent facts. For sports records or evolving stats, include an explicit reference year (e.g., "As of 2024" / "Jusqu'en 2024").
7. Write natural, idiomatic French, English, and Modern Standard Arabic (no awkward literal translations).
8. Avoid duplicating any of these existing question topics:
${sampleRecentFr.slice(0, 25).map((s) => `- ${s}`).join('\n')}`;
}

export function validateGeneratedPack(pack, { existingIds, existingStems }) {
  const validCategories = new Set(CATEGORIES.map((c) => c.id));
  const accepted = { fr: [], en: [], ar: [] };
  const rejected = [];

  if (!pack || !Array.isArray(pack.fr) || !Array.isArray(pack.en) || !Array.isArray(pack.ar)) {
    throw new Error('Generated payload must contain fr, en, ar arrays');
  }

  const enById = new Map(pack.en.map((q) => [q?.id, q]));
  const arById = new Map(pack.ar.map((q) => [q?.id, q]));

  for (const qFr of pack.fr) {
    const id = qFr?.id;
    const qEn = enById.get(id);
    const qAr = arById.get(id);

    const checkOne = (q, lang) => {
      if (!validateQuestionRecord(q)) return `invalid_schema_${lang}`;
      if (!validCategories.has(q.category)) return `invalid_category_${lang}`;
      const distinct = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (distinct.size !== 4) return `duplicate_options_${lang}`;
      if (existingStems[lang].has(q.question.trim().toLowerCase())) return `duplicate_stem_${lang}`;
      return null;
    };

    if (!id || existingIds.has(id)) {
      rejected.push({ id, reason: 'duplicate_or_missing_id' });
      continue;
    }
    if (!qEn || !qAr) {
      rejected.push({ id, reason: 'missing_translation' });
      continue;
    }

    const errFr = checkOne(qFr, 'fr');
    const errEn = checkOne(qEn, 'en');
    const errAr = checkOne(qAr, 'ar');
    if (errFr || errEn || errAr) {
      rejected.push({ id, reason: errFr || errEn || errAr });
      continue;
    }

    if (
      qFr.correctAnswer !== qEn.correctAnswer ||
      qFr.correctAnswer !== qAr.correctAnswer ||
      qFr.category !== qEn.category ||
      qFr.category !== qAr.category ||
      qFr.difficulty !== qEn.difficulty ||
      qFr.difficulty !== qAr.difficulty
    ) {
      rejected.push({ id, reason: 'cross_language_mismatch' });
      continue;
    }

    existingIds.add(id);
    existingStems.fr.add(qFr.question.trim().toLowerCase());
    existingStems.en.add(qEn.question.trim().toLowerCase());
    existingStems.ar.add(qAr.question.trim().toLowerCase());

    accepted.fr.push({ ...qFr, language: 'fr' });
    accepted.en.push({ ...qEn, language: 'en' });
    accepted.ar.push({ ...qAr, language: 'ar' });
  }

  return { accepted, rejected };
}

async function callGeminiApi(apiKey, model, prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 400)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Gemini API returned empty content');
  return JSON.parse(rawText);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY environment variable. Add it in GitHub Repository Secrets.');
    process.exit(1);
  }

  const today = new Date().toISOString().slice(0, 10);
  const dateTag = `PK${today.replace(/-/g, '')}`;
  const inventory = loadExistingInventory();
  const sampleRecentFr = Array.from(inventory.existingStems.fr).slice(-25);

  console.log(`Generating ${args.count} trilingual questions (category=${args.category}, model=${args.model})...`);
  const prompt = buildPrompt({ count: args.count, category: args.category, dateTag, sampleRecentFr });
  const rawPack = await callGeminiApi(apiKey, args.model, prompt);

  const { accepted, rejected } = validateGeneratedPack(rawPack, inventory);
  console.log(`Validated pack: accepted=${accepted.fr.length}, rejected=${rejected.length}`);
  if (rejected.length) console.log('Rejected details:', rejected);

  if (accepted.fr.length === 0) {
    console.error('No valid questions passed validation. Aborting without modifying files.');
    process.exit(1);
  }

  fs.mkdirSync(PACKS_DIR, { recursive: true });
  const packId = `pack-${today}`;
  let packFile = `${packId}.json`;
  let suffix = 1;
  while (fs.existsSync(path.join(PACKS_DIR, packFile))) {
    packFile = `${packId}-${++suffix}.json`;
  }
  const finalPackId = packFile.replace(/\.json$/, '');

  fs.writeFileSync(path.join(PACKS_DIR, packFile), JSON.stringify(accepted, null, 2) + '\n', 'utf8');

  const manifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : { version: 1, updatedAt: today, packs: [] };

  manifest.updatedAt = today;
  manifest.packs.push({
    id: finalPackId,
    file: packFile,
    createdAt: today,
    count: accepted.fr.length,
    category: args.category
  });

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Successfully wrote data/questions/packs/${packFile} (${accepted.fr.length} x 3 langs) and updated manifest.json.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
