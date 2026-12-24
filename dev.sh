#!/bin/bash
# Run the API (port 4000) and the web app (port 3000, or the next free one).
# Stopping this script stops both.
set -euo pipefail
cd "$(dirname "$0")"

npm --prefix apps/api run build

(cd apps/api && exec node dist/index.js) &
API_PID=$!
trap 'kill "$API_PID" 2>/dev/null || true' EXIT

until curl -sf http://127.0.0.1:4000/ping >/dev/null; do
  kill -0 "$API_PID" 2>/dev/null || { echo "The API failed to start" >&2; exit 1; }
  sleep 0.2
done

npm --prefix apps/web run dev
