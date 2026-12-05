// Ntoma AI gateway (Cloudflare Worker).
//
// Replaces the shared-password gateway with individually authenticated,
// server-verified Supabase sessions and durable per-user/global quotas.
//
// Request pipeline for both routes:
//   Origin check → method/route → body limit → JWT verify (iss/aud/exp/sig) →
//   database identity confirmation → account admission (lock) → quota reserve →
//   consent → strict schema validation → bounded image decode/re-encode →
//   provider call → structured response.
//
// Anything that cannot be verified fails closed with a specific error code the
// UI can explain to the customer.

import { readConfig, assertAuthConfigured } from './config.js';
import { corsHeaders, errorResponse, json, parseJson, readLimitedBody, pseudonymousId, requestId, HttpError } from './http.js';
import { makeVerifier } from './jwt.js';
import { createAdmission } from './admission.js';
import { normaliseImage } from './image.js';
import { workersAiFlux, workersAiVision } from './providers.js';
import { buildTryOnPrompt, VISION_SYSTEM_PROMPT, VISION_USER_PROMPT, ALLOWED } from './prompt.js';

const ROUTES = new Set(['/api/try-on', '/api/analyze-fabric', '/api/health']);
const IMAGE_FIELDS = ['photo', 'fabric', 'fabric2', 'inspiration', 'garment'];

export default {
  async fetch(request, env, ctx) {
    const id = requestId();
    const origin = request.headers.get('Origin') || '';
    let cfg;
    try {
      cfg = readConfig(env);
      assertAuthConfigured(cfg);
    } catch (err) {
      return errorResponse(err, {}, id);
    }
    const cors = corsHeaders(origin, cfg.allowedOrigins);
    // A browser request from an origin we do not recognise is rejected outright.
    if (origin && !cfg.allowedOrigins.includes(origin)) {
      return errorResponse(new HttpError(403, 'cors', 'Origin not allowed.'), {}, id);
    }
    const method = request.method;
    const path = new URL(request.url).pathname;

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...cors, ...(cors['access-control-allow-origin'] ? {} : {}) } });
    }
    if (!ROUTES.has(path)) return errorResponse(new HttpError(404, 'not_found', 'Not found.'), cors, id);
    if (path === '/api/health') {
      return json(200, { ok: true, model: cfg.model, visionModel: cfg.visionModel }, cors);
    }
    if (method !== 'POST') return errorResponse(new HttpError(405, 'method_not_allowed', 'POST required.'), cors, id);

    try {
      const bytes = await readLimitedBody(request, cfg.maxBodyBytes);
      const body = parseJson(bytes);

      const verify = makeVerifier(cfg);
      const auth = request.headers.get('Authorization') || '';
      if (!auth.startsWith('Bearer ')) throw new HttpError(401, 'auth_required', 'Sign in to continue.');
      const claims = await verify(auth.slice(7));

      const admission = createAdmission(cfg);
      // Identity is confirmed against the database, not the token alone.
      const dbUser = await admission.whoami(auth.slice(7));
      if (!dbUser || dbUser.id !== claims.sub) {
        throw new HttpError(401, 'session_expired', 'Your session is no longer valid. Sign in again.');
      }

      const tag = await pseudonymousId(claims.sub, 'ntoma-gateway');
      if (path === '/api/analyze-fabric') {
        return await handleAnalyse({ body, cfg, env, admission, userId: claims.sub, cors, id, tag });
      }
      return await handleTryOn({ body, cfg, env, admission, userId: claims.sub, cors, id, tag, ctx });
    } catch (err) {
      return errorResponse(err, cors, id);
    }
  },
};

async function handleAnalyse({ body, cfg, env, admission, userId, cors, id, tag }) {
  if (body.consent !== true) throw new HttpError(400, 'consent_required', 'Consent is required.');
  // Fabric analysis is cheaper than an image edit but still counted.
  await admission.reserve(userId);
  let releaseNeeded = true;
  try {
    const fabric = await normaliseImage(body.fabric, cfg, 'Fabric photo');
    const vision = workersAiVision(env, cfg);
    const result = await vision.describe({ images: [fabric], system: VISION_SYSTEM_PROMPT, user: VISION_USER_PROMPT });
    releaseNeeded = false;
    return json(200, { analysis: result.text }, cors);
  } catch (err) {
    // Do not charge quota for malformed input or provider failure.
    if (err.code !== 'provider_error') await admission.refund(userId);
    throw err;
  } finally {
    if (releaseNeeded) await admission.release(userId);
    else await admission.release(userId);
    logSafe('analyze-fabric', { id, tag, ok: true });
  }
}

async function handleTryOn({ body, cfg, env, admission, userId, cors, id, tag }) {
  if (body.consent !== true) throw new HttpError(400, 'consent_required', 'Consent is required.');
  const design = validateDesign(body);
  for (const field of IMAGE_FIELDS) {
    if (body[field] !== undefined && body[field] !== null && typeof body[field] !== 'string') {
      throw new HttpError(400, 'invalid_request', `Field ${field} must be an image.`);
    }
  }
  if (!body.fabric && design.tryOnMode !== 'Existing garment try-on') {
    throw new HttpError(400, 'invalid_request', 'A fabric photo is required.');
  }
  const provided = IMAGE_FIELDS.filter((f) => body[f]);
  if (provided.length > cfg.maxImages) {
    throw new HttpError(400, 'invalid_request', 'Too many images in one request.');
  }
  if (design.characterMode === 'photo' && !body.photo) {
    throw new HttpError(400, 'invalid_request', 'A photo is required for photo mode.');
  }
  if (design.characterMode === 'character' && !design.characterId) {
    throw new HttpError(400, 'invalid_request', 'Choose a character first.');
  }
  const consent = body.photoConsent;
  if (design.characterMode === 'photo') {
    if (!consent || consent.version !== 'ntoma-photo-consent-v1') {
      throw new HttpError(400, 'consent_required', 'Photo consent is missing or out of date.');
    }
  }

  await admission.reserve(userId);
  const started = Date.now();
  try {
    const order = design.tryOnMode === 'Existing garment try-on'
      ? ['photo', 'garment']
      : ['photo', 'fabric', 'fabric2', 'inspiration', 'garment'];
    const images = [];
    for (const field of order) {
      if (!body[field]) continue;
      const img = await normaliseImage(body[field], cfg, `${field} image`);
      images.push({ field, ...img });
    }
    if (!images.length) throw new HttpError(400, 'invalid_request', 'No usable images were provided.');
    const isIllustration = design.characterMode === 'character';

    const prompt = buildTryOnPrompt(design, {
      hasCharacter: isIllustration,
      hasGarment: design.tryOnMode === 'Existing garment try-on',
      hasInspiration: images.some((i) => i.field === 'inspiration'),
      fabricCount: images.filter((i) => ['fabric', 'fabric2', 'garment'].includes(i.field)).length,
    });

    const provider = workersAiFlux(env, cfg);
    const result = await provider.generate({ images, prompt, width: 768, height: 1024 });
    const latency = Date.now() - started;
    logSafe('try-on', {
      id,
      tag,
      ok: true,
      latencyMs: latency,
      model: result.model,
      inputCount: images.length,
      inputBytes: images.reduce((n, i) => n + i.outputBytes, 0),
      outBytes: result.bytes.byteLength,
      character: isIllustration,
    });
    const imageBase64 = bytesToBase64(result.bytes);
    return json(200, {
      image: `data:${result.contentType};base64,${imageBase64}`,
      model: result.model,
      disclosure: 'AI-generated fashion inspiration — not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.',
    }, cors);
  } catch (err) {
    logSafe('try-on', { id, tag, ok: false, code: err.code || 'error', latencyMs: Date.now() - started });
    // A failed generation that never reached the model should not cost quota.
    if (err.code !== 'provider_error') await admission.refund(userId);
    throw err;
  } finally {
    await admission.release(userId);
  }
}

export function validateDesign(body) {
  const notIn = (field, allowed, fallback) => (allowed.includes(body[field]) ? body[field] : fallback);
  const design = {
    style: String(body.style || 'Ghanaian outfit').slice(0, 60),
    sleeve: notIn('sleeve', ALLOWED.sleeve, 'Short sleeves'),
    neck: notIn('neck', ALLOWED.neck, 'Round neck'),
    length: notIn('length', ALLOWED.length, 'Midi'),
    silhouette: notIn('silhouette', ALLOWED.silhouette, 'Fitted'),
    top: notIn('top', ALLOWED.top, 'Classic top'),
    bottom: notIn('bottom', ALLOWED.bottom, 'Straight skirt'),
    view: notIn('view', ALLOWED.view, 'Front'),
    details: Array.isArray(body.details) ? body.details.filter((d) => ALLOWED.details.includes(d)).slice(0, 8) : [],
    description: typeof body.description === 'string' ? body.description.slice(0, 400) : '',
    fit: ['Regular', 'Fitted', 'Loose'].includes(body.fit) ? body.fit : 'Regular',
    tryOnMode: body.tryOnMode === 'Existing garment try-on' ? 'Existing garment try-on' : 'Fabric to design',
    garmentCategory: String(body.garmentCategory || 'Dress / one-piece').slice(0, 40),
    characterMode: body.characterMode === 'photo' ? 'photo' : 'character',
    characterId: typeof body.characterId === 'string' ? body.characterId.slice(0, 24) : null,
  };
  if (design.characterId && !/^[a-z]{3,16}$/.test(design.characterId)) design.characterId = null;
  return design;
}

function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(bin);
}

/** Structured logs: no image data, no tokens, no emails, no raw user ids. */
function logSafe(event, fields) {
  try {
    console.log(JSON.stringify({ event, ts: new Date().toISOString(), ...fields }));
  } catch {
    /* logging must never break a request */
  }
}
