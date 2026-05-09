#!/usr/bin/env sh

set -eu

TEACHER_DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
ROOT_DIR=$(CDPATH= cd -- "$TEACHER_DIR/.." && pwd)

cleanup() {
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}

trap cleanup INT TERM EXIT

(cd "$ROOT_DIR/server" && npm run dev:teacher) &
BACKEND_PID=$!

(cd "$TEACHER_DIR" && npm run dev:frontend) &
FRONTEND_PID=$!

wait "$BACKEND_PID" "$FRONTEND_PID"
