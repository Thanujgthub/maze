#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if ! node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=12?0:1)" 2>/dev/null; then
  echo "Node.js 22.12.0+ is required. Install it from https://nodejs.org/" >&2
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm ci --ignore-scripts
fi

exec node bin/maze.js start "$@"
