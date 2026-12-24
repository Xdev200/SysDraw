// Week 5 Day 1 regression guard for Week 5 roadmap items already shipped in Week 1:
// W5-1 keyboard canvas, W5-2 dialog semantics, W5-3 reduced motion, W5-4 target sizes, W5-5 lazy stories,
// W5-7 cache headers, W5-8 safe storage, W5-9 slice6 screenshot outside the repo.
// Also pins the saved-profile Pro fields so the W5-11 cleanup (Day 2) cannot drop them.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=R('js/app.js'),game=R('js/game.js'),html=R('index.html'),css=R('css/app.css');

test('W5-1 palette items are <button>s in a roving-tabindex group',()=>{
 assert.match(app,/function paletteItem\(k\)\{const d=document\.createElement\('button'\);d\.type='button';d\.className='pi'/);
 assert.match(app,/pal\.setAttribute\('role','group'\)/);
 assert.match(app,/if\(e\.detail===0\)\{addPartKb\(k\);return\}/,'keyboard activation (Enter/Space) adds the part')});
test('W5-1 canvas parts are focusable, named buttons with arrow-key navigation and Delete',()=>{
 assert.match(app,/tabindex:n\.id==rid\?0:-1,role:'button','aria-label':nodeAria\(n\)/);
 assert.match(app,/function nodeKey\(e,n\)/);
 assert.match(app,/ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'/);
 assert.match(app,/keyboard canvas \(W5-1\)/)});
test('W5-1 Inspect has a Connections list (add / remove arrows without a pointer)',()=>{
 assert.match(app,/Inspect → Connections/);assert.match(app,/Connections/)});
test('W5-2 modals are labelled dialogs; the app behind is inert; focus returns to the opener',()=>{
 assert.match(app,/m\.setAttribute\('role','dialog'\);m\.setAttribute\('aria-modal','true'\)/);
 assert.match(app,/class=x aria-label="Close dialog"/);
 assert.match(app,/const setInert=on=>document\.querySelectorAll\('header,main,#landing'\)/);
 assert.match(app,/function restoreFocus\(o\)/)});
test('W5-2 toasts and Check results are announced through a role=status region',()=>{
 assert.match(html,/id="sr"[^>]*role="status"|role="status"[^>]*id="sr"/);
 assert.match(app,/role=status|#sr/)});
test('W5-3 prefers-reduced-motion is honoured in CSS and confetti',()=>{
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)/);
 assert.match(R('css/tokens.css'),/prefers-reduced-motion/);
 assert.match(game,/function confetti\([^)]*\)\{if\([^\n]*prefers-reduced-motion: reduce/)});
test('W5-4 header and toolbar targets are at least 32 px; ports have a 28 px (44 px touch) hit area',()=>{
 assert.match(css,/min-height:32px/);
 assert.match(app,/class:'porthit',cx:W,cy:H\/2,r:14/);
 assert.match(css,/@media \(pointer:coarse\)\{\.porthit\{r:22px\}/)});
test('W5-5 every script tag is deferred; stories.js and snippets.js load on first reader open',()=>{
 const tags=html.match(/<script\b[^>]*>/g)||[];assert.ok(tags.length>=20);
 for(const t of tags)if(!/src="js\/theme\.js"/.test(t))assert.match(t,/\bdefer\b/,t); // js/theme.js runs in <head> before first paint on purpose
 assert.ok(html.indexOf('js/theme.js')<html.indexOf('css/tokens.css'),'theme.js loads before the stylesheets');
 assert.doesNotMatch(html,/<script[^>]*src="data\/(stories|snippets)\.js"/);
 const rd=R('js/reader.js');assert.match(rd,/add\('stories\.js'\),add\('snippets\.js'\)/)});
test('W5-7 /js, /css and /data send max-age=3600, stale-while-revalidate=86400',()=>{
 const cfg=JSON.parse(R('vercel.json'));
 for(const s of ['/js/(.*)','/css/(.*)','/data/(.*)']){const r=cfg.headers.find(h=>h.source===s);assert.ok(r,s);
  assert.strictEqual((r.headers.find(h=>h.key==='Cache-Control')||{}).value,'public, max-age=3600, stale-while-revalidate=86400')}});
test('W5-8 storage reads go through STORE.getJSON with quarantine; schema version and migration hook exist',()=>{
 assert.match(game,/getJSON\(k,validate,fallback\)/);
 assert.match(game,/quarantine\(k,raw,why\)/);assert.match(game,/'corrupt\.'\+k/);
 assert.match(game,/let P=STORE\.getJSON\(PKEY,validateProfile,null\)\|\|defProfile\(\)/);
 assert.match(game,/const MIGRATIONS=\{0:\(\)=>\{\}\}/);assert.match(game,/let SCHEMA_VERSION=1/)});
test('W5-9 slice6 writes its onboarding screenshot outside the repo',()=>{
 const s=R('tests/e2e/slice6.js');assert.match(s,/os'\)\.tmpdir\(\),'sysdraw-onboarding\.png'/);
 assert.doesNotMatch(s,/screenshot\(\{path:\s*['"][^'"]*onboarding\.png['"]\s*\}\)(?![^\n]*tmpdir)/)});
test('W5-11 prep: saved profiles keep pro, plan and license (validateProfile copies known keys through)',()=>{
 const line=game.split('\n').find(l=>l.startsWith('const defProfile='));
 for(const k of ['pro:false',"plan:''","license:''"])assert.ok(line.includes(k),k);
 assert.match(game,/return Object\.assign\(d,out\)/)});
test('W4-6 / W5-11 prep: Pro stays off',()=>{assert.match(R('js/config.js'),/PRO_ENABLED:false/)});
