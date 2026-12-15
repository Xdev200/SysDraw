// W2-7: no emoji or pictograph glyphs in UI source (audit/pass2/w2day7/DESIGN.md). Chrome icons come from js/ui-icons.js.
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');const vm=require('vm');
const {scan,UI_FILES,CONTENT_FILES}=require('../audit/tools/w2-emoji.js');
const root=path.join(__dirname,'..');const read=f=>fs.readFileSync(path.join(root,f),'utf8');
// Allowlists: file -> max hits. UI files have none. Content files may only carry the six incident markers.
const UI_ALLOW={};
const CONTENT_ALLOW={'js/scenarios.js':6};

test('UI source files contain no emoji or pictograph glyphs (typographic arrows, key caps and the star rating are exempt)',()=>{
  for(const f of UI_FILES){const h=scan(f);const max=UI_ALLOW[f]||0;assert.ok(h.length<=max,f+' has '+h.length+' emoji/glyphs (allowed '+max+'): '+h.slice(0,6).map(x=>x.line+':'+x.glyph).join(' '))}
});
test('content files carry only the allowlisted incident markers',()=>{
  for(const f of CONTENT_FILES){const h=scan(f);const max=CONTENT_ALLOW[f]||0;assert.ok(h.length<=max,f+' has '+h.length+' (allowed '+max+'): '+h.slice(0,6).map(x=>x.line+':'+x.glyph).join(' '));
    if(max)assert.ok(h.every(x=>x.glyph=='\u{1F6A8}'),f+' allowlist is for the siren only')}
  assert.equal(scan('js/scenarios.js').length,6,'scenario briefs: the six incident sirens');
});
test('scanner finds emoji, VS16 forms and symbol glyphs; not arrows, key caps, the star rating or comments',()=>{
  const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'emo-'));const f=path.join(dir,'x.js');
  fs.writeFileSync(f,"const a='\u{1F5FA} \u2705 \u2715 \u25B6 \u270F\uFE0F \u2192 \u2191 \u2605 \u2318 plain';// \u{1F680} comment\n");
  const h=scan(path.relative(root,f));assert.deepEqual(h.map(x=>x.cp),['U+1F5FA','U+2705','U+2715','U+25B6','U+270F']);
});
const ctx={};vm.createContext(ctx);
vm.runInContext(['js/icons.js','js/ui-icons.js','js/components.js','js/frontend-components.js'].map(read).join('\n;\n')+'\n;this.__x={UI,ui,BACKEND_C,FRONTEND_C};',ctx);
const {UI,ui,BACKEND_C,FRONTEND_C}=ctx.__x;
const attrs=(s,n)=>[...s.matchAll(new RegExp('\\s'+n+'="([^"]*)"','g'))].map(m=>m[1]);
const used=()=>{const n=[];for(const f of fs.readdirSync(path.join(root,'js')).filter(x=>x.endsWith('.js')).map(x=>'js/'+x).concat(['index.html'])){if(f=='js/ui-icons.js')continue;const s=read(f);
  for(const m of s.matchAll(/\bui\(\s*'([a-z]+)'/g))n.push([m[1],f]);for(const m of s.matchAll(/#ui-([a-z]+)/g))n.push([m[1],f])}return n};

test('every ui icon name used in source exists in js/ui-icons.js, and the achievement icons resolve',()=>{
  const u=used();assert.ok(u.length>60,'call sites '+u.length);
  for(const [n,f] of u)assert.ok(UI[n],f+' uses unknown ui icon '+n);
  const g=read('js/game.js');const ach=[...g.matchAll(/^ \['([a-z0-9]+)','([a-z]+)',/mg)];assert.ok(ach.length>=25,'ACH rows '+ach.length);
  for(const [,id,ic] of ach)assert.ok(UI[ic],'achievement '+id+' icon '+ic);
});
test('ui icons follow the W2-6 grammar: fills none/currentColor, no stroke colour, no hex, text, transform, gradient or filter',()=>{
  assert.ok(Object.keys(UI).length>=60);
  for(const [n,b] of Object.entries(UI)){const s=b.replace(/\{T\}/g,' fill="currentColor" fill-opacity=".14"').replace(/\{S\}/g,' fill="currentColor" stroke="none"');
    assert.deepEqual(attrs(s,'stroke-width'),[],n+' sets its own stroke width');
    for(const f of attrs(s,'fill'))assert.ok(f=='none'||f=='currentColor',n+' fill '+f);
    for(const f of attrs(s,'stroke'))assert.ok(f=='none'||f=='currentColor',n+' stroke '+f);
    for(const re of [/#[0-9a-f]{3,8}\b/i,/hsla?\(/,/rgba?\(/,/Gradient/,/url\(#/,/filter/,/<text/,/transform/,/style=/])assert.ok(!re.test(s),n+' matches '+re)}
});
test('ui() is decorative by default and labelled on request; unknown names throw',()=>{
  const d=ui('map');assert.ok(d.includes('aria-hidden="true"')&&d.includes('focusable="false"')&&d.includes('<use href="#ui-map"/>')&&d.includes('viewBox="0 0 24 24"'),d);
  const l=ui('lock',null,'Pro <only>');assert.ok(l.includes('role="img"')&&l.includes('<title>Pro &lt;only></title>')&&!l.includes('aria-hidden'),l);
  assert.throws(()=>ui('nope'));
});
test('component tuples carry no emoji slot value',()=>{
  for(const C of [BACKEND_C,FRONTEND_C])for(const [k,v] of Object.entries(C)){assert.equal(v[0],'',k+' slot 0');assert.ok(v[1]&&v[2],k+' name and description')}
});
test('index.html: blur filter gone, ui script after icons.js and before app.js, static ui icons are aria-hidden',()=>{
  const h=read('index.html');assert.ok(!/id="blur"|feGaussianBlur|url\(#blur\)/.test(h),'blur filter still referenced');
  const i=h.indexOf('js/icons.js'),u=h.indexOf('js/ui-icons.js'),a=h.indexOf('js/app.js');assert.ok(i>0&&u>i&&a>u,'script order');
  for(const m of h.matchAll(/<svg class="ui"[^>]*>/g))assert.ok(/aria-hidden="true"/.test(m[0]),m[0]);
});
