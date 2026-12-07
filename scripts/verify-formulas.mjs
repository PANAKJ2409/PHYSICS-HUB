/**
 * Round-trip verification for every interactive formula solver.
 * Run with: npm run verify
 * (Uses Node 22+'s native TypeScript type stripping.)
 */
import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { FORMULAS, formatNumber } from '../src/data/formulas.ts';
import { TOPICS } from '../src/data/topics.ts';
import { CONSTANTS } from '../src/data/constants.ts';
import { QUIZ_QUESTIONS } from '../src/data/quiz.ts';

let checks = 0;
const failures = [];

function checkTex(label, tex) {
  if (!tex) return;
  checks++;
  try {
    katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
  } catch (err) {
    failures.push(`KaTeX error in ${label} (${tex}): ${err.message}`);
  }
}

for (const f of FORMULAS) {
  const base = {};
  for (const v of f.variables) base[v.key] = v.defaultValue;

  for (const targetVar of f.variables) {
    const inputs = { ...base };
    const val = f.solve(targetVar.key, inputs);
    checks++;
    if (!Number.isFinite(val)) {
      failures.push(`${f.id}: forward solve for ${targetVar.key} returned ${val}`);
      continue;
    }
    inputs[targetVar.key] = val;

    const others = f.variables.filter((v) => v.key !== targetVar.key);
    for (const other of others) {
      const perturbed = { ...inputs };
      const orig = perturbed[other.key];
      // Perturb downward to stay inside bounded domains (|cos θ| ≤ 1, stopping distance, etc.)
      let candidate = orig === 0 ? 1.5 : orig * 0.9;
      if (other.key === 'theta' || other.key === 'theta1' || other.key === 'theta2') candidate = 25;
      if (other.key === 'beta') candidate = Math.max(0.1, orig * 0.85);
      if (other.key === 'q1' || other.key === 'q2') candidate = Math.abs(candidate);

      perturbed[other.key] = candidate;
      let newTarget = f.solve(targetVar.key, perturbed);
      if (!Number.isFinite(newTarget)) {
        // Boundary hit (e.g. stopping distance or |cos θ| ≤ 1): perturb upward instead
        candidate = orig === 0 ? 1.5 : orig * 1.1;
        perturbed[other.key] = candidate;
        newTarget = f.solve(targetVar.key, perturbed);
      }
      perturbed[targetVar.key] = newTarget;
      const back = f.solve(other.key, perturbed);

      const relErr =
        Math.abs(Math.abs(back) - Math.abs(candidate)) / Math.max(1e-12, Math.abs(candidate));
      checks++;
      if (!Number.isFinite(back) || relErr > 1e-6) {
        failures.push(
          `${f.id}: target=${targetVar.key}, solveBack=${other.key}, expected=${candidate}, got=${back}`,
        );
      }
    }
  }
}

// Sanity-check scientific notation formatting
const formattedChecks = [
  [0, '0'],
  [9.80665, '9.80665'],
  [299792458, '2.9979 × 10⁸'],
  [6.62607015e-34, '6.6261 × 10⁻³⁴'],
  [NaN, 'No real solution'],
];
for (const [input, expected] of formattedChecks) {
  checks++;
  const got = formatNumber(input);
  if (got !== expected) {
    failures.push(`formatNumber(${input}) expected "${expected}", got "${got}"`);
  }
}

// Validate all KaTeX strings across data files
for (const f of FORMULAS) {
  checkTex(`formula ${f.id}`, f.equation);
  for (const v of f.variables) checkTex(`formula ${f.id} var ${v.key}`, v.symbol);
  for (const c of f.constantsNote ?? []) checkTex(`formula ${f.id} constant`, c.tex);
}
for (const t of TOPICS) {
  checkTex(`topic ${t.id} preview`, t.previewEquation);
  for (const eq of t.equations) checkTex(`topic ${t.id} eq ${eq.name}`, eq.tex);
}
for (const c of CONSTANTS) {
  checkTex(`constant ${c.id} symbol`, c.symbol);
  checkTex(`constant ${c.id} value`, c.displayValue);
}
for (const q of QUIZ_QUESTIONS) {
  checkTex(`quiz ${q.id}`, q.formula);
}

// Guard against raw backslashes inside JSX string attributes (JSX does not unescape \\)
function walkTsx(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsx(full);
    else if (entry.name.endsWith('.tsx')) {
      checks++;
      const src = fs.readFileSync(full, 'utf8');
      const badAttr = /(?:math|labelTex|equation)="[^"]*\\/.test(src);
      if (badAttr) {
        failures.push(
          `${full}: TeX prop with backslash passed as a JSX string literal — use {'\\\\...'} expression braces instead`,
        );
      }
      for (const m of src.matchAll(/(?:math|labelTex)=\{'((?:[^'\\]|\\.)*)'\}/g)) {
        checkTex(`${full} inline prop`, JSON.parse(`"${m[1]}"`));
      }
    }
  }
}
walkTsx(new URL('../src', import.meta.url).pathname);

if (failures.length > 0) {
  console.error(`✗ ${failures.length}/${checks} checks failed:`);
  for (const msg of failures) console.error('  -', msg);
  process.exit(1);
}

console.log(`✓ All ${checks} checks passed across ${FORMULAS.length} formula solvers.`);
