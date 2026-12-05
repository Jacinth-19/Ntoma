// Authentication and origin tests. These run the real verifier and the real
// worker module against a mocked Supabase.

import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { mintTestToken } from '../src/jwt.js';
import {
  baseEnv, validToken, makeRequest, installMocks, FABRIC_PNG, TEST_SECRET, BASE_URL, ALLOWED_ORIGIN, USER_ID,
} from './harness.mjs';

const validBody = {
  consent: true,
  characterMode: 'character',
  characterId: 'adjoa',
  style: 'Kaba and slit',
  sleeve: 'Puff sleeves',
  neck: 'Square',
  length: 'Midi',
  fabric: FABRIC_PNG,
};

function call(env, request) {
  return worker.fetch(request, env, { waitUntil() {} });
}

test('rejects a browser request from an unknown origin before anything else', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: await validToken(), origin: 'https://evil.example' }));
  assert.equal(res.status, 403);
  assert.equal((await res.json()).code, 'cors');
  assert.equal(res.headers.get('access-control-allow-origin'), null);
});

test('allows preflight only for configured origins', async (t) => {
  installMocks(t);
  const ok = await call(baseEnv(), makeRequest({ method: 'OPTIONS', origin: ALLOWED_ORIGIN }));
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get('access-control-allow-origin'), ALLOWED_ORIGIN);
  const bad = await call(baseEnv(), makeRequest({ method: 'OPTIONS', origin: 'https://evil.example' }));
  assert.equal(bad.status, 403);
});

test('requires a bearer token', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({ body: validBody }));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'auth_required');
});

test('rejects an alg=none style token (signature required)', async (t) => {
  installMocks(t);
  const unsigned = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(
    JSON.stringify({ sub: USER_ID, aud: 'authenticated', role: 'authenticated', iss: `${BASE_URL}/auth/v1`, exp: Math.floor(Date.now() / 1000) + 600 })
  ).toString('base64url')}.`;
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: unsigned }));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'invalid_token');
});

test('rejects a token signed with the wrong secret', async (t) => {
  installMocks(t);
  const wrong = await mintTestToken('a-different-secret-value-000000000000', {
    sub: USER_ID, aud: 'authenticated', role: 'authenticated',
    iss: `${BASE_URL}/auth/v1`, exp: Math.floor(Date.now() / 1000) + 600,
  });
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: wrong }));
  assert.equal(res.status, 401);
});

test('rejects an expired token with a specific code', async (t) => {
  installMocks(t);
  const token = await validToken(USER_ID, { exp: Math.floor(Date.now() / 1000) - 120 });
  const res = await call(baseEnv(), makeRequest({ body: validBody, token }));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'session_expired');
});

test('rejects a token for a different audience or issuer', async (t) => {
  installMocks(t);
  const badAud = await validToken(USER_ID, { aud: 'anon' });
  let res = await call(baseEnv(), makeRequest({ body: validBody, token: badAud }));
  assert.equal(res.status, 401);
  const badIss = await validToken(USER_ID, { iss: 'https://other.example/auth/v1' });
  res = await call(baseEnv(), makeRequest({ body: validBody, token: badIss }));
  assert.equal(res.status, 401);
});

test('rejects an anon-role token even when correctly signed', async (t) => {
  installMocks(t);
  const token = await validToken(USER_ID, { role: 'anon' });
  const res = await call(baseEnv(), makeRequest({ body: validBody, token }));
  assert.equal(res.status, 401);
});

test('rejects when the database does not confirm the identity', async (t) => {
  installMocks(t, { user: null });
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: await validToken() }));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'session_expired');
});

test('rejects when the token subject does not match the confirmed user', async (t) => {
  installMocks(t, { user: { id: '99999999-9999-4999-8999-999999999999' } });
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: await validToken() }));
  assert.equal(res.status, 401);
});

test('fails closed when no verification material is configured', async (t) => {
  installMocks(t);
  const env = baseEnv({ SUPABASE_JWT_SECRET: undefined });
  const res = await call(env, makeRequest({ body: validBody, token: await validToken() }));
  assert.equal(res.status, 500);
  assert.equal((await res.json()).code, 'misconfigured');
});

test('fails closed when allowed origins are not configured', async (t) => {
  installMocks(t);
  const env = baseEnv({ ALLOWED_ORIGINS: '' });
  const res = await call(env, makeRequest({ body: validBody, token: await validToken() }));
  assert.equal(res.status, 500);
  assert.equal((await res.json()).code, 'misconfigured');
});

test('health endpoint does not require auth but reveals no secrets', async (t) => {
  installMocks(t);
  const res = await call(baseEnv(), makeRequest({ path: '/api/health', method: 'GET', origin: null }));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.ok(!JSON.stringify(body).includes(TEST_SECRET));
  assert.ok(!JSON.stringify(body).includes('sb_publishable_test'));
});

test('unknown routes 404 and non-POST 405', async (t) => {
  installMocks(t);
  let res = await call(baseEnv(), makeRequest({ path: '/api/nope', body: {} }));
  assert.equal(res.status, 404);
  res = await call(baseEnv(), makeRequest({ path: '/api/try-on', method: 'GET' }));
  assert.equal(res.status, 405);
});

test('accepts a valid token end to end (pipeline reaches the model)', async (t) => {
  const { calls } = installMocks(t);
  const res = await call(baseEnv(), makeRequest({ body: validBody, token: await validToken() }));
  // 503 decoder_unavailable is the honest outcome in a Node runtime without
  // ImageDecoder; it still proves auth, identity confirmation and quota ran.
  assert.ok([200, 503].includes(res.status), `unexpected status ${res.status}`);
  assert.equal(calls.user, 1);
  assert.equal(calls.rpc.filter((c) => c.name === 'reserve').length, 1);
});
