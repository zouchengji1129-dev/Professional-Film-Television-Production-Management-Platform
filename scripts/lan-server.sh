#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")/.."
export PORT="${PORT:-4318}"
export BIND_HOST="${BIND_HOST:-0.0.0.0}"
exec "${NODE_BIN:-$(command -v node)}" server.js
