// Gateway configuration. Everything here is read from the Worker environment;
// no secret has a fallback value, so a missing secret fails closed.

function requiredString(env, name) {
  const v = env?.[name];
  if (typeof v !== 'string' || !v.trim()) {
    const err = new Error(`Missing required configuration: ${name}`);
    err.code = 'misconfigured';
    throw err;
  }
  return v.trim();
}

function intVar(env, name, fallback) {
  const raw = env?.[name];
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function readConfig(env) {
  return {
    supabaseUrl: requiredString(env, 'SUPABASE_URL').replace(/\/$/, ''),
    publishableKey: requiredString(env, 'SUPABASE_PUBLISHABLE_KEY'),
    allowedOrigins: String(env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    model: env.IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-4b',
    visionModel: env.VISION_MODEL || '@cf/qwen/qwen3.8-27b',
    dailyUserLimit: intVar(env, 'DAILY_USER_LIMIT', 8),
    dailyGlobalLimit: intVar(env, 'DAILY_GLOBAL_LIMIT', 150),
    maxConcurrentPerUser: intVar(env, 'MAX_CONCURRENT_PER_USER', 1),
    maxBodyBytes: intVar(env, 'MAX_BODY_BYTES', 16 * 1024 * 1024),
    maxImageBytes: intVar(env, 'MAX_IMAGE_BYTES', 4 * 1024 * 1024),
    maxImages: intVar(env, 'MAX_IMAGES', 5),
    maxPixels: intVar(env, 'MAX_PIXELS', 12_000_000),
    maxSideOut: intVar(env, 'MAX_MODEL_SIDE', 512),
    requestTimeoutMs: intVar(env, 'REQUEST_TIMEOUT_MS', 75_000),
    // Optional: a JSON JWKS document. When absent the gateway uses
    // SUPABASE_JWT_SECRET (HS256) instead. At least one must be present.
    jwksJson: env.SUPABASE_JWKS_JSON || '',
    jwtSecret: env.SUPABASE_JWT_SECRET || '',
    jwtIssuer: env.SUPABASE_JWT_ISSUER || `${requiredString(env, 'SUPABASE_URL').replace(/\/$/, '')}/auth/v1`,
    jwtAudience: env.SUPABASE_JWT_AUDIENCE || 'authenticated',
  };
}

export function assertAuthConfigured(cfg) {
  if (!cfg.jwksJson && !cfg.jwtSecret) {
    const err = new Error('No JWT verification material configured (SUPABASE_JWKS_JSON or SUPABASE_JWT_SECRET).');
    err.code = 'misconfigured';
    throw err;
  }
  if (!cfg.allowedOrigins.length) {
    const err = new Error('ALLOWED_ORIGINS is empty: browser calls would be rejected.');
    err.code = 'misconfigured';
    throw err;
  }
}
