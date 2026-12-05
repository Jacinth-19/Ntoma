# Deployment

Two things deploy separately: the static app and the AI gateway.

## 1. Static app

The app is plain HTML/CSS/JS built by `scripts/build.mjs` into `dist/`.

```bash
npm ci
npm run build          # dist/, 33 files
npm run serve          # http://localhost:8099 for a local look
```

Preview locally at `http://localhost:8099`. The server in `scripts/serve.mjs`
sets the same security headers the deployed asset host should set.

`app/public/config.js` holds the Supabase URL, the publishable key and the
gateway URL. All three are public by design. **The service role key must never
appear in this file or anywhere in `dist/`.**

## 2. AI gateway (Cloudflare Worker)

### First-time secret setup

Never paste secrets into chat, a document, a commit or a terminal that records
history. Use `wrangler secret put`, which prompts on stdin:

```bash
npx wrangler login                        # OAuth in a browser
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY --env production
npx wrangler secret put SUPABASE_JWKS_JSON       --env production
# or, only if the project still uses the legacy symmetric secret:
npx wrangler secret put SUPABASE_JWT_SECRET      --env production
```

Prefer `SUPABASE_JWKS_JSON`: it verifies RS256/ES256 tokens without storing a
shared secret that can mint tokens.

`ALLOWED_ORIGINS` is a plain var, set per environment:

```bash
npx wrangler deploy --env production --var ALLOWED_ORIGINS:https://crimson-hat-78eb.jaydenlaryea19.workers.dev
```

The Worker fails closed if `ALLOWED_ORIGINS` is empty or if neither JWKS nor a
secret is configured.

### Staging first

```bash
npx wrangler deploy                      # top-level name: ntoma-gateway-staging
curl -fsS https://ntoma-gateway-staging.<subdomain>.workers.dev/api/health
```

Staging exists so a real generation can be exercised before production sees
traffic. Do not promote a build that has not produced at least one real image
and one real fabric analysis on staging.

## 3. Continuous integration

`.github/workflows/ci.yml` runs on every push: build, reproducibility check,
unit tests, gateway tests, DOM tests, a secret scan and a syntax check on every
module.

`.github/workflows/deploy-gateway.yml`:

- **staging** deploys automatically from a non-`main` branch, but only after the
  gateway tests pass.
- **production** runs only via manual `workflow_dispatch`, only from `main`, and
  only when the confirmation input is exactly `DEPLOY`. It also re-runs the full
  suite and smoke-tests `/api/health` afterwards.

Repository secrets needed: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
Repository variable: `WORKERS_SUBDOMAIN`.

`CLOUDFLARE_API_TOKEN` should be scoped to *Workers Scripts: Edit* on this
account only. It should not be a global API key.

## 4. Database

Migrations live in `supabase/migrations/` and must be applied in filename order:

| File | Purpose |
|---|---|
| `001_gateway_quota.sql` | quota counters, account locks, reserve/release/refund |
| `002_catalogue.sql` | catalogue table, look likes, RLS |
| `003_deletion_fence_prereqs.sql` | deletion lock/job tables, storage write guard |
| `004_account_deletion_fence.sql` | unified fence, tombstones, restrictive policies |

Apply to staging first. **Production requires a verified backup first** — see
`docs/BACKUP.md`.

## 5. Rollback

The Worker: redeploy the previous commit, or
`npx wrangler rollback --env production`.

The database: each migration in this change is additive. To undo the fence,
drop the two restrictive policies and the tombstone table, then restore the
previous definitions of `ntoma_gateway_reserve` and `ntoma_is_locked` from
`pg_proc` captured before applying. Do not drop the fence tables while a
deletion job is mid-flight.
