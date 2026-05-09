#!/usr/bin/env sh

set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}

trap cleanup INT TERM EXIT

(cd "$ROOT_DIR/server" && npm run dev:student) &
BACKEND_PID=$!

(cd "$ROOT_DIR/student-end" && npm run dev:frontend) &
FRONTEND_PID=$!

wait "$BACKEND_PID" "$FRONTEND_PID"
