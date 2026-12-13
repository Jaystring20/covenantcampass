#!/usr/bin/env bash
# Runs migration 0009 twice (to prove it is safe to re-run) and then the access-rule checks.
# Needs a local Postgres 16 on port 55432 (socket dir /tmp/claude-pg16), owned by a non-root user.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$HERE/../../.."
P="psql -h /tmp/claude-pg16 -p 55432 -U postgres -v ON_ERROR_STOP=1 -q"
$P -d postgres -c "DROP DATABASE IF EXISTS libtest;" -c "CREATE DATABASE libtest;"
$P -d libtest -f "$HERE/stubs.sql"
$P -d libtest -f "$ROOT/drizzle/migrations/0009_learning_library.sql"
$P -d libtest -f "$ROOT/drizzle/migrations/0009_learning_library.sql"
echo "migration applied twice: ok"
$P -d libtest -f "$HERE/rls.sql"
