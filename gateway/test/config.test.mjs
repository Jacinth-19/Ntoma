// The gateway fails closed on missing configuration, which is correct — but it
// means a missing var turns every request into a 500 and nothing else notices
// until someone tries a preview. These tests read the real wrangler.toml and
// assert the shipped config actually satisfies the loader.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { readConfig } from '../src/config.js';

const root = path.resolve(import.meta.dirname, '../..');

/** Minimal TOML reader for the top-level [vars] table. */
function topLevelVars() {
  const toml = readFileSync(path.join(root, 'wrangler.toml'), 'utf8');
  const vars = {};
  let inVars = false;
  for (const line of toml.split('\n')) {
    if (/^\[/.test(line.trim())) {
      inVars = line.trim() === '[vars]';
      continue;
    }
    if (!inVars) continue;
    const kv = line.match(/^([A-Z_0-9]+)\s*=\s*"(.*)"\s*$/);
    if (kv) vars[kv[1]] = kv[2];
  }
  return vars;
}

const withBinding = (vars) => ({ ...vars, AI: { run: async () => ({}) } });

test('the committed wrangler.toml satisfies the config loader', () => {
  const cfg = readConfig(withBinding(topLevelVars()));
  assert.match(cfg.supabaseUrl, /^https:\/\//);
  assert.ok(cfg.dailyUserLimit > 0);
});

test('a missing publishable key fails closed rather than defaulting', () => {
  const vars = { ...topLevelVars() };
  delete vars.SUPABASE_PUBLISHABLE_KEY;
  assert.throws(() => readConfig(withBinding(vars)), /SUPABASE_PUBLISHABLE_KEY/);
});

test('the publishable key is declared, so requests are not all 500s', () => {
  // config.js requires this on every request. It was absent from wrangler.toml,
  // which would have made the whole gateway throw before reaching a handler.
  assert.ok(topLevelVars().SUPABASE_PUBLISHABLE_KEY, 'SUPABASE_PUBLISHABLE_KEY must be in [vars]');
});

test('the AI binding is declared in wrangler.toml', () => {
  // providers.js throws 503 model_unavailable without env.AI. The binding is
  // what actually wires Workers AI in; a missing block silently disables both
  // the image and vision routes.
  const toml = readFileSync(path.join(root, 'wrangler.toml'), 'utf8');
  assert.match(toml, /^\[ai\]$/m, '[ai] table must exist');
  assert.match(toml, /^binding\s*=\s*"AI"$/m, 'binding must be AI');
});

test('no secret is committed as a vars value', () => {
  // A service-role key or provider token in wrangler.toml would be a leak, and
  // wrangler.toml is committed. The publishable key is public and RLS-bound.
  const vars = topLevelVars();
  for (const [name, value] of Object.entries(vars)) {
    assert.ok(!/service_role/i.test(name), `${name} must not be a service-role value`);
    assert.ok(!/^sb_secret_/.test(value), `${name} looks like a secret key`);
    assert.ok(!/^sk-/.test(value), `${name} looks like a provider token`);
  }
});
