// Quota, lock and concurrency refusals. The database RPC is mocked here; the
// real SQL was separately exercised on staging (docs/REPORT.md).

import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { baseEnv, validToken, makeRequest, installMocks, FABRIC_PNG, TINY_PNG } from './harness.mjs';

const body = { consent: true, characterMode: 'character', characterId: 'adjoa', style: 'Kaba and slit', fabric: FABRIC_PNG };
const call = (env, req) => worker.fetch(req, env, { waitUntil() {} });

test('daily per-user limit produces 429 quota_user and a specific message', async (t) => {
  installMocks(t, { quota: { allowed: false, reason: 'user_limit', locked: false, concurrent: 0, user_used: 3, user_limit: 3, global_used: 10, global_limit: 50 } });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 429);
  const j = await res.json();
  assert.equal(j.code, 'quota_user');
  assert.ok(j.error.length > 0);
});

test('global daily cap produces 429 quota_global', async (t) => {
  installMocks(t, { quota: { allowed: false, reason: 'global_limit', locked: false, concurrent: 0, user_used: 0, user_limit: 3, global_used: 50, global_limit: 50 } });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 429);
  assert.equal((await res.json()).code, 'quota_global');
});

test('an account locked for deletion is refused with 403', async (t) => {
  installMocks(t, { quota: { allowed: false, reason: 'account_locked', locked: true, concurrent: 0, user_used: 0, user_limit: 3, global_used: 0, global_limit: 50 } });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 403);
  assert.equal((await res.json()).code, 'account_locked');
});

test('a second concurrent request from the same user is refused', async (t) => {
  installMocks(t, { quota: { allowed: false, reason: 'concurrent', locked: false, concurrent: 1, user_used: 0, user_limit: 3, global_used: 0, global_limit: 50 } });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 429);
  assert.equal((await res.json()).code, 'busy');
});

test('an admission backend failure fails closed with 503, never allows', async (t) => {
  installMocks(t);
  const original = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(typeof input === 'string' ? input : input.url);
    if (url.includes('/rpc/ntoma_gateway_reserve')) return new Response('boom', { status: 500 });
    return original(input, init);
  };
  t.after(() => { globalThis.fetch = original; });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 503);
  assert.equal((await res.json()).code, 'admission_unavailable');
});

test('release is always called exactly once per admitted request', async (t) => {
  const { calls } = installMocks(t);
  await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(calls.rpc.filter((c) => c.name === 'reserve').length, 1);
  assert.equal(calls.rpc.filter((c) => c.name === 'ntoma_gateway_release').length, 1);
});

test('input validation failures refund the reserved quota unit', async (t) => {
  const { calls } = installMocks(t);
  // Consent missing: refused before reserve => no refund chatter.
  let res = await call(baseEnv(), makeRequest({ body: { ...body, consent: false }, token: await validToken() }));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'consent_required');
  assert.equal(calls.rpc.filter((c) => c.name === 'reserve').length, 0);

  // Too-small image: reserved then refunded.
  res = await call(baseEnv(), makeRequest({ body: { ...body, fabric: TINY_PNG }, token: await validToken() }));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'image_rejected');
  assert.equal(calls.rpc.filter((c) => c.name === 'reserve').length, 1);
  assert.equal(calls.rpc.filter((c) => c.name === 'ntoma_gateway_refund').length, 1);
});

test('photo mode requires explicit versioned consent', async (t) => {
  installMocks(t);
  const photoBody = { ...body, characterMode: 'photo', photo: FABRIC_PNG, photoConsent: null };
  const res = await call(baseEnv(), makeRequest({ body: photoBody, token: await validToken() }));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'consent_required');

  const stale = await call(baseEnv(), makeRequest({ body: { ...photoBody, photoConsent: { version: 'old-v0' } }, token: await validToken() }));
  assert.equal(stale.status, 400);
});

test('photo mode without an image is rejected, not silently swapped to a character', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({
    body: { ...body, characterMode: 'photo', photoConsent: { version: 'ntoma-photo-consent-v1' } },
    token: await validToken(),
  }));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'invalid_request');
});

test('character mode without a character is rejected', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({ body: { ...body, characterId: null }, token: await validToken() }));
  assert.equal(res.status, 400);
});

test('an oversized body is refused with 413 before JSON parsing', async (t) => {
  installMocks(t);
  const env = baseEnv({ MAX_BODY_BYTES: '2048' });
  const big = JSON.stringify({ ...body, description: 'x'.repeat(5000) });
  const res = await call(env, makeRequest({ body: big, token: await validToken() }));
  assert.equal(res.status, 413);
  assert.equal((await res.json()).code, 'body_too_large');
});

test('malformed JSON is a 400, not a 500', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({ body: '{"consent": tr', token: await validToken() }));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'invalid_request');
});

test('too many images in one request is refused', async (t) => {
  installMocks(t);
  const env = baseEnv({ MAX_IMAGES: '2' });
  const res = await call(env, makeRequest({
    body: { ...body, fabric2: FABRIC_PNG, inspiration: FABRIC_PNG, garment: FABRIC_PNG },
    token: await validToken(),
  }));
  assert.equal(res.status, 400);
});

test('errors never leak stack traces or internals', async (t) => {
  installMocks(t, { quota: { allowed: false, reason: 'user_limit', locked: false, concurrent: 0, user_used: 3, user_limit: 3 } });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  const text = await res.text();
  assert.ok(!/at .*\.js:\d+/.test(text), 'no stack frames');
  assert.ok(!text.includes('ntoma_gateway_reserve'), 'no internal RPC names');
});
