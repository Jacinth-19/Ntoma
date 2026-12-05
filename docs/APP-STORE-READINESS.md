# App Store readiness

Written against the four points raised, plus what is actually true about this
build. Nothing here is marked done unless it was executed and observed.

## The four points

### 1. "Ship a true MVP — keep it minimal and bug-free; Apple rejects for even one crash"

**Partly done. Cannot be fully verified here.**

- 96 unit checks and 45 DOM checks pass. The app boots and renders in jsdom.
- **No crash testing on a real device has been done.** There is no Chromium, no
  Android device and no iOS device in this environment, so "bug-free" is not a
  claim this document makes.
- Two real bugs were found and fixed in this pass by writing an actual test
  against the actual database (see §4). That is the evidence that matters: the
  deletion path was broken in a way that no amount of local testing would have
  caught.

### 2. "Hold off on Google/X login — third-party OAuth forces Sign in with Apple"

**Already satisfied, by doing nothing.**

The app has email and password sign-in only. There is no Google, Facebook, X or
GitHub login, so Guideline 4.8 (Sign in with Apple) does not apply. The advice
was correct and the codebase already complies.

If social login is ever added, Sign in with Apple must ship in the same build.

### 3. "Licenses matter — have the right regulatory licenses for every country you enable payments in"

**No payments exist. Nothing to license yet.**

There is no in-app purchase, no subscription, no Stripe, no mobile money. The
app currently costs the user nothing, so there is no payment licence to hold and
no store fee to account for.

Note for later: adding payments as a digital good inside an iOS app requires
Apple's In-App Purchase and a 15–30% fee. In Ghana, mobile money (MTN MoMo,
Telecel Cash, AT Money) is the familiar rail, and routing those through an
external payment link inside an iOS app is a rejection risk unless the app
qualifies for an exemption. This is recorded now so the decision is not made by
accident later.

### 4. "Account deletion + contact us are a hard requirement"

**Deletion: fixed and proven. Contact: honest placeholder, still blocking.**

#### Deletion — this was genuinely broken

The screenshot is right, and worse than it looks. Before this pass:

- `request-deletion` set a **local flag** and showed the toast "Deletion request
  recorded. Support will confirm by email."
- No database row was written. No job was created. No email was sent. There was
  no queue for support to work from.
- The `ntoma_begin_deletion()` function existed, but it was `revoke`d from
  `authenticated` — correctly, because it is the machine worker's entry point —
  and **no worker existed**. Wiring the button to it would have fenced accounts
  and left them there forever.

So the app told people their data was being deleted when nothing was happening.

**What was built** (`supabase/migrations/202612040005_self_service_deletion.sql`):

- `ntoma_request_account_deletion()` — a `SECURITY DEFINER` function with **zero
  arguments**. It reads the identity from `auth.uid()` and deletes, in one
  transaction: storage objects under `ntoma-private/<uid>/`, `ntoma_designs`,
  `ntoma_look_likes`, quota rows, and the `auth.users` row. It writes an audit
  row to `ntoma_deletion_requests` that retains no email and no content.
- Being argument-less is the security property: there is no id to tamper with,
  so a caller can only ever delete themselves.
- The UI now requires a ticked acknowledgement **and** typing `DELETE`, states
  plainly what is removed and what is kept.

**Verified on staging, with a real account and a real storage object:**

| Step | Result |
|---|---|
| Seed user + 1 design + 1 storage object | present |
| Call as that user via `request.jwt.claims` | `{"ok":true,"assetsRemoved":1,"designsRemoved":1,"alreadyDeleted":false}` |
| `auth.users` row afterwards | gone |
| `ntoma_designs` rows afterwards | 0 |
| `storage.objects` afterwards | 0 |
| Audit row with `completed_at` | present |

Two bugs were found by testing rather than assuming:

1. **Storage deletion silently failed.** Supabase installs a `protect_delete`
   trigger on `storage.objects` that raises unless
   `storage.allow_delete_query` is set. The first version caught the exception
   and returned `assetsRemoved: -1` while reporting `ok: true` — the account
   would have been deleted with every photo left behind in the bucket. Fixed by
   setting the (transaction-local) flag around the delete, and by returning the
   real error instead of a fake success.
2. **The idempotency early-return skipped cleanup.** A second call returned
   `alreadyDeleted` before deleting anything, so an orphaned object left by a
   failed first attempt survived forever. Cleanup now always runs.

Applied to **production** (`rpvgbmbarzsbelhbzxni`) as well.

### Production parity — the backend was far behind

Auditing production against staging while doing this revealed the real problem:
production had **2 tables and 1 function**, while staging had 10 tables and 12
functions. Specifically missing from production were the entire quota system
(`ntoma_ai_usage`, `ntoma_ai_user_usage`), `ntoma_gateway_reserve()` and the
catalogue and likes tables.

Consequence, before the fix: `admission.reserve()` calls
`ntoma_gateway_reserve` and **fails closed** with `503 admission_unavailable`
when it is missing. Every single preview request on production would have
failed. The AI feature could not have worked at all, and the failure looked like
a temporary backend hiccup rather than a missing schema.

Migrations 001–004 were therefore applied to production (all additive — no
`drop table`, no `truncate`, no column removal; verified by grepping the
migrations first). Production now matches staging: 10 tables, 12 functions.

Two further bugs were found by *checking the result* rather than the status code:

1. **The tombstone guard never fired.** The function guarded the tombstone call
   with `to_regproc('…ntoma_account_tombstone_add(uuid, text)')`, but
   `to_regproc` takes a bare name and returns NULL for an overloaded function —
   so the guard was always false and the anti-resurrection tombstone was never
   written. It is `to_regprocedure(…)`, which parses the argument list.
2. **The tombstone was written but inert.** `ntoma_account_deletion_pending()`
   only blocks once `completed_at` is set, and nothing ever set it. The
   tombstone existed and did nothing. The function now calls
   `ntoma_account_tombstone_complete()` too.

Verified on production afterwards:

```
delete 1 user + 1 design + 1 storage object  -> {"ok":true,"assetsRemoved":1,"designsRemoved":1}
auth.users afterwards                        -> 0
storage.objects afterwards                   -> 0
tombstone written + completed                -> yes
deletion_pending('RESURRECT@example.invalid')-> true   (case-insensitive)
deletion_pending('someone@else.invalid')     -> false
```

Probe rows were deleted afterwards; production still holds only its 2 real
users and 2 real designs.

### Gateway configuration was also non-functional

Two defects in `wrangler.toml`, either of which alone would stop previews:

- **No `[ai]` binding.** `providers.js` throws `503 model_unavailable` without
  `env.AI`, so both the image and vision routes were dead code.
- **`SUPABASE_PUBLISHABLE_KEY` was never declared.** `config.js` requires it and
  throws `misconfigured` before reaching any handler, so *every* request would
  have failed.

Both fixed, and `gateway/test/config.test.mjs` now asserts the committed
`wrangler.toml` actually satisfies the config loader, that the AI binding
exists, and that no real secret is committed as a plain var.

**What is still missing for full compliance:** Apple also expects deletion to be
initiable from a **web** page, not only in-app. That page does not exist yet.

#### Contact — still not shippable

`support@ntoma.example` is a reserved documentation domain (RFC 2606). Mail sent
to it is discarded. That is a dead end for users and a Guideline 1.5 risk.

The app no longer pretends otherwise: `SUPPORT_PUBLISHED` is `false` whenever
the address ends in `.example`/`.invalid`, and the support screen says
**"No support inbox is published yet. This build is not release-ready."**
A test asserts a placeholder is never advertised as live.

**To ship:** replace `SUPPORT_EMAIL` in `app/src/ui/views-library.js` with a real,
monitored address (and a web deletion URL). Until then this is a launch blocker,
and it is recorded as one rather than papered over.

---

## "Make it feel like iOS on Android"

Implemented as a stylesheet (`app/src/styles/ios.css`), not a native rewrite.
The React-free, vanilla-JS app keeps one codebase; what changed is the design
language.

| iOS convention | What was done |
|---|---|
| SF Pro type metrics | `-apple-system` first, then Segoe/Roboto. Serif headings retired — iOS does not use serifs for UI |
| 34pt large title | `h1` at 2rem, 700 weight, −0.024em tracking |
| Grouped inset lists | `.ios-list` with 0.5px dividers inset 16px from the left |
| Filled text fields, 10px radius | Fields lost their borders and gained the iOS fill |
| 51×31 switches | Switch metrics matched to Apple's |
| Translucent bars | `backdrop-filter: saturate(180%) blur(20px)` on the nav bar |
| Spring sheets with a grabber | Notification panel is now a sheet sliding up |
| Horizontal push transition | Pages slide sideways, not up |
| 44pt touch targets | Preserved throughout |

**Deliberate deviation:** the curved icon-only nav bar was **kept**, not replaced
with a stock iOS tab bar. A standard iOS tab bar requires labels under the
icons, which contradicts the earlier explicit instruction that the bar carry no
text. A floating translucent bar is also close to where iOS itself has moved, so
the two requirements are reconcilable — only the materials changed.

**Not done:** true native gestures (interactive swipe-back, rubber-band
scrolling) cannot be reproduced faithfully in a PWA. The transition looks like
iOS; it does not feel identical under the thumb. Saying otherwise would be a
lie.

## "Is the APK fully native?"

**No. There is no APK at all.**

This is a **Progressive Web App**: HTML, CSS and JavaScript in `dist/`, installable
through the browser. It is not a native Android app, and no APK has been built.

| | PWA (what exists) | APK via Capacitor (would exist) |
|---|---|---|
| Install | "Add to Home Screen" from the browser | Sideload / Play Store |
| Runtime | The system WebView | The same WebView, wrapped |
| Still native? | No | No — it is a WebView shell, not native widgets |
| Needs Play Console | No | Yes, plus a signing key |
| Can be tested in an emulator | Not via APK | Yes |

Adding Capacitor would produce an installable APK, and it is the right move for
Play Store distribution. It would **not** make the app native — it would wrap
the same web code in a WebView. That is a normal, honest choice for this kind of
product, but it is a different claim from "native", and no emulator was
available here to test one.

Also required before any Play Store listing: a real support address and web
deletion page (above), a privacy policy URL, and a data-safety declaration.
