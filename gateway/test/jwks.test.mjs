// Asymmetric (RS256/ES256) verification — the production-preferred mode, since
// it does not require storing the legacy JWT secret in the Worker.

import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { baseEnv, makeRequest, installMocks, FABRIC_PNG, BASE_URL, USER_ID, ALLOWED_ORIGIN } from './harness.mjs';

function b64url(bytes) {
  return Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const b64urlJson = (obj) => b64url(Buffer.from(JSON.stringify(obj)));

async function makeRs256Keypair() {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify']
  );
  const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  return { privateKey: pair.privateKey, jwk: { ...jwk, kid: 'test-key-1', alg: 'RS256', use: 'sig' } };
}

async function mintRs256(privateKey, claims, kid = 'test-key-1') {
  const header = { alg: 'RS256', typ: 'JWT', kid };
  const signingInput = `${b64urlJson(header)}.${b64urlJson(claims)}`;
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(signingInput));
  return `${signingInput}.${b64url(new Uint8Array(sig))}`;
}

async function makeEs256Keypair() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  return { privateKey: pair.privateKey, jwk: { ...jwk, kid: 'ec-key', alg: 'ES256', use: 'sig' } };
}

async function mintEs256(privateKey, claims) {
  const header = { alg: 'ES256', typ: 'JWT', kid: 'ec-key' };
  const signingInput = `${b64urlJson(header)}.${b64urlJson(claims)}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, new TextEncoder().encode(signingInput));
  return `${signingInput}.${b64url(new Uint8Array(sig))}`;
}

const claims = () => ({
  sub: USER_ID,
  aud: 'authenticated',
  role: 'authenticated',
  iss: `${BASE_URL}/auth/v1`,
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
});

const body = { consent: true, characterMode: 'character', characterId: 'adjoa', style: 'Kaba and slit', fabric: FABRIC_PNG };
const call = (env, req) => worker.fetch(req, env, { waitUntil() {} });

test('RS256 token verifies against a configured JWKS', async (t) => {
  const { calls } = installMocks(t);
  const { privateKey, jwk } = await makeRs256Keypair();
  const env = baseEnv({ SUPABASE_JWKS_JSON: JSON.stringify({ keys: [jwk] }), SUPABASE_JWT_SECRET: undefined });
  const res = await call(env, makeRequest({ body, token: await mintRs256(privateKey, claims()) }));
  assert.notEqual(res.status, 401, `expected acceptance, got ${res.status}: ${await res.clone().text()}`);
  assert.equal(calls.user, 1);
});

test('RS256 token with a tampered payload is rejected', async (t) => {
  installMocks(t);
  const { privateKey, jwk } = await makeRs256Keypair();
  const env = baseEnv({ SUPABASE_JWKS_JSON: JSON.stringify({ keys: [jwk] }), SUPABASE_JWT_SECRET: undefined });
  const token = await mintRs256(privateKey, claims());
  const [h, , s] = token.split('.');
  const forged = `${h}.${b64urlJson({ ...claims(), sub: '22222222-2222-4222-8222-222222222222' })}.${s}`;
  const res = await call(env, makeRequest({ body, token: forged }));
  assert.equal(res.status, 401);
});

test('RS256 token signed by a different key is rejected', async (t) => {
  installMocks(t);
  const trusted = await makeRs256Keypair();
  const attacker = await makeRs256Keypair();
  const env = baseEnv({ SUPABASE_JWKS_JSON: JSON.stringify({ keys: [trusted.jwk] }), SUPABASE_JWT_SECRET: undefined });
  const res = await call(env, makeRequest({ body, token: await mintRs256(attacker.privateKey, claims()) }));
  assert.equal(res.status, 401);
});

test('an HS256 token is refused when only JWKS is configured (no algorithm confusion)', async (t) => {
  installMocks(t);
  const { jwk } = await makeRs256Keypair();
  const env = baseEnv({ SUPABASE_JWKS_JSON: JSON.stringify({ keys: [jwk] }), SUPABASE_JWT_SECRET: 'leaked-secret-that-must-not-be-trusted' });
  // Sign with the known secret and the HS256 algorithm.
  const { mintTestToken } = await import('../src/jwt.js');
  const token = await mintTestToken('leaked-secret-that-must-not-be-trusted', claims());
  const res = await call(env, makeRequest({ body, token }));
  assert.equal(res.status, 401);
  assert.equal((await res.json()).code, 'invalid_token');
});

test('ES256 token verifies against a JWKS when alg matches', async (t) => {
  installMocks(t);
  const { privateKey, jwk } = await makeEs256Keypair();
  const env = baseEnv({ SUPABASE_JWKS_JSON: JSON.stringify({ keys: [jwk] }), SUPABASE_JWT_SECRET: undefined });
  const res = await call(env, makeRequest({ body, token: await mintEs256(privateKey, claims()) }));
  assert.notEqual(res.status, 401, `expected acceptance, got ${res.status}: ${await res.clone().text()}`);
});
