#!/bin/bash
# Runs every suite. Prints GATE PASSED and exits 0 only if all of them pass. (Do not use "! grep" with set -e: bash ignores it.)
cd "$(dirname "$0")/.."; bad=0
nofail(){ local o; o=$(python3 harness/$1.py 2>&1); local rc=$?; if [ $rc -ne 0 ] || grep -q "FAIL\|Traceback" <<<"$o" || ! grep -q "$2" <<<"$o"; then echo "$1: FAILED"; grep "FAIL\|Error" <<<"$o" | head -5; bad=1; else echo "$1: ok"; fi; }
count(){ local n; n=$(python3 harness/$1.py 2>&1 | grep -c "$2"); if [ "$n" = "$3" ]; then echo "$1: ok"; else echo "$1: FAILED ($n of $3)"; bad=1; fi; }
nofail resume "errors \[\]"; nofail v14 "errors \[\]"; nofail fixes PASS; nofail touch_defense .; nofail swipe_defense "RESULT PASS"; nofail touch_run "RESULT PASS"; nofail bullet "RESULT PASS"; nofail feel "RESULT PASS"; nofail replay "RESULT PASS"; nofail drama "RESULT PASS"; nofail mentor "RESULT PASS"; nofail title "RESULT PASS"; nofail auto "RESULT PASS"; nofail sort "RESULT PASS"; nofail pc "RESULT PASS"; nofail install "RESULT PASS"; nofail presnap "RESULT PASS"; nofail autocall "RESULT PASS"; nofail realism "RESULT PASS"; nofail simple "RESULT PASS"; nofail hof "RESULT PASS"; nofail slots "RESULT PASS"; nofail clock "RESULT PASS"; nofail looks "RESULT PASS"; nofail bye "RESULT PASS"; nofail perf "RESULT PASS"; nofail contracts "RESULT PASS"; nofail shop "RESULT PASS"; nofail spin "RESULT PASS"; nofail slide "RESULT PASS"; nofail kicks "RESULT PASS"
count call2 "^ok .*[^]]$" 24; count h2h "^ok .*[^]]$" 24; count fuzz " ok " 16
[ $bad = 0 ] && echo "GATE PASSED" || { echo "GATE FAILED"; exit 1; }
