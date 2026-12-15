#!/bin/bash
# W2 gate runner. usage: audit/tools/w2-gates.sh <before|after> <outdir> [skip-e2e]
# Needs: CHROME, TOOLS (node_modules with playwright-core, axe-core, lighthouse), AXE_CORE; run from the repo root.
# Starts its own servers (plain 8797, compressed 8796) and stops only those.
set -u; SD=${SHOTS_DIR:-/tmp/w2d4-shots}
PH=$1; O=$2; SKIPE2E=${3:-}; mkdir -p $O/$PH
: "${CHROME:?}" "${TOOLS:?}"; export AXE_CORE=${AXE_CORE:-$TOOLS/axe-core/axe.min.js}
node tests/e2e/serve.js 8797 >/dev/null 2>&1 & S1=$!
node tests/e2e/serve.js 8796 --compress >/dev/null 2>&1 & S2=$!
trap 'kill $S1 $S2 2>/dev/null' EXIT; sleep 1
node --test tests/*.test.js > $O/$PH/unit-full.txt 2>&1; grep -E "^ℹ (tests|pass|fail)" $O/$PH/unit-full.txt
if [ -z "$SKIPE2E" ]; then
 (cd tests/e2e && node run-all.js > ../../$O/$PH/run-all.txt 2>&1); tail -1 $O/$PH/run-all.txt; echo "PASS lines: $(grep -c '^PASS' $O/$PH/run-all.txt)"; grep -E "^FAIL|SKIP" $O/$PH/run-all.txt
fi
mkdir -p $O/$PH/axe $O/$PH/axe-all
NODE_PATH=$TOOLS node audit/tools/day7.js $O/$PH/axe $PH 8796 8797 > $O/$PH/axe/tool.txt 2>&1; tail -3 $O/$PH/axe/tool.txt
SHOTS=$SD/$PH-96 NODE_PATH=$TOOLS node audit/tools/w2-axe.js $O/$PH/axe-all 8797 > $O/$PH/axe-all.txt 2>&1; tail -1 $O/$PH/axe-all.txt
STABLE=1 NODE_PATH=$TOOLS node audit/tools/w2-shots.js $SD/$PH-72 8797 > $O/$PH/shots.txt 2>&1; grep -c " ok" $O/$PH/shots.txt
NODE_PATH=$TOOLS node audit/tools/w2-controls.js $O/$PH/controls.json 8797 > $O/$PH/controls.txt 2>&1; head -12 $O/$PH/controls.txt
