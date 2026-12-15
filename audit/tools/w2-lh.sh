#!/bin/bash
# usage: audit/tools/w2-lh.sh <outdir> <mobile-runs> <desktop-runs> <label=port>...   (ports serve with --compress; run from the repo root)
# Runs are interleaved: for each round, every label gets the same page/form factor back to back, so box drift hits both trees alike.
O=$1; NM=$2; ND=$3; shift 3; mkdir -p $O
: "${CHROME:?}" "${TOOLS:?}"
N=$(( NM > ND ? NM : ND ))
for i in $(seq 1 $N); do
 for u in landing app; do
  for f in mobile desktop; do
   [ $f = mobile ] && [ $i -gt $NM ] && continue; [ $f = desktop ] && [ $i -gt $ND ] && continue
   P=""; [ $f = desktop ] && P="--preset=desktop"; path="/"; [ $u = app ] && path="/?app=1"
   for lp in "$@"; do l=${lp%%=*}; port=${lp#*=}
    CHROME_PATH="$CHROME" $TOOLS/.bin/lighthouse "http://localhost:$port$path" $P --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=$O/lh-$l-$u-$f-$i.json --quiet >/dev/null 2>&1
   done
  done
 done
done
node audit/tools/w2-lh-summary.js $O > $O/summary.txt; cat $O/summary.txt
