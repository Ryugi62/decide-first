import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const imports = (layer) => readdirSync(join(src, layer)).filter((f) => f.endsWith('.js')).flatMap((f) => {
  const body = readFileSync(join(src, layer, f), 'utf8');
  return [...body.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => ({ f, spec: m[1] }));
});

test('domain imports only domain (no node:, no other layer)', () => {
  for (const { f, spec } of imports('domain')) {
    assert.ok(spec.startsWith('./'), `${f} imports ${spec}`);
  }
});

test('application imports only domain or itself', () => {
  for (const { f, spec } of imports('application')) {
    assert.ok(spec.startsWith('./') || spec.startsWith('../domain/'), `${f} imports ${spec}`);
  }
});

test('domain has no clock or I/O globals', () => {
  for (const f of readdirSync(join(src, 'domain'))) {
    const body = readFileSync(join(src, 'domain', f), 'utf8');
    assert.doesNotMatch(body, /Date\.now|new Date\(\)|fetch\(|localStorage|process\./, f);
  }
});
