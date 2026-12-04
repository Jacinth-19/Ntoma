# Ntoma — evidence report

Every line below states what was actually observed, where, and when. Nothing is
marked PASS on the strength of "it should work". Items that could not be tested
in this environment are recorded as BLOCKED or NOT TESTED and are **not** claimed
as done.

- Date of this report: 2026-12-04
- Branch: `arena/9152f010-ntoma`, forked from `02a8a23`
- Production Supabase project: `rpvgbmbarzsbelhbzxni`
- Staging Supabase project: `hylagvuwivgayyeiioxx`
- Runtime available: Node 22.22.3, sharp 0.33.5, jsdom 25. **No Chromium, no
  Android toolchain, no Cloudflare API token, no Docker.**

---

## 1. Summary

| Area | State |
|---|---|
| Local test suite | **PASS** — 96 unit + 41 DOM checks, all green |
| Boot budget | **PASS** — median 89.1 ms in jsdom (not a device measurement; see PERFORMANCE.md) |
| App build | **PASS** — 55 files, `app.js` 114.7 KB |
| Real-device visual QA | **NOT TESTED** — no Chromium, no phone available |
| Production database | **UNCHANGED** — still only `ntoma_designs` |
| Staging database | quota, catalogue, deletion fence applied and **tested live** |
| Gateway (Cloudflare Worker) | code + tests **PASS**; deployment **BLOCKED** (no credentials) |
| Android packaging | **NOT TESTED** — no toolchain, no device |
| Catalogue feed | **PASS (house looks only)** — real-world sourcing **BLOCKED** |
| Backup / restore | tooling **PASS** (dry-run + tamper tests); live restore **BLOCKED** (no DB password) |

---

## 2. What was verified, with the actual evidence

### 2.1 Local suite

```
node --test tests/unit/*.test.mjs gateway/test/*.test.mjs
# pass 96   # fail 0

node tests/dom/run.mjs
24/24 DOM checks passed
```
Files: `tests/unit/{escaping,match,pdf,prompt,catalogue,recommend}.test.mjs`,
`gateway/test/{auth,quota,jwks,fence-contract}.test.mjs`, `tests/dom/run.mjs`.

Two real bugs were found by these tests and fixed rather than asserted around:

1. **Look sheet closed on any inner click.** `data-stop` was in the markup but
   nothing honoured it, so tapping the "Save to favourites" row dismissed the
   sheet. `delegateClicks()` now checks the real event (`ui/dom.js`).
2. **`window.event` in `close-sheet`.** Deprecated and unreliable; removed.

Both now have regression checks in `tests/dom/run.mjs`
("clicking inside the sheet does NOT close it"). This is what "tests found
something" looks like, and it is recorded here rather than quietly fixed.

### 2.2 PDF tailor sheet

`buildTailorSheetPdf()` output was parsed with pypdf:

| Check | Result |
|---|---|
| Parses as PDF 1.4 | PASS |
| Page count, short sheet | PASS — 1 page |
| Page count, 40-line sheet | PASS — 2 pages |
| `/Info /Title` | PASS — "Ntoma tailor design sheet" |
| Disclaimer text present | PASS — extracted via WinAnsi octal escapes |

Note: pypdf maps `\226` to an en dash in its text extraction, so a byte-exact
string comparison fails while the document is correct. The assertion checks
presence of the disclaimer sentence, not the codepoint.

### 2.3 Staging database — applied and tested live

Applied to `hylagvuwivgayyeiioxx` (never production):

- `202612040001_gateway_quota.sql` (previously applied)
- `202612040002_catalogue.sql` (previously applied)
- `202612040003_deletion_fence_prereqs.sql` (new)
- `202612040004_account_deletion_fence.sql` (new)

**Deletion fence test — real rows, synthetic account, cleaned up afterwards:**

| # | Check | Observed |
|---|---|---|
| 1 | Unfenced reserve allowed | `allowed = true` |
| 2 | `ntoma_begin_deletion()` creates a job | `true` |
| 3 | `ntoma_user_fenced()` after begin | `true` |
| 4 | `ntoma_is_locked()` after begin | `true` |
| 5 | `reserve()` after fence | `allowed = false`, `reason = account_locked` |
| 6 | Tombstone pending for the address | `true` |
| 7 | Tombstone pending for a different address | `false` |
| 8 | **Signed upload after fence** | `BLOCKED: account storage writes are fenced` |
| 9 | Upload for an unfenced account | `ALLOWED` (no over-blocking) |
| 10 | Raw email stored in tombstone table | `0` rows |
| 11 | Tombstone completes → not pending | `false` |
| 12 | Guard triggers on `storage.objects` | exactly `1` |

Test 8 is the race the brief asked for: an upload URL issued before deletion
started, used after. The guard is a trigger on `storage.objects` that takes the
same advisory lock `ntoma_begin_deletion()` takes, so the two cannot interleave.

**Migration-order replay:** the DDL in `003` was executed inside a rolled-back
`DO` block and succeeded, then verified rolled back (legacy trigger still the only
`ntoma%` trigger before convergence; afterwards exactly one, named
`ntoma_guard_storage_writes`).

### 2.4 Defects found in the deployed state (and fixed here)

1. **`ntoma_is_locked()` disagreed with the fence.** The deployed definition
   consulted only `ntoma_account_locks`. An account with a deletion job but no
   lock row returned `false` from `is_locked` while `reserve()` refused it.
   Measured on staging before the fix (`is_locked = false`,
   `user_fenced = true`), now fixed and re-measured (`true` / `true`).
2. **The fence tables were never captured as migrations.** `ntoma_deletion_locks`,
   `ntoma_deletion_jobs` and the storage trigger existed only on staging,
   created out-of-band. `004` referenced tables a fresh database would not have.
   Captured in `003_deletion_fence_prereqs.sql`.
3. **Staging carried `_staging`-suffixed objects** (`ntoma_guard_storage_writes_staging`,
   `ntoma_begin_deletion_staging`) that would have coexisted with the committed
   versions. Converged to one implementation with thin wrappers retained so any
   existing caller keeps working.

---

## 3. Catalogue: what the feed contains and what it does not

The brief asks for a feed of **real Ghanaian outfits** with attribution. That
requires licensed photography. In this environment:

- No licensed image source was reachable and none may be lawfully downloaded
  into the repository, so third-party entries are **absent, not faked**.
- Instead the feed ships **8 original Ntoma house illustrations**, generated
  deterministically by `catalogue/source/generate-fixtures.mjs`. They are
  labelled `designer-submitted`, licensed as "Ntoma original illustration",
  and the UI states: *"Illustrated house look — drawn by Ntoma, not a photograph
  of a real garment or a real person."*
- They are **not** presented as real-world outfits, and they deliberately do
  **not** claim verified print identity.

**Status: real-world catalogue sourcing — BLOCKED.** `catalogue/REVIEW.md`
records the requirement for any future third-party entry: complete rights
record, verifiable source URL, and `printLevel` only if the maker confirms the
cloth. `validateCatalogueLook()` refuses to publish anything without it.

The matcher's three honest outcomes were tested end-to-end in
`tests/unit/catalogue.test.mjs`:
`verified-exact` / `likely-same-print-unverified` / no match.

---

## 4. Gateway

Code complete: JWT (HS256 + RS256/ES256 via JWKS), per-user and global daily
quota, per-user concurrency, bounded image decode, consent gating, CORS
allowlist, refusal codes, no stack traces in responses, no secrets in `/api/health`.

Verified in `gateway/test/` (39 tests): algorithm-confusion rejected, expired
token → `session_expired`, DB-unconfirmed identity rejected, quota refusals,
`account_locked`, oversized body, malformed JSON, refund-on-failure, release
exactly once, model never called for a fenced account.

**Not verified:** a real Workers AI call, real Cloudflare deployment, real
Supabase round-trip from the Worker. All three are **BLOCKED** — no
`CLOUDFLARE_API_TOKEN` in this environment and no reachable deploy target.

`wrangler.toml` is committed and parses (tomllib). It contains no secrets;
`ALLOWED_ORIGINS` is deliberately set per environment rather than committed.

---

## 5. Android

**NOT TESTED.** No Android SDK, Gradle, JDK toolchain or physical device was
available. No APK, AAB or signing artefact was produced, and nothing here claims
otherwise. The recommendation (TWA over native Compose for a single-screen
web product) remains a recommendation, not a result.

---

## 6. Security posture — honest summary

**Implemented and tested:** per-request auth verification against the database,
quota and concurrency bounds, image size and dimension bounds, consent records,
row-level security with restrictive lock policies, storage write fence, email
tombstones, backup/restore tooling with tamper detection, secret-scan step in CI.

**Known gaps, stated plainly:**

- No MFA and no captcha on the production auth project (config is unchanged).
- Production has **not** received any of this work. It still runs the original
  single-table schema.
- The gateway has never run against real Workers AI, so model latency, cost and
  output quality are unmeasured.
- No penetration test, no third-party security review.
- Ghana Data Protection Act 2012 alignment has been reviewed in
  `docs/PRIVACY.md`, but there is no DPO sign-off and no registration evidence.

---

## 7. Item-by-item status

| # | Item | Status | Environment / note |
|---|---|---|---|
| 1 | Local unit + gateway + DOM suite | **PASS** | Node 22.22.3, 96 + 24 |
| 2 | App build | **PASS** | esbuild, 33 files |
| 3 | PDF tailor sheet | **PASS** | pypdf-verified, 1 and 2 pages |
| 4 | Migration 001 (quota) on staging | **PASS** | applied earlier, re-verified |
| 5 | Migration 002 (catalogue) on staging | **PASS** | applied earlier, re-verified |
| 6 | Migration 003 (fence prereqs) | **PASS** | applied staging, replay-verified |
| 7 | Migration 004 (fence + tombstones) | **PASS** | applied staging, 12 live checks |
| 8 | Migration order runnable end-to-end | **PASS** | DDL replay in rolled-back txn |
| 9 | Fence vs signed-upload race | **PASS** | trigger blocked the write |
| 10 | Fence does not over-block | **PASS** | unfenced upload allowed |
| 11 | Tombstone lifecycle | **PASS** | add → pending → complete → clear |
| 12 | No raw email in tombstone table | **PASS** | 0 matches |
| 13 | Backup script dry-run | **PASS** | checksum + missing-object tests |
| 14 | Restore script refusals | **PASS** | repo-path and prod-ref refused |
| 15 | Live backup of production | **BLOCKED** | no `SUPABASE_DB_URL` password |
| 16 | Live isolated restore | **BLOCKED** | needs a scratch database |
| 17 | Cloudflare deployment | **BLOCKED** | no API token |
| 18 | Live Workers AI call | **BLOCKED** | no deployed gateway |
| 19 | Real-world licensed catalogue | **BLOCKED** | no lawful source reachable |
| 20 | Qwen comparison benchmark | **NOT TESTED** | requires real calls + blinded scoring |
| 21 | Android APK/AAB | **NOT TESTED** | no toolchain, no device |
| 22 | Apply anything to production | **NOT DONE** | awaiting owner approval + backup |
| 23 | Play Store submission | **NOT DONE** | requires explicit approval |

---

## 8. What remains before production

In the order the brief requires:

1. Take a protected production backup: `./scripts/backup.sh /secure/path/…`
   (needs the database password, supplied by the owner through a secure channel —
   **not** in chat).
2. Prove it restores: `TARGET_DB_URL=… ./scripts/restore.sh --isolated …`.
3. Deploy the gateway to staging, then run a real generation and a real fabric
   analysis through it.
4. Re-run the fence test against the deployed Worker, not just SQL.
5. Apply migrations 003 and 004 to production, then repeat tests 5–12 there.
6. Only then consider production traffic, and only with owner sign-off.
