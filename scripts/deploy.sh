#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

load_env() {
  local env_file="$ROOT/server/.env"
  if [[ ! -f "$env_file" ]]; then
    echo "WARN: server/.env not found — copy server/.env.example and set JWT_SECRET"
    return 0
  fi

  # Do not `source` .env: secrets often contain (, ), $, ` and break bash.
  local line trimmed key val
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    trimmed="${line#"${line%%[![:space:]]*}"}"
    [[ -z "$trimmed" || "$trimmed" == \#* ]] && continue
    if [[ "$trimmed" == export[[:space:]]* ]]; then
      trimmed="${trimmed#export}"
      trimmed="${trimmed#"${trimmed%%[![:space:]]*}"}"
    fi
    [[ "$trimmed" == *=* ]] || continue
    key="${trimmed%%=*}"
    val="${trimmed#*=}"
    key="${key%"${key##*[![:space:]]}"}"
    key="${key#"${key%%[![:space:]]*}"}"
    [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || continue
    case "$key" in
      PATH|IFS|BASH_ENV|ENV|LD_PRELOAD|LD_LIBRARY_PATH|SHELLOPTS|BASHOPTS|CDPATH|GLOBIGNORE|PROMPT_COMMAND|PS1|PS4|NODE_OPTIONS|NODE_PATH)
        echo "WARN: пропускаю зарезервированную переменную $key из server/.env" >&2
        continue
        ;;
    esac
    val="${val#"${val%%[![:space:]]*}"}"
    val="${val%"${val##*[![:space:]]}"}"
    if [[ ${#val} -ge 2 ]]; then
      if [[ "$val" == \"*\" ]]; then
        val="${val:1:${#val}-2}"
      elif [[ "$val" == \'*\' ]]; then
        val="${val:1:${#val}-2}"
      fi
    fi
    printf -v "$key" '%s' "$val"
    export "$key"
  done <"$env_file"

  echo "==> loaded server/.env"
}

require_jwt_secret() {
  local secret="${JWT_SECRET:-}"
  if [[ -z "$secret" ]]; then
    echo "ERROR: JWT_SECRET is empty in server/.env"
    echo "  cp server/.env.example server/.env && nano server/.env"
    exit 1
  fi
  if [[ ${#secret} -lt 32 ]]; then
    echo "ERROR: JWT_SECRET is too short (${#secret} chars, need at least 32)"
    echo "  Generate: openssl rand -base64 48"
    echo "  Then paste into server/.env: JWT_SECRET=..."
    exit 1
  fi
  case "$secret" in
    change-me-in-production|mafia-dev-secret-change-in-production)
      echo "ERROR: JWT_SECRET must not use the default placeholder value"
      exit 1
      ;;
  esac
}

require_cors_origin() {
  local cors="${CORS_ORIGIN:-}"
  if [[ -z "$cors" ]]; then
    echo "ERROR: CORS_ORIGIN is empty in server/.env"
    echo "  Add your public site URL, e.g.:"
    echo "  CORS_ORIGIN=https://your-domain.ru"
    exit 1
  fi
}

load_env
export NODE_ENV="${NODE_ENV:-production}"
require_jwt_secret
require_cors_origin

npm_install_build_deps() {
  # NODE_ENV=production skips devDependencies; tsc/vite/typescript live there.
  npm install --include=dev
}

sync_git() {
  echo "==> git sync"
  git fetch origin
  local branch upstream
  branch="$(git rev-parse --abbrev-ref HEAD)"
  upstream="origin/${branch}"

  if ! git rev-parse --verify "$upstream" >/dev/null 2>&1; then
    echo "ERROR: remote branch $upstream not found"
    exit 1
  fi

  if ! git diff --quiet || ! git diff --cached --quiet; then
    echo "WARN: local changes to tracked files will be discarded"
    echo "      (server/.env, data/, uploads/ are not in git and stay untouched)"
  fi

  git reset --hard "$upstream"
}

sync_git

echo "==> build client"
cd "$ROOT/client"
npm_install_build_deps
npm run build

echo "==> build server"
cd "$ROOT/server"
npm_install_build_deps
npm run build

if [[ ! -f "$ROOT/server/dist/server.js" ]]; then
  echo "ERROR: server/dist/server.js not found after build"
  exit 1
fi

echo "==> verify database schema"
node "$ROOT/scripts/verify-db.mjs"

echo "==> npm audit (high) — informational"
npm audit --audit-level=high || true
cd "$ROOT/client"
npm audit --audit-level=high || true

echo "==> pm2 restart"
cd "$ROOT"
pm2 delete mafia-server 2>/dev/null || true
pm2 start ecosystem.config.cjs --update-env
pm2 save

echo "==> health check"
HEALTH=""
for _ in 1 2 3 4 5 6 7 8 9 10; do
  HEALTH="$(curl -sf http://127.0.0.1:3001/api/health || true)"
  if [[ -n "$HEALTH" ]]; then
    break
  fi
  sleep 1
done
if [[ -z "$HEALTH" ]]; then
  echo "ERROR: /api/health did not respond"
  pm2 logs mafia-server --lines 30 --nostream
  exit 1
fi

echo "==> done"
echo "$HEALTH" | head -c 300
echo
