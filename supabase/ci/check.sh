#!/usr/bin/env bash
# Apply schema.sql twice (it must be safe to re-run) to a scratch database with Supabase's auth parts
# stubbed, then try to break its row rules. Uses the PostgreSQL server that psql reaches by default
# (PGHOST, PGUSER, PGPASSWORD). The scratch database is dropped afterwards, pass or fail.
set -euo pipefail
cd "$(dirname "$0")/.."
DB="shilov_linear_algebra_check_$$"
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
for f in ci/auth-stub.sql schema.sql schema.sql ci/rls-test.sql; do
  psql -q -X -v ON_ERROR_STOP=1 -d "$DB" -c 'set client_min_messages = warning' -f "$f" > /dev/null
done
echo "db-check: schema applies twice, and the row rules hold"
