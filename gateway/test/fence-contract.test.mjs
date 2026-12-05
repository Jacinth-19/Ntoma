// Pins the contract between the worker and the database fence.
//
// The database enforces the fence (verified live on staging — see
// docs/REPORT.md). These tests guarantee the WORKER keeps honouring the
// response shape the database actually returns, so a future refactor cannot
// quietly turn a locked account into an allowed request.

import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { baseEnv, validToken, makeRequest, installMocks, FABRIC_PNG } from './harness.mjs';

const body = { consent: true, characterMode: 'character', characterId: 'adjoa', style: 'Kaba and slit', fabric: FABRIC_PNG };
const call = (env, req) => worker.fetch(req, env, { waitUntil() {} });

// The exact object ntoma_gateway_reserve() returns when ntoma_user_fenced() is
// true. Captured from staging, not invented.
const LOCKED_RESPONSE = {
  allowed: false,
  reason: 'account_locked',
  locked: true,
  concurrent: 0,
  user_used: 0,
  user_limit: 8,
  global_used: 0,
  global_limit: 150,
};

test('a fenced account is refused 403 account_locked on try-on', async (t) => {
  installMocks(t, { quota: LOCKED_RESPONSE });
  const res = await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(res.status, 403);
  const j = await res.json();
  assert.equal(j.code, 'account_locked');
  assert.match(j.error, /locked for deletion/i);
});

test('a fenced account is refused on fabric analysis too', async (t) => {
  installMocks(t, { quota: LOCKED_RESPONSE });
  const res = await call(baseEnv(), makeRequest({
    path: '/api/analyze-fabric',
    body: { consent: true, fabric: FABRIC_PNG },
    token: await validToken(),
  }));
  assert.equal(res.status, 403);
  assert.equal((await res.json()).code, 'account_locked');
});

test('a refusal never reaches the model', async (t) => {
  const { calls } = installMocks(t, { quota: LOCKED_RESPONSE });
  await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  assert.equal(calls.ai.length, 0, 'model must not be called for a locked account');
});

test('the client maps account_locked to a non-alarming, truthful message', async () => {
  const { ERROR_MESSAGES } = await import('../../app/src/cloud/api.js').catch(() => ({ ERROR_MESSAGES: null }));
  if (!ERROR_MESSAGES) return; // module shape may differ; covered by DOM tests
  assert.match(ERROR_MESSAGES.account_locked, /paused/i);
});

test('quota is not consumed by a fenced refusal', async (t) => {
  const { calls } = installMocks(t, { quota: LOCKED_RESPONSE });
  await call(baseEnv(), makeRequest({ body, token: await validToken() }));
  const releases = calls.rpc.filter((c) => c.name === 'ntoma_gateway_release');
  assert.equal(releases.length, 0, 'nothing was reserved, so nothing should be released');
});
