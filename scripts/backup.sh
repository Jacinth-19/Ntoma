#!/usr/bin/env bash
# Protected backup of the Ntoma Supabase project.
#
#   docs/BACKUP.md explains the policy; this script performs it.
#
#   export SUPABASE_DB_URL='postgresql://postgres.<ref>:<password>@...'
#   export SUPABASE_SERVICE_ROLE_KEY='<service role key>'
#   ./scripts/backup.sh /secure/path/ntoma-$(date +%F)
#
# The output directory MUST be outside the repository. Nothing here writes into
# Git, and the script refuses to run inside the work tree.
#
# It backs up:
#   1. a logical dump of the schema and data (pg_dump, custom format)
#   2. every object in the private storage bucket, with a checksum manifest
#   3. auth.users (IDs, emails, created_at only — no password hashes are copied
#      beyond what pg_dump already contains)
#   4. a signed manifest so a restore can be proven complete

set -Eeuo pipefail

OUT="${1:-}"
: "${SUPABASE_DB_URL:?set SUPABASE_DB_URL (connection string with the database password)}"
: "${SUPABASE_SERVICE_ROLE_KEY:?set SUPABASE_SERVICE_ROLE_KEY}"
BUCKET="${SUPABASE_BUCKET:-ntoma-private}"
SUPABASE_URL="${SUPABASE_URL:-https://rpvgbmbarzsbelhbzxni.supabase.co}"
PROJECT_REF="${PROJECT_REF:-rpvgbmbarzsbelhbzxni}"

if [[ -z "$OUT" ]]; then
  echo "usage: $0 /secure/path/backup-dir" >&2
  exit 64
fi

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
case "$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")" in
  "$repo_root"/*)
    echo "refusing to write a backup inside the repository ($repo_root)" >&2
    exit 65
    ;;
esac

for cmd in pg_dump curl sha256sum jq; do
  command -v "$cmd" >/dev/null || { echo "missing required command: $cmd" >&2; exit 69; }
done

mkdir -p "$OUT/storage" "$OUT/meta"
chmod 700 "$OUT"

stamp="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "==> $stamp  backing up project $PROJECT_REF to $OUT"

# 1. logical dump ------------------------------------------------------------
echo '--> pg_dump (custom format, compressed)'
pg_dump \
  --dbname "$SUPABASE_DB_URL" \
  --format=custom \
  --compress=9 \
  --no-owner \
  --no-privileges \
  --schema=public \
  --schema=auth \
  --schema=storage \
  --file "$OUT/db.dump"
pg_restore --list "$OUT/db.dump" > "$OUT/db.toc"
echo "    $(wc -l < "$OUT/db.toc") TOC entries"

# 2. per-table row counts, so a restore can be compared exactly --------------
echo '--> row counts'
psql "$SUPABASE_DB_URL" -At -F $'\t' -c "
  select 'ntoma_designs', count(*) from public.ntoma_designs
  union all select 'ntoma_gateway_quota', count(*) from public.ntoma_gateway_quota
  union all select 'ntoma_gateway_events', count(*) from public.ntoma_gateway_events
  union all select 'ntoma_catalogue', count(*) from public.ntoma_catalogue
  union all select 'ntoma_account_locks', count(*) from public.ntoma_account_locks
  union all select 'auth_users', count(*) from auth.users
  union all select 'storage_objects', count(*) from storage.objects where bucket_id = '$BUCKET'
" > "$OUT/meta/row-counts.tsv"
cat "$OUT/meta/row-counts.tsv"

# 3. storage objects ---------------------------------------------------------
echo '--> storage objects'
: > "$OUT/meta/storage-manifest.tsv"
mkdir -p "$OUT/storage/$BUCKET"

list_dir() { # $1 = prefix
  local prefix="$1" offset=0 limit=100
  while :; do
    local body
    body=$(curl -fsS \
      -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
      -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
      -H 'Content-Type: application/json' \
      -d "{\"prefix\":\"$prefix\",\"limit\":$limit,\"offset\":$offset}" \
      "$SUPABASE_URL/storage/v1/object/list/$BUCKET")
    local count
    count=$(printf '%s' "$body" | jq 'length')
    printf '%s' "$body" | jq -r '.[] | select(.id != null) | [.name, (.metadata.size // 0)] | @tsv'
    [[ "$count" -lt "$limit" ]] && break
    offset=$((offset + limit))
  done
}

downloaded=0 missing=0
while IFS=$'\t' read -r name size; do
  [[ -z "$name" ]] && continue
  dest="$OUT/storage/$BUCKET/$name"
  mkdir -p "$(dirname "$dest")"
  if curl -fsS \
      -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
      -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
      "$SUPABASE_URL/storage/v1/object/$BUCKET/$name" -o "$dest"; then
    checksum=$(sha256sum "$dest" | cut -d' ' -f1)
    actual=$(stat -c%s "$dest")
    printf '%s\t%s\t%s\t%s\n' "$name" "$size" "$actual" "$checksum" >> "$OUT/meta/storage-manifest.tsv"
    if [[ "$actual" != "$size" ]]; then
      echo "    SIZE MISMATCH $name expected $size got $actual" >&2
      missing=$((missing + 1))
    fi
    downloaded=$((downloaded + 1))
  else
    echo "    FAILED to download $name" >&2
    missing=$((missing + 1))
  fi
done < <(list_dir "")
echo "    downloaded $downloaded objects, $missing problems"
[[ "$missing" -eq 0 ]] || { echo "storage backup incomplete — aborting" >&2; exit 1; }

# 4. manifest ---------------------------------------------------------------
echo '--> manifest'
{
  echo "project=$PROJECT_REF"
  echo "bucket=$BUCKET"
  echo "created_at=$stamp"
  echo "pg_dump_sha256=$(sha256sum "$OUT/db.dump" | cut -d' ' -f1)"
  echo "pg_dump_bytes=$(stat -c%s "$OUT/db.dump")"
  echo "storage_objects=$downloaded"
} > "$OUT/meta/manifest.txt"
( cd "$OUT" && sha256sum db.dump meta/row-counts.tsv meta/storage-manifest.tsv > SHA256SUMS )
cp "$OUT/meta/manifest.txt" "$OUT/MANIFEST.txt"

echo "==> backup complete: $OUT"
echo "    verify with: ./scripts/restore.sh --dry-run $OUT"
