// Submission documents: required sections exist, numbers match the code, no internal traces, no secrets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const DOCS = ['README.md', 'docs/ARCHITECTURE.md', 'docs/AI-DISCLOSURE.md', 'docs/HUMAN-JUDGMENT.md',
  'docs/RESPONSIBLE-AI.md', 'docs/TIME-SAVED-REPORT.md'];

function unitTestCount() {
  const dir = new URL('./', import.meta.url);
  return readdirSync(dir).filter((f) => f.endsWith('.test.js'))
    .reduce((n, f) => n + (readFileSync(new URL(f, dir), 'utf8').match(/^\s*test\(/gm) || []).length, 0);
}
function browserCheckCount() {
  return (read('tests/e2e/web_flow.py').match(/(?<!def )\bcheck\(/g) || []).length;
}

test('DOC1: the six submission documents exist', () => {
  for (const p of DOCS) assert.ok(existsSync(new URL(`../${p}`, import.meta.url)), `${p} missing`);
});

test('DOC2: each document has its required sections', () => {
  const need = {
    'docs/ARCHITECTURE.md': ['```mermaid', 'Human checkpoint 1', 'Human checkpoint 2', 'fallback'],
    'docs/AI-DISCLOSURE.md': ['| Model', 'tokens', 'Claude Code', 'gemini-3.5-flash-lite'],
    'docs/HUMAN-JUDGMENT.md': ['COMMITMENT_REQUIRED', 'UNREVIEWED_CHALLENGES', 'cannot be skipped'],
    'docs/RESPONSIBLE-AI.md': ['## Limits'],
    'docs/TIME-SAVED-REPORT.md': ['## Definition', '## Before', '## After', 'not yet measured'],
    'README.md': ['## Try it now', '## How it differs', '## Business model', 'keeping human creativity and critical thinking at the heart of innovation'],
  };
  for (const [p, words] of Object.entries(need)) {
    const t = read(p);
    for (const w of words) assert.ok(t.includes(w), `${p} lacks "${w}"`);
  }
});

test('DOC3: Responsible AI lists at least 5 limits', () => {
  const t = read('docs/RESPONSIBLE-AI.md');
  const limits = t.split('## Limits')[1].split('\n## ')[0].match(/^\d+\. /gm) || [];
  assert.ok(limits.length >= 5, `only ${limits.length} limits`);
});

test('DOC4: comparison table names at least 6 existing tools with links', () => {
  const t = read('README.md').split('## How it differs')[1].split('\n## ')[0];
  const rows = t.split('\n').filter((l) => l.startsWith('| ') && /\]\(https?:\/\//.test(l));
  assert.ok(rows.length >= 6, `only ${rows.length} linked rows`);
});

test('DOC5: test counts written in README equal the counts in the code', () => {
  const t = read('README.md');
  const unit = unitTestCount();
  const browser = browserCheckCount();
  const claimedUnit = [...t.matchAll(/(\d+) unit tests/g)].map((m) => Number(m[1]));
  const claimedBrowser = [...t.matchAll(/(\d+) browser checks/g)].map((m) => Number(m[1]));
  assert.ok(claimedUnit.length >= 1 && claimedBrowser.length >= 1, 'README must state both counts');
  for (const n of claimedUnit) assert.equal(n, unit, `README says ${n} unit tests, code has ${unit}`);
  for (const n of claimedBrowser) assert.equal(n, browser, `README says ${n} browser checks, code has ${browser}`);
  assert.ok(!/\d+ tests:/.test(t), 'use "N unit tests", not "N tests:" (one wording only)');
});

test('DOC6: metric definition sentence is identical in README and Time-Saved Report', () => {
  const def = /\*\*Time saved per decision\*\* = [^\n]+/;
  const a = read('README.md').match(def);
  const b = read('docs/TIME-SAVED-REPORT.md').match(def);
  assert.ok(a && b, 'definition sentence missing');
  assert.equal(a[0], b[0]);
});

test('DOC7: no internal traces or secrets in submission documents', () => {
  for (const p of DOCS) {
    const t = read(p);
    assert.ok(!/\[\[|projects\/|handoff\/|_system\//.test(t), `${p} has internal vault trace`);
    assert.ok(!/(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,})/.test(t), `${p} has a key`);
  }
});
