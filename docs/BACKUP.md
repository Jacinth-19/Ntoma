# Backup and restore

Policy: **no production migration, deletion, access change or deployment change
happens until a protected backup exists and a restore has been proven.**

A backup that has never been restored is a hope, not a backup. `restore.sh`
therefore has a `--dry-run` mode (integrity only, always safe) and an
`--isolated` mode (actually restores into a scratch database).

## What is protected

- `public.ntoma_designs` — customer designs (JSONB)
- `public.ntoma_gateway_quota`, `ntoma_ai_usage*` — counters
- `public.ntoma_catalogue`, `ntoma_look_likes`
- `public.ntoma_account_locks`, `ntoma_deletion_*`, `ntoma_account_tombstones`
- `auth.users` and related auth tables (via pg_dump of the `auth` schema)
- every object in the private storage bucket `ntoma-private`, with SHA-256

## Taking one

Secrets come from the environment. Never paste the database password into chat.

```bash
export SUPABASE_DB_URL='postgresql://postgres.rpvgbmbarzsbelhbzxni@…'   # keep private
export SUPABASE_SERVICE_ROLE_KEY='…'                                    # keep private
./scripts/backup.sh /secure/offsite/ntoma-$(date +%F)
```

The script **refuses to write inside the repository**. Choose storage outside
Git — an encrypted volume, or an object store with versioning and restricted
access. Treat the output directory as containing personal data: it holds
customer designs and account records.

Output:

```
db.dump                  logical dump (custom format)
db.toc                   table of contents
meta/row-counts.tsv      per-table counts, used to prove a restore
meta/storage-manifest.tsv  name, expected size, actual size, sha256 per object
meta/manifest.txt        project, bucket, timestamp, dump checksum
SHA256SUMS               checksums for the above
```

## Proving it restores

Step 1 — integrity, safe anywhere:

```bash
./scripts/restore.sh --dry-run /secure/offsite/ntoma-2026-12-04
```

This verifies every checksum, that `pg_restore` can read the archive, that the
storage object count matches the manifest, and that every object exists on disk
with the recorded SHA-256. It prints plainly that a restore has **not** been
executed.

Step 2 — a real restore into a throwaway database:

```bash
export TARGET_DB_URL='postgresql://…@<scratch-project-or-local-postgres>/postgres'
./scripts/restore.sh --isolated /secure/offsite/ntoma-2026-12-04
```

The script refuses if `TARGET_DB_URL` contains the production project ref. A
scratch Supabase project, a Supabase database branch, or a local Postgres all
work. It then compares row counts against the backup and fails loudly on any
mismatch.

Record the date, target and result in `docs/REPORT.md`.

## Retention

Proposed, not yet enforced anywhere: keep 7 daily, 4 weekly and 12 monthly
copies, and keep the copy taken immediately before any production change until
that change is confirmed stable. Enforce this with the storage provider's
lifecycle rules rather than a cron job in this repository.

## Restore drills

A restore must be exercised at least quarterly, and always before a change that
can destroy data. A drill that has not happened is recorded as BLOCKED, not as
PASS.

## Current status

| Step | Status | Why |
|---|---|---|
| Tooling written | PASS | `scripts/backup.sh`, `scripts/restore.sh` |
| Dry-run integrity checks | PASS | tested with valid, tampered and incomplete fixtures |
| Refusals (repo path, prod ref) | PASS | both refused correctly |
| Live production backup | **BLOCKED** | requires the database password, which must come from the owner |
| Live isolated restore | **BLOCKED** | requires a scratch database |
