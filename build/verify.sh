#!/bin/sh
# Full verification: every module smoke-tested under random input at three
# difficulties, then driven to a win by a policy that knows how to play it,
# then the assembled single file exercised end to end.
set -e
cd "$(dirname "$0")/.."
MODULES="mirror_drag num_memory shape_memory signal_count dual_track path_trace"

echo "── audit (contract, globals, offline) ───────────────────────"
node build/audit.js
echo

echo "── smoke (random input, no crashes) ─────────────────────────"
for m in $MODULES; do
  for d in 0 0.5 1; do node build/headless_check.js "$m" --difficulty "$d"; done
done

echo
echo "── competent play (is it actually winnable?) ────────────────"
for m in $MODULES; do
  echo "== $m"
  node build/competent_play.js "$m" --seeds 8
done

echo
echo "── build ────────────────────────────────────────────────────"
node build/assemble.js
echo "ALL GREEN"
