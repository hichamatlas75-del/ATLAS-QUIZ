/**
 * ATLAS QUIZ — i18n Key Parity & Usage Coverage Checker
 * Verifies FR, EN, AR dictionaries have identical key sets and checks static t('...') references.
 */
import fs from 'node:fs';
import path from 'node:path';
import { FR } from '../js/i18n/fr.js';
import { EN } from '../js/i18n/en.js';
import { AR } from '../js/i18n/ar.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const frKeys = new Set(Object.keys(FR));
const enKeys = new Set(Object.keys(EN));
const arKeys = new Set(Object.keys(AR));

const errors = [];

for (const k of frKeys) {
  if (!enKeys.has(k)) errors.push(`Missing in EN: ${k}`);
  if (!arKeys.has(k)) errors.push(`Missing in AR: ${k}`);
}
for (const k of enKeys) {
  if (!frKeys.has(k)) errors.push(`Extra in EN (missing in FR): ${k}`);
}
for (const k of arKeys) {
  if (!frKeys.has(k)) errors.push(`Extra in AR (missing in FR): ${k}`);
}

// Scan JS files for static t('key') references
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

const jsFiles = walk(path.join(root, 'js')).filter((f) => !f.includes(`${path.sep}i18n${path.sep}`));
const staticRe = /\bt\(\s*'([^']+)'/g;

for (const file of jsFiles) {
  const src = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = staticRe.exec(src)) !== null) {
    const key = m[1];
    if (!frKeys.has(key)) {
      errors.push(`Missing key referenced in ${path.relative(root, file)}: '${key}'`);
    }
  }
}

if (errors.length) {
  console.error(`i18n check FAILED (${errors.length} issues):`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log(`i18n check PASS: FR=${frKeys.size}, EN=${enKeys.size}, AR=${arKeys.size} keys (100% parity, 0 missing static refs).`);
