// vercel.json guard rails: security headers unchanged (CSP byte-identical to the expected value; W5-10: script-src 'self'), long-lived cache only on /js /css /data, plus /fonts (W2-2b: versioned file names, immutable).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'../vercel.json'),'utf8'));
const CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const rule=src=>cfg.headers.find(h=>h.source===src);const val=(r,k)=>(r.headers.find(h=>h.key===k)||{}).value;
test('security headers are unchanged',()=>{const all=rule('/(.*)');assert.ok(all);assert.strictEqual(val(all,'Content-Security-Policy'),CSP);
 assert.strictEqual(val(all,'X-Content-Type-Options'),'nosniff');assert.strictEqual(val(all,'X-Frame-Options'),'DENY');assert.ok(!val(all,'Cache-Control'),'the catch-all rule must not set Cache-Control (HTML stays must-revalidate)')});
test('/js, /css and /data are cached for an hour with a day of stale-while-revalidate',()=>{for(const s of ['/js/(.*)','/css/(.*)','/data/(.*)']){const r=rule(s);assert.ok(r,s);assert.strictEqual(val(r,'Cache-Control'),'public, max-age=3600, stale-while-revalidate=86400')}});
test('nothing else gets a long cache (index.html, robots.txt, sitemap.xml, og.png revalidate)',()=>{const cached=cfg.headers.filter(h=>val(h,'Cache-Control')).map(h=>h.source).sort();assert.deepStrictEqual(cached,['/css/(.*)','/data/(.*)','/fonts/(.*)','/js/(.*)'])});
test('/fonts is cached for a year as immutable (file names carry a version, e.g. .v1.woff2)',()=>{const r=rule('/fonts/(.*)');assert.ok(r);assert.strictEqual(val(r,'Cache-Control'),'public, max-age=31536000, immutable');
 for(const f of fs.readdirSync(path.join(__dirname,'../fonts')).filter(f=>f.endsWith('.woff2')))assert.match(f,/\.v\d+\.woff2$/,f+' must carry a version in its name')});
