// Admission + quota, backed by Postgres.
//
// Cloudflare's rate-limit binding is location-local and cannot cap spend; it is
// used only as a cheap first gate. The authoritative counters live in a single
// row per UTC day in Supabase and are incremented inside one SQL statement, so
// concurrent requests across Cloudflare locations observe the same numbers.
//
// The RPC is SECURITY DEFINER and callable only by service_role. It returns:
//   { allowed: bool, reason: text, user_used:int, user_limit:int,
//     global_used:int, global_limit:int, locked: bool, concurrent: int }

import { HttpError } from './http.js';

export function createAdmission(cfg) {
  const headers = {
    apikey: cfg.publishableKey,
    'content-type': 'application/json',
  };

  async function rpc(name, body, { token } = {}) {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { ...headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  }

  return {
    /**
     * Check whether a user may generate now and, if so, reserve a slot.
     * Fails closed on any backend error.
     */
    async reserve(userId) {
      const { ok, status, data } = await rpc('ntoma_gateway_reserve', {
        p_user: userId,
        p_user_limit: cfg.dailyUserLimit,
        p_global_limit: cfg.dailyGlobalLimit,
        p_concurrency: cfg.maxConcurrentPerUser,
      });
      if (!ok || !data) {
        throw new HttpError(503, 'admission_unavailable', 'Ntoma cannot verify limits right now. Please try again.');
      }
      if (data.locked) throw new HttpError(403, 'account_locked', 'This account is locked for deletion.');
      if (data.concurrent > 0 && !data.allowed) throw new HttpError(429, 'busy', 'A preview is already being created.');
      if (!data.allowed) {
        const code = data.reason === 'global_limit' ? 'quota_global' : 'quota_user';
        throw new HttpError(429, code, 'Daily preview limit reached.');
      }
      return data;
    },

    /** Release the concurrency slot without consuming quota (on failure). */
    async release(userId) {
      await rpc('ntoma_gateway_release', { p_user: userId }).catch(() => {});
    },

    /** Refund one quota unit when generation failed before reaching the model. */
    async refund(userId) {
      await rpc('ntoma_gateway_refund', { p_user: userId }).catch(() => {});
    },

    /** Verify the caller against the database (not just the token signature). */
    async whoami(accessToken) {
      const res = await fetch(`${cfg.supabaseUrl}/auth/v1/user`, {
        headers: { apikey: cfg.publishableKey, Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return null;
      const user = await res.json().catch(() => null);
      return user && typeof user.id === 'string' ? user : null;
    },
  };
}
