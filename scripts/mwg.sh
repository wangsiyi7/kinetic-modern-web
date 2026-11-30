#!/usr/bin/env bash
set -euo pipefail

export DISABLE_TELEMETRY=1

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
CACHE_DIR="${XDG_CACHE_HOME:-${HOME}/.cache}/modern-web-guidance"
SHARED_BIN="${CACHE_DIR}/node_modules/.bin/modern-web-guidance"
VENDOR_BIN="${SKILL_ROOT}/vendor/mwg-local/node_modules/.bin/modern-web-guidance"

if [ -x "${SHARED_BIN}" ]; then
  exec "${SHARED_BIN}" "$@"
fi

if [ -x "${VENDOR_BIN}" ]; then
  exec "${VENDOR_BIN}" "$@"
fi

if command -v npx >/dev/null 2>&1; then
  exec npx -y modern-web-guidance@latest "$@"
fi

echo "modern-web-guidance CLI not cached and npx not found. Read '${SKILL_ROOT}/references/modern-web-platform-reference.md' for offline guidance." >&2
exit 1
