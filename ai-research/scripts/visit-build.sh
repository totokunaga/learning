#!/bin/sh
# Builds the course into a temporary folder and visits that copy, so files another author is saving cannot disturb it.
#   sh scripts/visit-build.sh <phase>...      each phase is visited at the same time, two at most is sensible
out=$(mktemp -d) && port=${PORT:-5191}
bunx vite build --outDir "$out" --logLevel error || exit 1
bunx vite preview --outDir "$out" --port "$port" --strictPort >/dev/null 2>&1 &
server=$!
trap 'kill $server' EXIT
sleep 1
pids=""
for p in "$@"; do bun scripts/visit.ts "http://localhost:$port" "$p" & pids="$pids $!"; done
code=0
for p in $pids; do wait "$p" || code=1; done
exit $code
