// W5-10: no inline event handlers, so script-src can drop 'unsafe-inline'. Markup uses data-act / data-input / data-keys / data-toggle,
// and one delegated listener per event type in js/app.js runs the matching entry of an allow-list.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const jsFiles=fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js')).map(f=>'js/'+f);
const shipped=['index.html',...jsFiles];
test('no inline on*= handler attributes in index.html or js/*.js',()=>{
  // js/lessons.js is lesson prose stored as one JSON string (the approved CSP lesson quotes onclick="..." as text), not markup.
  let left=[];for(const f of shipped.filter(f=>f!=='js/lessons.js'))rd(f).split('\n').forEach((l,i)=>{if(/\son[a-z]+\s*=\s*["']/.test(l))left.push(f+':'+(i+1))});
  assert.deepStrictEqual(left,[],'inline handler attributes remain');
  // unquoted attribute values too, e.g. onclick=foo(); only inside markup, so look at lines that build HTML tags
  for(const f of shipped.filter(f=>f!=='js/lessons.js'))for(const l of rd(f).split('\n'))if(/<[a-z]/i.test(l))assert.doesNotMatch(l,/\son[a-z]+=[^"'\s>]/i,f+': unquoted inline handler');
});
test('no inline <script>, eval, new Function or javascript: URLs in the shipped app',()=>{
  for(const m of rd('index.html').matchAll(/<script\b([^>]*)>/gi))assert.match(m[1],/\bsrc\s*=/,'inline <script> in index.html');
  for(const f of shipped){let s=rd(f);
    if(f==='js/lessons.js'){assert.match(s.split('\n')[2],/^window\.SYSDRAW_LESSONS=\{.*\};$/,'js/lessons.js is a single data assignment');s=''}
    // (the approved XSS and CSP lessons mention eval(), new Function() and javascript: URLs as text)
    assert.doesNotMatch(s,/\beval\s*\(/,f+' uses eval');assert.doesNotMatch(s,/\bnew\s+Function\b/,f+' uses new Function');assert.doesNotMatch(s,/javascript:/i,f+' uses a javascript: URL')}
});
test("vercel.json CSP: script-src 'self' without 'unsafe-inline'; other directives unchanged",()=>{
  const cfg=JSON.parse(rd('vercel.json'));const csp=cfg.headers.find(h=>h.source==='/(.*)').headers.find(h=>h.key==='Content-Security-Policy').value;
  const dirs=Object.fromEntries(csp.split(';').map(d=>d.trim()).filter(Boolean).map(d=>{const [k,...v]=d.split(/\s+/);return[k,v]}));
  assert.deepStrictEqual(dirs['script-src'],["'self'"]);
  assert.ok(!dirs['script-src'].includes("'unsafe-inline'"));
  assert.ok(!dirs['script-src-elem']&&!dirs['script-src-attr'],'no script-src-* override');
  assert.strictEqual(csp,"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
});
test('every data-act / data-input / data-keys / data-toggle name in app markup is in the dispatcher allow-list',()=>{
  const app=rd('js/app.js');
  const keys=name=>{const i=app.indexOf('const '+name+'={');assert.ok(i>=0,name+' table');const body=app.slice(i,app.indexOf('};',i));return new Set([...body.matchAll(/(?:^|[{,\s])([A-Za-z]\w*)\s*:/g)].map(m=>m[1]))};
  const tables={act:keys('ACTIONS'),input:keys('INPUTS'),keys:keys('KEYS'),toggle:keys('TOGGLES')};
  const src=['js/app.js','js/guide.js','js/reader.js','js/onboarding.js','index.html'].map(rd).join('\n');
  for(const kind of Object.keys(tables)){const used=[...src.matchAll(new RegExp('data-'+kind+'="([^"$]+)"','g'))].map(m=>m[1]);
    for(const u of used){if(kind==='act'&&['scenario','enter','stories','changelog','learn'].includes(u))continue;assert.ok(tables[kind].has(u),'data-'+kind+'="'+u+'" has no handler')}
    if(kind==='act')assert.ok(used.length>=25,'app markup uses data-act ('+used.length+')')}
  assert.ok(tables.act.size>=28,'ACTIONS lists the moved handlers ('+tables.act.size+')');
});
test('the dispatcher uses one delegated listener per event type, and toggle listens in the capture phase',()=>{
  const app=rd('js/app.js');
  assert.match(app,/document\.addEventListener\('click',e=>\{const el=actEl\(e,'\[data-act\]'\)/);
  assert.match(app,/document\.addEventListener\('input',[\s\S]*?\},true\)/,'input listens in the capture phase');
  assert.match(app,/document\.addEventListener\('keydown'/);
  assert.match(app,/document\.addEventListener\('toggle',[\s\S]*?\},true\)/);
  assert.ok(!fs.existsSync(path.join(ROOT,'js/actions.js')),'dispatcher lives in js/app.js, so no extra script request');
  assert.strictEqual((rd('index.html').match(/<script\b/g)||[]).length,27,'script tags: 22 + js/lessons.js and js/lesson.js (rewritten concept lessons) + js/theme.js (dark theme) + js/reader-nav.js (reader sidebars) + js/landing-scene.js (3D landing hero)');
});
test('storage keys and schema are unchanged',()=>{const g=rd('js/game.js');assert.match(g,/const PKEY='profile\.v1'/);assert.match(g,/let SCHEMA_VERSION=1\b/)});
