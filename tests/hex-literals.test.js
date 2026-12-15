// W2-4: hard-coded colours live in css/tokens.css only (audit/pass2/w2day4/DESIGN.md).
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const HEX=/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const strip=(s,kind)=>{s=s.replace(/\/\*[\s\S]*?\*\//g,'');return kind=='js'?s.replace(/^\s*\/\/.*$/mg,''):s};
const hexes=(f)=>(strip(read(f),f.endsWith('.js')?'js':'css').match(HEX)||[]).map(h=>h.toLowerCase());

// Literals that may stay, per file, with the reason. app.css and landing.css have none: the roadmap gate is <= 10.
const ALLOW={'css/app.css':{},'css/landing.css':{}};
const APP_CSS_LIMIT=10;
// In-scope JS (page DOM only): none left. Out of scope, not allowed to grow (DESIGN.md section 1).
const JS_CLEAN=['js/guide.js','js/landing.js','js/reader.js','js/game.js','js/icons.js','js/frontend-icons.js','js/ui-icons.js'];
const LITERAL_CEILING={'js/app.js':6,'index.html':1,'js/story-diagram.js':22};

test('app.css has at most 10 hex literals and every one is on the allowlist',()=>{
  const h=hexes('css/app.css');assert.ok(h.length<=APP_CSS_LIMIT,'app.css has '+h.length+' hex literals: '+h.join(' '));
  const bad=h.filter(x=>!(x in ALLOW['css/app.css']));assert.deepEqual(bad,[],'not on the allowlist: '+bad.join(' '));
});
test('landing.css has only allowlisted hex literals',()=>{
  const bad=hexes('css/landing.css').filter(x=>!(x in ALLOW['css/landing.css']));assert.deepEqual(bad,[],'not on the allowlist: '+bad.join(' '));
});
test('guide.js, landing.js, reader.js, game.js and the icon files (W2-6) use tokens or currentColor, not hex',()=>{
  for(const f of JS_CLEAN)assert.deepEqual(hexes(f),[],f+' has hex literals');
});
test('files that must stay literal (PNG export, shared with the ebook) do not gain hex',()=>{
  for(const [f,max] of Object.entries(LITERAL_CEILING)){const n=(read(f).match(HEX)||[]).length;assert.ok(n<=max,f+' has '+n+' hex literals, ceiling '+max)}
});
test('every var(--x) in css, js and index.html resolves: declared in a stylesheet or set from JS, or given a fallback',()=>{
  const css=['css/tokens.css','css/app.css','css/landing.css'].map(read);
  const jsFiles=fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js')).map(f=>'js/'+f);
  const all=[...css,...jsFiles.map(read),read('index.html')];
  const declared=new Set();
  for(const s of all){for(const m of s.matchAll(/(?:^|[;{\s"'(])--([a-z][\w-]*)\s*:/g))declared.add(m[1]);for(const m of s.matchAll(/setProperty\(\s*['"]--([\w-]+)['"]/g))declared.add(m[1])}
  const missing={};
  for(const [i,s] of all.entries())for(const m of s.matchAll(/var\(\s*--([\w-]+)\s*(,)?/g)){if(m[2])continue;if(!declared.has(m[1]))(missing[m[1]]=missing[m[1]]||[]).push(i)}
  assert.deepEqual(missing,{},'var() without a definition: '+Object.keys(missing).join(', '));
});
test('the W2-4 tokens exist in tokens.css and tokens.css stays a small plain file',()=>{
  const t=read('css/tokens.css');
  for(const n of ['text-on-header','accent-hover','highlight-hover','scrim','scrim-strong','shade-1','shade-2','shade-3','dot','cat-measure','cat-cause','cat-analogy'])assert.match(t,new RegExp('--'+n+'\\s*:'),'--'+n);
  assert.ok(!/@import/.test(t)&&t.length<12000,'tokens.css is '+t.length+' bytes');
});
