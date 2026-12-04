#!/usr/bin/env bash
# Restore verification for the Ntoma backup.
#
#   ./scripts/restore.sh --dry-run  /secure/path/backup   # verify integrity only
#   ./scripts/restore.sh --isolated /secure/path/backup   # restore into a scratch DB
#
# --dry-run checks the manifest, checksums and row-count file without touching a
# database. --isolated requires TARGET_DB_URL pointing at a throwaway database
# (a Supabase branch, a local Postgres, or a scratch project) and refuses to run
# against the production project ref. This is what "tested restore" means here:
# a restore that has never been executed is not evidence.

set -Eeuo pipefail

MODE="${1:-}"
SRC="${2:-}"
PROD_REF="${PROD_REF:-rpvgbmbarzsbelhbzxni}"

case "$MODE" in
  --dry-run|--isolated) ;;
  *) echo "usage: $0 --dry-run|--isolated /secure/path/backup" >&2; exit 64 ;;
esac
[[ -d "$SRC" ]] || { echo "backup directory not found: $SRC" >&2; exit 66; }

cd "$SRC"

echo '==> 1. manifest and checksums'
[[ -f MANIFEST.txt ]] || { echo 'MANIFEST.txt missing' >&2; exit 1; }
cat MANIFEST.txt
sha256sum -c SHA256SUMS

expected_dump=$(grep '^pg_dump_sha256=' MANIFEST.txt | cut -d= -f2)
actual_dump=$(sha256sum db.dump | cut -d' ' -f1)
[[ "$expected_dump" == "$actual_dump" ]] || { echo 'db.dump checksum does not match manifest' >&2; exit 1; }
echo '    dump checksum matches manifest'

echo '==> 2. TOC readable'
pg_restore --list db.dump > /dev/null
echo '    pg_restore can read the archive'

echo '==> 3. storage completeness'
objects=$(grep -c . meta/storage-manifest.tsv || true)
expected=$(grep '^storage_objects=' MANIFEST.txt | cut -d= -f2)
[[ "$objects" == "$expected" ]] || { echo "manifest lists $expected objects but $objects are recorded" >&2; exit 1; }
while IFS=$'\t' read -r name _size _actual checksum; do
  [[ -z "$name" ]] && continue
  file="storage/${BUCKET:-ntoma-private}/$name"
  [[ -f "$file" ]] || { echo "missing object $name" >&2; exit 1; }
  echo "$checksum  $file" | sha256sum -c --quiet - || { echo "checksum mismatch for $name" >&2; exit 1; }
done < meta/storage-manifest.tsv
echo "    $objects objects verified"

if [[ "$MODE" == "--dry-run" ]]; then
  echo '==> dry run complete — backup is self-consistent'
  echo '    A restore has NOT been executed. Run --isolated against a scratch database to prove it restores.'
  exit 0
fi

: "${TARGET_DB_URL:?set TARGET_DB_URL to a throwaway database, not production}"
if [[ "$TARGET_DB_URL" == *"$PROD_REF"* ]]; then
  echo "refusing: TARGET_DB_URL points at the production project ($PROD_REF)" >&2
  exit 65
fi

echo '==> 4. restore into scratch database'
# --clean --if-exists so repeat runs are idempotent.
pg_restore \
  --dbname "$TARGET_DB_URL" \
  --clean --if-exists \
  --no-owner --no-privileges \
  --exit-on-error \
  db.dump
echo '    pg_restore finished with no errors'

echo '==> 5. compare row counts against the backup'
psql "$TARGET_DB_URL" -At -F $'\t' -c "
  select 'ntoma_designs', count(*) from public.ntoma_designs
  union all select 'ntoma_gateway_quota', count(*) from public.ntoma_gateway_quota
  union all select 'ntoma_gateway_events', count(*) from public.ntoma_gateway_events
  union all select 'ntoma_catalogue', count(*) from public.ntoma_catalogue
  union all select 'ntoma_account_locks', count(*) from public.ntoma_account_locks
  union all select 'auth_users', count(*) from auth.users
" > /tmp/restored-counts.tsv

# storage.objects lives in the storage schema; restore may not recreate it, so
# compare only the tables the application owns.
if diff <(head -6 meta/row-counts.tsv) <(cat /tmp/restored-counts.tsv); then
  echo '    row counts match the backup'
else
  echo '    ROW COUNT MISMATCH — restore is not equivalent' >&2
  exit 1
fi

echo '==> restore verified. Record this run in docs/REPORT.md with the date and target.'
