// Supabase access-token verification.
//
// Two supported modes, both fail-closed:
//   * JWKS  (preferred) — RS256/ES256 public keys from the project's JWKS
//   * HS256 — the project's legacy JWT secret, used only if no JWKS is set
//
// Checks: signature, alg (never 'none'), exp, nbf, iss, aud, sub present.
// A 30-second leeway is allowed for clock skew. Revoked sessions are enforced
// by the database admission function, not here.

import { HttpError } from './http.js';

const ALLOWED_ALGS = { JWKS: ['RS256', 'ES256', 'PS256'], HS256: ['HS256'] };
const CLOCK_SKEW_SECONDS = 30;

function b64urlToBytes(input) {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function b64urlToJson(input) {
  try {
    return JSON.parse(new TextDecoder().decode(b64urlToBytes(input)));
  } catch {
    throw new HttpError(401, 'invalid_token', 'Malformed token.');
  }
}

let jwksCache = { keys: null, fetchedAt: 0 };

/** Accept either a raw JWKS document or an array of keys. */
export function parseJwks(json) {
  if (!json) return null;
  try {
    const doc = typeof json === 'string' ? JSON.parse(json) : json;
    const keys = Array.isArray(doc) ? doc : doc.keys;
    if (!Array.isArray(keys) || !keys.length) return null;
    return keys;
  } catch {
    return null;
  }
}

async function importJwksKey(jwk) {
  const alg = jwk.alg || (jwk.kty === 'EC' ? 'ES256' : 'RS256');
  const params =
    jwk.kty === 'EC'
      ? { name: 'ECDSA', namedCurve: jwk.crv || 'P-256' }
      : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  return crypto.subtle.importKey('jwk', { ...jwk, alg, ext: true, use: 'sig' }, params, false, ['verify']);
}

export function makeVerifier(cfg) {
  const jwksKeys = parseJwks(cfg.jwksJson);
  const mode = jwksKeys ? 'JWKS' : cfg.jwtSecret ? 'HS256' : null;
  if (!mode) throw Object.assign(new Error('No JWT verification method available.'), { code: 'misconfigured' });
  const allowedAlgs = ALLOWED_ALGS[mode];

  return async function verify(token) {
    if (typeof token !== 'string' || token.length < 40 || token.length > 4096) {
      throw new HttpError(401, 'invalid_token', 'Authentication required.');
    }
    const parts = token.split('.');
    if (parts.length !== 3) throw new HttpError(401, 'invalid_token', 'Malformed token.');
    const [headerB64, payloadB64, sigB64] = parts;
    const header = b64urlToJson(headerB64);
    const payload = b64urlToJson(payloadB64);
    if (!header || typeof header.alg !== 'string') throw new HttpError(401, 'invalid_token', 'Malformed token header.');
    if (!allowedAlgs.includes(header.alg)) {
      throw new HttpError(401, 'invalid_token', 'Unsupported token algorithm.');
    }
    const signature = b64urlToBytes(sigB64);
    const signed = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    let ok = false;
    if (mode === 'HS256') {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(cfg.jwtSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      );
      ok = await crypto.subtle.verify('HMAC', key, signature, signed);
    } else {
      const candidates = jwksKeys.filter((k) => (!header.kid || k.kid === header.kid) && !k.use || k.use === 'sig');
      const usable = candidates.length ? candidates : jwksKeys;
      for (const jwk of usable.slice(0, 5)) {
        try {
          const key = await importJwksKey(jwk);
          const algorithm = jwk.kty === 'EC' ? { name: 'ECDSA', hash: 'SHA-256' } : { name: 'RSASSA-PKCS1-v1_5' };
          // ECDSA JWT signatures are raw r||s; WebCrypto expects the same in this form.
          ok = await crypto.subtle.verify(algorithm, key, signature, signed);
          if (ok) break;
        } catch {
          /* try the next key */
        }
      }
    }
    if (!ok) throw new HttpError(401, 'invalid_token', 'Token signature is not valid.');

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp + CLOCK_SKEW_SECONDS < now) {
      throw new HttpError(401, 'session_expired', 'Session expired. Sign in again.');
    }
    if (typeof payload.nbf === 'number' && payload.nbf - CLOCK_SKEW_SECONDS > now) {
      throw new HttpError(401, 'invalid_token', 'Token is not valid yet.');
    }
    if (cfg.jwtIssuer && payload.iss !== cfg.jwtIssuer) {
      throw new HttpError(401, 'invalid_token', 'Token issuer is not recognised.');
    }
    const aud = payload.aud;
    const audOk = Array.isArray(aud) ? aud.includes(cfg.jwtAudience) : aud === cfg.jwtAudience;
    if (!audOk) throw new HttpError(401, 'invalid_token', 'Token audience is not recognised.');
    if (typeof payload.sub !== 'string' || !/^[0-9a-f-]{36}$/i.test(payload.sub)) {
      throw new HttpError(401, 'invalid_token', 'Token subject is missing.');
    }
    if (typeof payload.role !== 'string' || payload.role !== 'authenticated') {
      throw new HttpError(401, 'invalid_token', 'Token role is not recognised.');
    }
    return {
      sub: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      role: payload.role,
      sessionId: typeof payload.session_id === 'string' ? payload.session_id : null,
      exp: payload.exp,
    };
  };
}

/** Test-only helper: mint an HS256 token. Never used in the request path. */
export async function mintTestToken(secret, claims, { algorithm = 'HS256' } = {}) {
  const header = { alg: algorithm, typ: 'JWT' };
  const enc = (obj) => btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const body = `${enc(header)}.${enc(claims)}`;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)));
  const sigB64 = btoa(String.fromCharCode(...sig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${body}.${sigB64}`;
}
