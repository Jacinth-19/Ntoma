// HTTP helpers: JSON responses, CORS, structured errors and body limits.
// No response in this module ever contains image payloads or secrets.

export class HttpError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store, max-age=0',
};

export function corsHeaders(origin, allowedOrigins) {
  if (!origin) return {};
  if (!allowedOrigins.includes(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-max-age': '600',
    vary: 'Origin',
  };
}

export function json(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extraHeaders },
  });
}

export function errorResponse(err, cors = {}, requestId) {
  const status = err?.status || 500;
  const code = err?.code || (status === 500 ? 'internal' : 'error');
  // Never echo stack traces or provider messages to the client.
  const safeMessage =
    status >= 500 && code === 'internal'
      ? 'An unexpected error occurred. Nothing was saved.'
      : err?.message || 'Request failed.';
  return json(status, { error: safeMessage, code, requestId }, cors);
}

/** Read a request body with a hard byte ceiling, without trusting Content-Length. */
export async function readLimitedBody(request, maxBytes) {
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared && declared > maxBytes) {
    throw new HttpError(413, 'body_too_large', 'Request body is too large.');
  }
  if (!request.body) throw new HttpError(400, 'invalid_request', 'Missing request body.');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new HttpError(413, 'body_too_large', 'Request body is too large.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock?.();
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

export function parseJson(bytes) {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('not an object');
    }
    return value;
  } catch {
    throw new HttpError(400, 'invalid_request', 'Request body must be a JSON object.');
  }
}

/** Correlate a request without exposing the user id. */
export async function pseudonymousId(sub, salt) {
  const data = new TextEncoder().encode(`${salt}:${sub}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest).slice(0, 6)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function requestId() {
  return crypto.randomUUID().slice(0, 8);
}
