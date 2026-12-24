// Dark theme: js/theme.js resolves the theme (saved choice, else prefers-color-scheme) and loads before first paint.
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'..');const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const T=require('../js/theme.js');

test('theme: a saved light or dark choice wins; otherwise follow the system setting',()=>{
  assert.equal(T.resolve('dark',false),'dark');
  assert.equal(T.resolve('light',true),'light');
  assert.equal(T.resolve(null,true),'dark');
  assert.equal(T.resolve(null,false),'light');
  assert.equal(T.resolve('blue',true),'dark','an unknown stored value falls back to the system setting');
  assert.equal(T.resolve(undefined,false),'light');
});
test('theme: the storage key is new and outside the sysdraw. progress namespace',()=>{
  assert.equal(T.KEY,'sysdraw-theme');
  assert.ok(!T.KEY.startsWith('sysdraw.'),'a progress reset (STORE.clear) must not wipe the theme');
  assert.ok(!rd('js/game.js').includes("'"+T.KEY+"'"));
});
test('theme: index.html and every /learn/ page load js/theme.js in <head> before the stylesheets, without defer',()=>{
  const html=rd('index.html');
  assert.match(html,/<script src="js\/theme\.js"><\/script><link rel="stylesheet" href="css\/tokens\.css">/);
  assert.ok(html.indexOf('js/theme.js')<html.indexOf('<body'));
  const pages=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(e.name==='index.html')pages.push(f)}};
  walk(path.join(root,'learn'));
  assert.ok(pages.length>=400,'learn pages found: '+pages.length);
  for(const f of pages){const s=fs.readFileSync(f,'utf8');const i=s.indexOf('js/theme.js');
    assert.ok(i>0&&i<s.indexOf('css/tokens.css')&&i<s.indexOf('<body'),path.relative(root,f)+' loads theme.js before tokens.css');
    assert.match(s,/<button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme"/,path.relative(root,f)+' has the toggle');}
});
test('theme: toggles are labelled buttons in the app header, landing, reader and learn pages',()=>{
  const btn=/<button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme"/;
  assert.match(rd('index.html'),btn);
  assert.match(rd('js/landing.js'),btn);
  assert.match(rd('js/reader.js'),btn);
  const js=rd('js/theme.js');
  assert.match(js,/doc\.addEventListener\('click'/,'one delegated click listener');
  assert.doesNotMatch(js,/\son[a-z]+\s*=\s*["']/i,'no inline handlers');
});
test('theme: dark tokens override under html[data-theme="dark"], and color-scheme follows the theme',()=>{
  const t=rd('css/tokens.css');
  assert.match(t,/:root\{color-scheme:light[;}]/);
  const m=/html\[data-theme="dark"\]\{([\s\S]*?)\n\}/.exec(t);assert.ok(m,'dark block');
  assert.match(m[1],/color-scheme:dark/);
  for(const n of ['c-paper','c-ink','surface-card','text-on-header','dot','ic-data','text-on-pri'])assert.match(m[1],new RegExp('--'+n+':'),'dark --'+n);
});
