#!/usr/bin/env bash
set -euo pipefail

export DISABLE_TELEMETRY=1

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
CACHE_DIR="${XDG_CACHE_HOME:-${HOME}/.cache}/modern-web-guidance"
PROJECT_ROOT="${1:-}"

copy_skill_clean() {
  local src="$1"
  local dst="$2"
  mkdir -p "${dst}"
  (cd "${src}" && tar --exclude='.git' --exclude='node_modules' --exclude='vendor' -cf - .) | (cd "${dst}" && tar -xf -)
}

echo "[01/04] Preparing Kinetic Modern Web bundle from: ${SKILL_ROOT}"

if command -v npm >/dev/null 2>&1; then
  mkdir -p "${CACHE_DIR}"
  if [ ! -f "${CACHE_DIR}/package.json" ]; then
    echo '{"name":"mwg-local-cache","private":true}' > "${CACHE_DIR}/package.json"
  fi
  echo "  -> Caching modern-web-guidance@latest in shared cache: ${CACHE_DIR}"
  (cd "${CACHE_DIR}" && npm install modern-web-guidance@latest --no-fund --no-audit)
else
  echo "  [WARN] npm not detected (Node.js >= 22 recommended for CLI search). Offline references remain active."
fi

echo "[02/04] Syncing kinetic-modern-web into AI Coding Agent skill folders..."
AGENT_ROOTS=(
  "${HOME}/.gemini/config/skills"
  "${HOME}/.claude/skills"
  "${HOME}/.codex/skills"
  "${HOME}/.agents/skills"
  "${HOME}/.gemini/skills"
  "${HOME}/.cursor/skills"
)

for root in "${AGENT_ROOTS[@]}"; do
  target="${root}/kinetic-modern-web"
  if [ -d "${root}" ] || [ "${root}" = "${HOME}/.gemini/config/skills" ]; then
    mkdir -p "${root}"
    if [ "${target}" = "${SKILL_ROOT}" ]; then
      echo "  [SKIP] Already running from target -> ${target}"
      continue
    fi
    rm -rf "${target}"
    copy_skill_clean "${SKILL_ROOT}" "${target}"
    echo "  [OK] Installed -> ${target}"
  fi
done

echo "[03/04] Deploying Antigravity global rule (~/.gemini/config/rules/)..."
BUNDLED_RULE="${SKILL_ROOT}/rules/kinetic-modern-web-design.md"
if [ -f "${BUNDLED_RULE}" ]; then
  mkdir -p "${HOME}/.gemini/config/rules"
  cp "${BUNDLED_RULE}" "${HOME}/.gemini/config/rules/kinetic-modern-web-design.md"
  echo "  [OK] Global rule active -> ${HOME}/.gemini/config/rules/kinetic-modern-web-design.md"
fi

if [ -n "${PROJECT_ROOT}" ] && [ -d "${PROJECT_ROOT}" ]; then
  echo "[04/04] Wiring project-level Cursor .mdc & .agents skill into: ${PROJECT_ROOT}"
  mkdir -p "${PROJECT_ROOT}/.cursor/rules" "${PROJECT_ROOT}/.agents/skills"
  cp "${SKILL_ROOT}/adapters/cursor-kinetic-modern-web.mdc" "${PROJECT_ROOT}/.cursor/rules/kinetic-modern-web.mdc"
  proj_target="${PROJECT_ROOT}/.agents/skills/kinetic-modern-web"
  if [ "${proj_target}" != "${SKILL_ROOT}" ]; then
    rm -rf "${proj_target}"
    copy_skill_clean "${SKILL_ROOT}" "${proj_target}"
  fi
  echo "  [OK] Project wired -> ${PROJECT_ROOT}"
else
  echo "[04/04] Tip: Run './scripts/localize-and-install.sh /path/to/project' to also add .cursor/rules to a specific repo."
fi

echo "Done! kinetic-modern-web v1.2 is localized and active across your AI toolchain."
