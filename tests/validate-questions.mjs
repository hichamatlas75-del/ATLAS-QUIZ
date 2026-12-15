/**
 * ATLAS QUIZ — Question Bank Integrity Validator
 * Checks all 30 JSON files (10 categories x 3 languages):
 * - Valid JSON arrays of 100 items each (total 1,000 unique questions x 3 langs = 3,000 records)
 * - Exact 40 easy / 35 medium / 25 hard split per category
 * - Required fields, 4 distinct non-empty options, valid correctAnswer (0..3)
 * - Identical IDs and identical correctAnswer index across FR/EN/AR
 * - Zero duplicate question stems within a language
 * - Geography >= 24 unique flagCode values matching flags-svg.js
 * - Morocco covers all 13 subcategories
 */
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, SUPPORTED_LANGUAGES } from '../js/data/game-rules.js';
import { validateQuestionRecord } from '../js/engine/question-engine.js';
import { renderFlagSvg } from '../js/data/flags-svg.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const errors = [];
const summary = [];
const globalIds = new Set();

for (const cat of CATEGORIES) {
  const byLang = {};
  for (const lang of SUPPORTED_LANGUAGES) {
    const filePath = path.join(root, 'data', 'questions', lang, `${cat.id}.json`);
    if (!fs.existsSync(filePath)) {
      errors.push(`Missing file: ${path.relative(root, filePath)}`);
      continue;
    }
    let arr;
    try {
      arr = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in ${path.relative(root, filePath)}: ${err.message}`);
      continue;
    }
    if (!Array.isArray(arr)) {
      errors.push(`Not an array: ${path.relative(root, filePath)}`);
      continue;
    }
    if (arr.length !== 100) {
      errors.push(`${lang}/${cat.id}.json has ${arr.length} questions (expected 100)`);
    }

    const diffCounts = { easy: 0, medium: 0, hard: 0 };
    const seenIds = new Set();
    const seenStems = new Set();

    for (const q of arr) {
      if (!validateQuestionRecord(q)) {
        errors.push(`Invalid record in ${lang}/${cat.id}.json: id=${q?.id}`);
        continue;
      }
      if (q.category !== cat.id) {
        errors.push(`Category mismatch in ${lang}/${cat.id}.json: ${q.id} has '${q.category}'`);
      }
      if (q.language !== lang) {
        errors.push(`Language mismatch in ${lang}/${cat.id}.json: ${q.id} has '${q.language}'`);
      }
      if (seenIds.has(q.id)) {
        errors.push(`Duplicate ID in ${lang}/${cat.id}.json: ${q.id}`);
      }
      seenIds.add(q.id);
      if (lang === 'fr') {
        if (globalIds.has(q.id)) errors.push(`Global duplicate ID across categories: ${q.id}`);
        globalIds.add(q.id);
      }

      const normStem = q.question.trim().toLowerCase();
      if (seenStems.has(normStem)) {
        errors.push(`Duplicate question stem in ${lang}/${cat.id}.json: ${q.id}`);
      }
      seenStems.add(normStem);

      const distinctOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (distinctOpts.size !== 4) {
        errors.push(`Non-distinct options in ${lang}/${cat.id}.json: ${q.id}`);
      }

      diffCounts[q.difficulty] = (diffCounts[q.difficulty] || 0) + 1;
    }

    if (diffCounts.easy !== 40 || diffCounts.medium !== 35 || diffCounts.hard !== 25) {
      errors.push(
        `Difficulty split in ${lang}/${cat.id}.json is ${diffCounts.easy}/${diffCounts.medium}/${diffCounts.hard} (expected 40/35/25)`
      );
    }

    byLang[lang] = arr;
  }

  // Cross-language alignment check
  if (byLang.fr && byLang.en && byLang.ar) {
    const enMap = new Map(byLang.en.map((q) => [q.id, q]));
    const arMap = new Map(byLang.ar.map((q) => [q.id, q]));
    for (const qFr of byLang.fr) {
      const qEn = enMap.get(qFr.id);
      const qAr = arMap.get(qFr.id);
      if (!qEn) errors.push(`ID ${qFr.id} missing in en/${cat.id}.json`);
      if (!qAr) errors.push(`ID ${qFr.id} missing in ar/${cat.id}.json`);
      if (qEn && qEn.correctAnswer !== qFr.correctAnswer) {
        errors.push(`correctAnswer mismatch FR vs EN for ${qFr.id}: ${qFr.correctAnswer} vs ${qEn.correctAnswer}`);
      }
      if (qAr && qAr.correctAnswer !== qFr.correctAnswer) {
        errors.push(`correctAnswer mismatch FR vs AR for ${qFr.id}: ${qFr.correctAnswer} vs ${qAr.correctAnswer}`);
      }
    }

    // Category-specific checks
    if (cat.id === 'geography') {
      const flagQs = byLang.fr.filter((q) => q.flagCode);
      const uniqueFlags = new Set(flagQs.map((q) => q.flagCode));
      if (uniqueFlags.size < 24) {
        errors.push(`Geography has only ${uniqueFlags.size} unique flagCode questions (expected >= 24)`);
      }
      for (const fc of uniqueFlags) {
        const svg = renderFlagSvg(fc);
        if (!svg || !svg.includes('<svg') || svg.includes('flag-fallback')) {
          errors.push(`Unsupported flagCode in geography: ${fc}`);
        }
      }
    }

    if (cat.id === 'morocco') {
      const presentSubs = new Set(byLang.fr.map((q) => q.subcategory));
      for (const reqSub of cat.subcategories) {
        if (!presentSubs.has(reqSub)) {
          errors.push(`Morocco missing subcategory: ${reqSub}`);
        }
      }
    }

    summary.push(`${cat.id}: FR=${byLang.fr.length}, EN=${byLang.en.length}, AR=${byLang.ar.length}`);
  }
}

if (errors.length) {
  console.error(`Question validation FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 50)) console.error(' -', e);
  if (errors.length > 50) console.error(` ... and ${errors.length - 50} more.`);
  process.exit(1);
}

console.log('Question validation PASS:');
for (const line of summary) console.log('  ', line);
console.log(`Total unique question IDs: ${globalIds.size} (${globalIds.size * 3} localized records across FR/EN/AR).`);
