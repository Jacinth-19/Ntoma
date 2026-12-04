// Client for the Ntoma AI gateway (Cloudflare Worker).
//
// The gateway — not this file — decides whether a request is allowed. The
// client only shapes a request and turns errors into honest, specific messages.

const TIMEOUT_MS = 90_000;

export function createApi({ baseUrl, getToken }) {
  async function call(path, body, { signal } = {}) {
    const token = await getToken();
    if (!token) {
      const err = new Error('Please sign in to create AI previews.');
      err.code = 'auth_required';
      throw err;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true });
    let res;
    try {
      res = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (e) {
      clearTimeout(timer);
      if (e.name === 'AbortError') throw friendly('timeout');
      throw friendly('network');
    }
    clearTimeout(timer);
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      const code = data?.code;
      const err = friendly(code, res.status, data?.error);
      err.status = res.status;
      err.retryAfter = Number(res.headers.get('retry-after') || 0) || null;
      throw err;
    }
    return data;
  }

  return {
    /** raw call kept for tests / future routes */
    call,
    analyseFabric({ fabricDataUrl, consent }) {
      return call('/api/analyze-fabric', { consent: !!consent, fabric: fabricDataUrl });
    },
    generate({ payload }) {
      return call('/api/try-on', payload);
    },
  };
}

const MESSAGES = {
  auth_required: 'Please sign in to create AI previews.',
  session_expired: 'Your session expired. Sign in again to continue.',
  account_locked: 'This account is locked for deletion, so new previews are paused.',
  quota_user: 'You have used today’s previews for this account. Try again after midnight UTC.',
  quota_global: 'Ntoma has hit its daily AI allowance. Please try again later.',
  concurrency: 'A preview is already being created. Wait for it to finish, then try again.',
  busy: 'A preview is already being created. Give it a moment.',
  image_rejected: 'One of your photos could not be read safely. Try a JPG, PNG or WebP under 8 MB.',
  consent_required: 'Please confirm consent before sending photos for a preview.',
  invalid_request: 'Some design choices were not recognised. Adjust them and try again.',
  provider_error: 'The image service could not finish this preview. Your fabric was not changed. Try again.',
  model_unavailable: 'The image service is unavailable right now. Please try again later.',
  misconfigured: 'AI previews are not configured on the server. This is a setup issue, not your photos.',
  cors: 'This site is not allowed to call the AI service from here.',
  network: 'Could not reach Ntoma. Check your connection and try again.',
  timeout: 'The preview took too long. Try again — it may be busy.',
  unknown: 'Something went wrong creating the preview. Nothing was saved.',
};

export function friendly(code, status, serverMessage) {
  const key = MESSAGES[code] ? code : status === 401 ? 'session_expired' : status === 429 ? 'quota_user' : 'unknown';
  const err = new Error(MESSAGES[key]);
  err.code = code || key;
  if (key === 'unknown' && serverMessage) {
    // Server messages are already user-safe summaries; keep them short.
    err.detail = String(serverMessage).slice(0, 200);
  }
  return err;
}
