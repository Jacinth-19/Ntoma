// Cloud layer: Supabase Auth + Postgres RLS + private Storage.
//
// Rules this module enforces:
//  * only the publishable browser key is ever present client-side;
//  * every saved asset lives under `${user.id}/` so the storage policies apply;
//  * signed URLs are short-lived bearer capabilities and are never logged;
//  * the gateway token is the user's own Supabase access token.
//
// It has no dependency on the Supabase JS SDK: a small fetch wrapper keeps the
// bundle tiny and makes the behaviour explicit and testable.

import { state, setState } from '../core/store.js';
import { toast } from '../core/store.js';
import { ASSET_KEYS, DESIGN_FIELDS } from '../core/design.js';

const SESSION_KEY = 'ntoma.session.v2';
const LOCAL_DESIGNS_KEY = 'ntoma.local-designs.v2';

export function createCloud(config = window.NTOMA_CONFIG || {}) {
  const { supabaseUrl, supabasePublishableKey, gatewayUrl } = config;
  const enabled = Boolean(supabaseUrl && supabasePublishableKey);
  let session = null;
  let refreshTimer = null;
  let authListeners = new Set();

  function emit() {
    for (const fn of authListeners) fn(state.session);
  }

  function persistSession(next) {
    session = next;
    setState({ session: next ? { user: next.user, expires_at: next.expires_at } : null });
    try {
      if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* private mode: session lives for this tab only */
    }
    scheduleRefresh();
    emit();
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    if (!session?.refresh_token) return;
    // Refresh a minute before expiry; clamp so a clock skew never busy-loops.
    const ms = Math.max(15_000, (session.expires_at || 0) * 1000 - Date.now() - 60_000);
    refreshTimer = setTimeout(() => refresh().catch(() => {}), Math.min(ms, 55 * 60_000));
  }

  async function request(path, { method = 'GET', body, headers = {}, token, prefer } = {}) {
    if (!enabled) throw new Error('Cloud is not configured.');
    const h = { apikey: supabasePublishableKey, ...headers };
    const bearer = token || session?.access_token;
    if (bearer) h.Authorization = `Bearer ${bearer}`;
    if (body !== undefined) h['Content-Type'] = 'application/json';
    if (prefer) h.Prefer = prefer;
    const res = await fetch(`${supabaseUrl}${path}`, {
      method,
      headers: h,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      const message = data?.msg || data?.message || data?.error_description || data?.error || `Request failed (${res.status}).`;
      const err = new Error(message);
      err.status = res.status;
      err.code = data?.error_code || data?.code;
      throw err;
    }
    return data;
  }

  // ----- auth ---------------------------------------------------------------
  async function signIn(email, password) {
    const data = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email, password },
      prefer: undefined,
    });
    persistSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
      user: data.user,
    });
    return data.user;
  }

  async function signUp(email, password) {
    const data = await request('/auth/v1/signup', { method: 'POST', body: { email, password } });
    if (data?.access_token) {
      persistSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: data.user,
      });
      return { user: data.user, needsConfirmation: false };
    }
    return { user: null, needsConfirmation: true };
  }

  async function refresh() {
    if (!session?.refresh_token) return null;
    try {
      const data = await request('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: { refresh_token: session.refresh_token },
      });
      persistSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: data.user,
      });
      return session;
    } catch (err) {
      // A revoked/rotated refresh token must log the user out, not loop.
      persistSession(null);
      throw err;
    }
  }

  async function signOut() {
    const token = session?.access_token;
    persistSession(null);
    if (token) {
      try {
        await request('/auth/v1/logout', { method: 'POST', token });
      } catch {
        /* already signed out server-side; local sign-out already happened */
      }
    }
  }

  /**
   * Delete the signed-in person's account and everything they own.
   *
   * Calls the ntoma_request_account_deletion() database function, which takes
   * no arguments and reads the identity from the verified JWT. There is
   * therefore no id parameter a caller could tamper with to reach another
   * account, and no way for this client to widen its own blast radius.
   *
   * Apple requires this to be reachable in-app (Guideline 5.1.1(v)); it is not
   * a "request" that a human reviews later. The account is gone when this
   * resolves.
   */
  async function deleteAccount() {
    if (!session) throw new Error('Sign in first.');
    const data = await request('/rest/v1/rpc/ntoma_request_account_deletion', {
      method: 'POST',
      token: session.access_token,
      body: {},
    });
    // The local session is meaningless now: the server row no longer exists.
    persistSession(null);
    return data || { ok: true };
  }

  /** Valid access token, refreshing if it is about to expire. */
  async function accessToken() {
    if (!session) return null;
    if (session.expires_at * 1000 - Date.now() < 30_000) {
      try {
        await refresh();
      } catch {
        return null;
      }
    }
    return session?.access_token || null;
  }

  async function restore() {
    if (!enabled) return null;
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      stored = null;
    }
    if (!stored?.refresh_token) return null;
    session = stored;
    try {
      await refresh();
      return state.session;
    } catch {
      persistSession(null);
      return null;
    }
  }

  // ----- designs ------------------------------------------------------------
  /**
   * Shared catalogue rows.
   *
   * core/catalogue.js already called this, but it was never defined, so
   * `typeof cloud.listCatalogue === 'function'` was always false and the feed
   * silently fell back to the bundled snapshot forever. The `ntoma_catalogue`
   * table and its published-only RLS policy existed for nothing.
   *
   * RLS does the access control: anon may read published rows, authenticated
   * may also see their own unpublished submissions. No filtering is repeated
   * here, because a second client-side filter is not a security boundary.
   */
  async function listCatalogue() {
    const rows = await request(
      '/rest/v1/ntoma_catalogue?select=id,title,designer,place,description,occasion,garment_type,style_id,look,created_at&order=created_at.desc&limit=60'
    );
    return (rows || [])
      .map((row) => ({
        ...(row.look || {}),
        id: row.id,
        title: row.title || row.look?.title,
        designer: row.designer || row.look?.designer,
        place: row.place || row.look?.place,
        description: row.description || row.look?.description,
        occasions: row.occasion ? [row.occasion] : row.look?.occasions,
        garmentTypes: row.garment_type ? [row.garment_type] : row.look?.garmentTypes,
        styles: row.style_id ? [row.style_id] : row.look?.styles,
        createdAt: row.created_at,
      }))
      .filter((look) => look && look.id);
  }

  async function listDesigns() {
    const rows = await request('/rest/v1/ntoma_designs?select=id,design,assets,created_at&order=created_at.desc');
    return Promise.all(
      (rows || []).map(async (row) => {
        const assets = {};
        await Promise.all(
          ASSET_KEYS.map(async (key) => {
            const path = row.assets?.[key];
            assets[key] = path ? await signedUrl(path) : null;
          })
        );
        return { ...row.design, id: row.id, createdAt: row.created_at, assetPaths: row.assets || {}, ...assets };
      })
    );
  }

  async function signedUrl(path, seconds = 3600) {
    try {
      const data = await request(`/storage/v1/object/sign/ntoma-private/${encodePath(path)}`, {
        method: 'POST',
        body: { expiresIn: seconds },
      });
      const signed = data?.signedURL || data?.signedUrl;
      return signed ? `${supabaseUrl}/storage/v1${signed}` : null;
    } catch {
      return null;
    }
  }

  async function uploadAsset(path, blob) {
    const res = await fetch(`${supabaseUrl}/storage/v1/object/ntoma-private/${encodePath(path)}`, {
      method: 'POST',
      headers: {
        apikey: supabasePublishableKey,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': blob.type || 'image/jpeg',
        'x-upsert': 'false',
      },
      body: blob,
    });
    if (!res.ok) {
      let message = `Upload failed (${res.status}).`;
      try {
        const j = await res.json();
        message = j.message || j.error || message;
      } catch { /* keep default */ }
      throw new Error(message);
    }
  }

  async function dataUrlToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return res.blob();
  }

  async function saveDesign(design) {
    const user = session?.user;
    if (!user) throw new Error('Sign in to save to your account.');
    const id = design.id || crypto.randomUUID();
    const uploaded = [];
    const assets = { ...(design.assetPaths || {}) };
    try {
      for (const key of ASSET_KEYS) {
        const src = design[key];
        if (!src) continue;
        // Re-upload only data URLs (new or changed); keep existing storage paths.
        if (!String(src).startsWith('data:')) continue;
        const blob = await dataUrlToBlob(src);
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `${user.id}/${id}/${key}.${ext}`;
        await uploadAsset(path, blob);
        assets[key] = path;
        uploaded.push(path);
      }
      const row = {};
      for (const f of DESIGN_FIELDS) if (design[f] !== undefined) row[f] = design[f];
      if (design.id) {
        await request(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(design.id)}`, {
          method: 'PATCH',
          body: { design: row, assets },
          prefer: 'return=minimal',
        });
      } else {
        await request('/rest/v1/ntoma_designs', {
          method: 'POST',
          body: { id, user_id: user.id, design: row, assets },
          prefer: 'return=minimal',
        });
      }
      return id;
    } catch (err) {
      if (uploaded.length) {
        await fetch(`${supabaseUrl}/storage/v1/object/ntoma-private`, {
          method: 'DELETE',
          headers: {
            apikey: supabasePublishableKey,
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefixes: uploaded }),
        }).catch(() => {});
      }
      throw err;
    }
  }

  async function deleteDesign(design) {
    const paths = Object.values(design.assetPaths || {});
    if (paths.length) {
      const res = await fetch(`${supabaseUrl}/storage/v1/object/ntoma-private`, {
        method: 'DELETE',
        headers: {
          apikey: supabasePublishableKey,
          Authorization: `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: paths }),
      });
      if (!res.ok) throw new Error(`Could not delete the photos (${res.status}).`);
    }
    await request(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(design.id)}`, { method: 'DELETE' });
  }

  async function setFavourite(design) {
    const row = {};
    for (const f of DESIGN_FIELDS) if (design[f] !== undefined) row[f] = design[f];
    row.favourite = !!design.favourite;
    await request(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(design.id)}`, {
      method: 'PATCH',
      body: { design: row },
      prefer: 'return=minimal',
    });
  }

  return {
    enabled,
    supabaseUrl,
    gatewayUrl,
    get session() {
      return session;
    },
    get user() {
      return session?.user || null;
    },
    onAuthChange(fn) {
      authListeners.add(fn);
      return () => authListeners.delete(fn);
    },
    signIn,
    signUp,
    signOut,
    deleteAccount,
    refresh,
    restore,
    accessToken,
    listDesigns,
    listCatalogue,
    saveDesign,
    deleteDesign,
    setFavourite,
    signedUrl,
  };
}

function encodePath(path) {
  return String(path).split('/').map(encodeURIComponent).join('/');
}

// ----- local (signed-out) design storage -------------------------------------
export function readLocalDesigns() {
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_DESIGNS_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writeLocalDesigns(list) {
  try {
    localStorage.setItem(LOCAL_DESIGNS_KEY, JSON.stringify(list));
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Your browser storage is full. Delete an old design or sign in to keep designs in the cloud.' };
  }
}

export function localSaveDesign(design) {
  const list = readLocalDesigns();
  const entry = { ...design, id: design.id || `local-${crypto.randomUUID()}`, createdAt: design.createdAt || new Date().toISOString() };
  const existing = list.findIndex((d) => d.id === entry.id);
  if (existing >= 0) list[existing] = entry;
  else list.unshift(entry);
  const result = writeLocalDesigns(list);
  if (!result.ok) toast(result.reason, 'error');
  return result;
}

export function localDeleteDesign(id) {
  const list = readLocalDesigns().filter((d) => d.id !== id);
  writeLocalDesigns(list);
  return list;
}

export function localSetFavourite(id, favourite) {
  const list = readLocalDesigns();
  const item = list.find((d) => d.id === id);
  if (item) item.favourite = favourite;
  writeLocalDesigns(list);
  return list;
}
