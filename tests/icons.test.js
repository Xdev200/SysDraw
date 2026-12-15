// W2-6: flat outlined icon set (audit/pass2/w2day6/DESIGN.md). Runs the four browser files in one vm context.
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');const vm=require('vm');
const root=path.join(__dirname,'..');
const src=['js/icons.js','js/frontend-icons.js','js/components.js','js/frontend-components.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n;\n');
const ctx={};vm.createContext(ctx);vm.runInContext(src+'\n;this.__x={ICON,ICON_CAT,ICON_VB,iconSVG,BACKEND_C,FRONTEND_C};',ctx);
const {ICON,ICON_CAT,ICON_VB,iconSVG,BACKEND_C,FRONTEND_C}=ctx.__x;
const TRACKS={backend:Object.keys(BACKEND_C),frontend:Object.keys(FRONTEND_C)};
const ALL=[...new Set([...TRACKS.backend,...TRACKS.frontend])];
const CATS=['client','edge','compute','data','realtime','security','observe'];
const WRAP=/^<g class="ico k-([a-z]+)" fill="none" stroke="currentColor" stroke-width="1\.75" stroke-linecap="round" stroke-linejoin="round">([\s\S]*)<\/g>$/;
const attrs=(s,n)=>[...s.matchAll(new RegExp('\\s'+n+'="([^"]*)"','g'))].map(m=>m[1]);

test('all 49 types (19 backend + 30 frontend, 47 distinct ids) have an icon and a category',()=>{
  assert.equal(TRACKS.backend.length+TRACKS.frontend.length,49);assert.equal(ALL.length,47);
  for(const k of ALL){assert.equal(typeof ICON[k],'function',k+' has no icon');assert.ok(CATS.includes(ICON_CAT[k]),k+' category '+ICON_CAT[k])}
});
test('every icon is one wrapper group with the grammar attributes and its own category class',()=>{
  for(const k of ALL){const s=ICON[k]();const m=s.match(WRAP);assert.ok(m,k+' wrapper: '+s.slice(0,120));assert.equal(m[1],ICON_CAT[k],k+' class vs category');assert.ok(!/<g[\s>]/.test(m[2]),k+' nests a group');assert.ok(m[2].length>20,k+' is empty')}
});
test('viewBox is 0 0 24 24; decorative by default, labelled on request',()=>{
  assert.equal(ICON_VB,'0 0 24 24');
  for(const k of ALL){const s=iconSVG(k,24);assert.ok(s.startsWith('<svg viewBox="0 0 24 24" width="24" height="24"'),k);assert.ok(s.includes('aria-hidden="true"'),k+' aria-hidden')}
  const l=iconSVG('sql',24,'SQL <db>');assert.ok(l.includes('role="img"')&&l.includes('<title>SQL &lt;db></title>')&&!l.includes('aria-hidden'),l.slice(0,120));
});
test('one stroke width; fills only none or currentColor; strokes only currentColor or none',()=>{
  for(const k of ALL){const s=ICON[k]();
    assert.deepEqual(attrs(s,'stroke-width'),['1.75'],k+' stroke widths');
    for(const f of attrs(s,'fill'))assert.ok(f=='none'||f=='currentColor',k+' fill '+f);
    for(const f of attrs(s,'stroke'))assert.ok(f=='none'||f=='currentColor',k+' stroke '+f);
    for(const f of attrs(s,'fill-opacity'))assert.equal(f,'.14',k+' tint');
    assert.ok(!/\sopacity=|stroke-opacity/.test(s),k+' uses opacity other than the tint')}
});
test('no hex, colour functions, gradients, filters, text or transforms in any icon',()=>{
  for(const k of ALL){const s=iconSVG(k,24);
    for(const re of [/#[0-9a-f]{3,8}\b/i,/hsla?\(/,/rgba?\(/,/Gradient/,/url\(#/,/filter/,/<text/,/transform/])assert.ok(!re.test(s),k+' matches '+re)}
});
test('no two drawings in one track palette are the same',()=>{
  for(const [t,ks] of Object.entries(TRACKS)){const seen={};for(const k of ks){const s=ICON[k]().replace(/class="ico k-[a-z]+"/,'');assert.ok(!seen[s],t+': '+k+' draws the same as '+seen[s]);seen[s]=k}}
});
