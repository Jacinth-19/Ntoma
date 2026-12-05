# Deploying Ntoma — exact steps

Everything here needs a browser and an account you own. None of it can be done
from the agent session: there is no Cloudflare integration, and the GitHub token
here has no permission to add repository secrets.

Repo: https://github.com/Jacinth-19/Ntoma
Branch to deploy: `arena/9152f010-ntoma` (currently in PR #1)

---

## 1. The AI gateway (Cloudflare Worker)

### 1a. Get an API token

1. Open the Cloudflare dashboard: https://dash.cloudflare.com/profile/api-tokens
2. **Create Token** → **Create Custom Token**
3. Name: `ntoma-github-deploy`
4. **Permissions** (add three rows):
   | Scope | Resource | Level |
   |---|---|---|
   | Account | Workers Scripts | Edit |
   | Account | Workers Tail | Read |
   | User | Memberships | Read |
   The third one is required by `wrangler-action` to resolve your account.
5. **Account Resources**: include **All accounts** (or just yours)
6. **Continue to summary** → **Create Token** → copy it. It starts with a long
   random string and is shown **once**.

Workers AI needs no separate key: it is a binding on the account, billed there.

### 1b. Find your account ID

https://dash.cloudflare.com/ → pick any domain (or Workers & Pages) → the
**Account ID** is in the right-hand sidebar. It is 32 hex characters.

Your Workers subdomain is the part before `.workers.dev`, shown on
https://dash.cloudflare.com/?to=/:account/workers-and-pages — for you it is
`jaydenlaryea19`, because the current health URL is
`ntoma-gateway.jaydenlaryea19.workers.dev`.

### 1c. Add the secrets

Repository secrets:
https://github.com/Jacinth-19/Ntoma/settings/secrets/actions

Add two **Repository secrets**:

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | the token from 1a |
| `CLOUDFLARE_ACCOUNT_ID` | the 32-char ID from 1b |

Repository **variables** (same page, "Variables" tab):
https://github.com/Jacinth-19/Ntoma/settings/variables/actions

| Name | Value |
|---|---|
| `WORKERS_SUBDOMAIN` | `jaydenlaryea19` |

`WORKERS_SUBDOMAIN` is not a secret, but the workflow uses it to build the
health-check URL. Without it the deploy job still ships the Worker but the smoke
test curls a broken URL and fails the run.

### 1d. Deploy

Push to any branch touching `gateway/**` or `wrangler.toml`, or run it by hand:
https://github.com/Jacinth-19/Ntoma/actions/workflows/deploy-gateway.yml
→ **Run workflow** → environment `staging` → **Run workflow**

To ship production: same page → environment `production`, and type `DEPLOY` in
the confirmation box. It refuses unless the ref is `main`.

### 1e. Verify

```
https://ntoma-gateway-staging.jaydenlaryea19.workers.dev/api/health
```
Expect JSON with `"ok":true` and no keys or tokens in the body.

If you get `403 Origin not allowed`, that is the allowlist, not auth — see §3.

---

## 2. The web app (Cloudflare Pages)

### 2a. First-time setup

1. https://dash.cloudflare.com/?to=/:account/workers-and-pages
2. **Create application** → **Pages** → **Connect to Git**
3. Authorise GitHub, pick **Jacinth-19/Ntoma**
4. Build settings — these exact values matter:

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | *(leave blank)* |
   | Node version | `22` (set env var `NODE_VERSION=22`) |

   `dist/` is committed, but the build still runs so a stale commit cannot ship.

5. **Save and Deploy**

You get a URL like `https://ntoma.pages.dev`.

### 2b. Preview deployments

Every branch gets a preview URL like
`https://<hash>.ntoma.pages.dev`. Those are useful for checking work, but each
one is a **different origin**, so the Worker's allowlist will reject them until
you add the pattern. Either:

- test against the production Pages URL only, or
- add the preview origins to `ALLOWED_ORIGINS` (they change per deploy, so this
  is noisy), or
- set a stable custom domain and use that.

### 2c. Verify the app

Open the Pages URL and check, in order:

1. Splash paints immediately, then fades.
2. Onboarding shows a real photograph with a credit line.
3. Skip → home renders.
4. Bottom bar is curved, icon-only, no labels.
5. Tap Create → pick a style → the fabric step appears.
6. Account → Delete my account → typing `DELETE` enables the button.
7. `/delete-account.html` loads standalone.

---

## 3. The one setting that will bite you

`ALLOWED_ORIGINS` on the Worker must list the exact origin serving the app, or
every generation returns:

```
403  Origin not allowed.
```

Set it as a Worker variable at deploy time:

```
npx wrangler deploy --env production --var ALLOWED_ORIGINS:"https://ntoma.pages.dev,https://your-domain.com"
```

Or add it in the dashboard:
https://dash.cloudflare.com/?to=/:account/workers-and-pages → `ntoma-gateway` →
**Settings** → **Variables** → **Add variable**.

It is deliberately not committed, so a copied config cannot widen it by accident.

---

## What still blocks release after this

| Blocker | Who can fix it |
|---|---|
| `support@ntoma.example` is a reserved domain that cannot receive mail | You: give a real address |
| No real-device testing has been done | You: open the Pages URL on your phone |
| Play Store listing needs a privacy policy URL and data-safety form | Later |
