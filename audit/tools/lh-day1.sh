#!/bin/bash
# usage: lh-day1.sh OUTDIR ; runs Lighthouse on local landing + app, mobile + desktop
OUT=$1; mkdir -p $OUT
for u in "landing|http://localhost:8765/" "app|http://localhost:8765/?app=1"; do n=${u%%|*}; url=${u#*|}
 for f in mobile desktop; do P=""; [ $f = desktop ] && P="--preset=desktop"
  CHROME_PATH=/usr/bin/google-chrome npx lighthouse "$url" $P --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=$OUT/lh-$n-$f.json --quiet >/dev/null 2>&1
  node -e 'const r=require(process.argv[1]),c=r.categories,a=r.audits;console.log(process.argv[2],JSON.stringify({perf:Math.round(c.performance.score*100),a11y:Math.round(c.accessibility.score*100),bp:Math.round(c["best-practices"].score*100),seo:Math.round(c.seo.score*100),LCP:a["largest-contentful-paint"].displayValue,FCP:a["first-contentful-paint"].displayValue,TBT:a["total-blocking-time"].displayValue,CLS:a["cumulative-layout-shift"].displayValue}))' $OUT/lh-$n-$f.json lh-$n-$f
 done; done
