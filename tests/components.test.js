// W2-5: component counts. Buttons, chips and dialogs are three small systems; this test fails if a fourth variant creeps in.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const CSS=strip(read('css/app.css'))+'\n'+strip(read('css/landing.css'));
// flat list of {sel:[...], body, decls:{prop:value}}; @media / @keyframes wrappers are skipped, their inner rules are kept
const RULES=[...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m=>({sel:m[1].trim().split(',').map(s=>s.trim()),decls:Object.fromEntries(m[2].split(';').map(d=>d.trim()).filter(Boolean).map(d=>{const i=d.indexOf(':');return[d.slice(0,i).trim(),d.slice(i+1).trim().replace(/\s*!important$/,'')]}))}))
  .filter(r=>!/^(@|from|to|\d)/.test(r.sel[0]));
const subject=s=>s.trim().split(/\s*[>+~]\s*|\s+/).pop().replace(/:[a-z-]+(\([^)]*\))?/g,'');
// layout hooks: classes and ids that are buttons but keep no look of their own
const HOOKS=new Set(['.tb','.x','.dclose','.cx','.gback','.gfull','.rdopt','.rel','.lchip','.lskip','.cnext','.rdnext','.sp','#chip']);
const isButtonSel=s=>{const sub=subject(s);return /(^|[^\w-])button\b/.test(sub)||[...HOOKS].some(h=>sub.split(/(?=[.#])/).includes(h))};
const SURFACE=['background','background-color','color','box-shadow','border','border-color','border-radius'];

test('buttons: three variants (secondary default, .pri, .ghost)',()=>{
  const variants=new Set();
  for(const r of RULES)for(const s of r.sel){const m=s.match(/(?:^|[\s>+~,])button\.([a-z][\w-]*)/);if(m&&(r.decls.background||r.decls['background-color']||r.decls['border-color']))variants.add(m[1])}
  variants.delete('on');
  assert.deepStrictEqual([...variants].sort(),['ghost','pri'],'button looks are: default, '+[...variants].join(', '));
  assert.strictEqual(variants.size+1,3);
});
test('buttons: contexts set layout only, never a look',()=>{
  const bad=[];
  for(const r of RULES)for(const s of r.sel){
    if(!isButtonSel(s))continue;
    if(/^(button|#chip)(:[a-z-]+)*$/.test(s)||/^button\.(pri|ghost)/.test(s))continue;
    if(/\.(right|wrong)\b/.test(s))continue;
    for(const p of SURFACE){if(!(p in r.decls))continue;const v=r.decls[p];
      if(p==='border-radius'&&/^(0|50%)$/.test(v))continue;
      bad.push(s+' sets '+p+':'+v)}}
  assert.deepStrictEqual(bad,[]);
});
test('buttons: legacy variants are gone from CSS and markup',()=>{
  assert.ok(!/button\.gold|\.lcta-sec|\.gold\b/.test(CSS),'button.gold in CSS');
  for(const f of ['index.html','js/app.js','js/guide.js','js/reader.js','js/landing.js','js/onboarding.js','js/game.js']){const s=read(f);assert.ok(!/class=\\?"?gold\b|class="[^"]*\bgold\b|lcta-sec/.test(s),f+' still uses a gold or lcta-sec button')}
});
test('chips: one .chip with tone and shape modifiers',()=>{
  const mods=new Set();
  for(const r of RULES)for(const s of r.sel){const m=s.match(/^\.chip-([a-z]+)$/);if(m)mods.add(m[1])}
  assert.deepStrictEqual([...mods].sort(),['acc','caps','float','hi','ink','lead','no','ok','sunk']);
  const base=RULES.filter(r=>r.sel.includes('.chip'));assert.strictEqual(base.length,1,'one base .chip rule');
  assert.strictEqual(base[0].decls['border-radius'],'var(--r-pill)');
  const tone=['ok','acc','hi','sunk','ink','no'].filter(t=>RULES.some(r=>r.sel.includes('.chip-'+t)&&(r.decls.background)));
  assert.strictEqual(tone.length,6);
});
test('chips: legacy chip classes are gone',()=>{
  const legacy=/\.(badge|chipc|cchip|affd|gwk|rdtag|rdbl)\b|\.plan \.tag|#proTag|#asv\s*\{[^}]*(background|border)/;
  assert.ok(!legacy.test(CSS),'legacy chip rule: '+(CSS.match(legacy)||[])[0]);
  for(const f of ['index.html','js/app.js','js/guide.js','js/reader.js','js/landing.js','js/game.js']){const m=read(f).match(/class=\\?"?(badge\b|chipc\b|cchip\b|affd\b|gwk\b|rdtag\b|rdbl\b|tag>)/);assert.ok(!m,f+' still uses '+(m&&m[0]))}
});
test('dialogs: modals share one shadow and radius, popovers share another',()=>{
  const get=(sel,p)=>RULES.filter(r=>r.sel.includes(sel)&&r.decls[p]).map(r=>r.decls[p]);
  for(const sel of ['.mbox','#coach']){assert.deepStrictEqual(get(sel,'box-shadow'),['var(--sh-3)'],sel+' shadow');assert.deepStrictEqual(get(sel,'border-radius'),['var(--r-xl)'],sel+' radius')}
  for(const sel of ['.toast','.dd>.ddm'])assert.deepStrictEqual(get(sel,'box-shadow'),['var(--sh-2)'],sel+' shadow');
  const raw=RULES.filter(r=>r.decls['box-shadow']&&/\d+px \d+px (\d+px )?(0 )?(var|rgba)/.test(r.decls['box-shadow'])&&r.sel.some(s=>/^(\.mbox|#coach|\.toast|\.dd>\.ddm)/.test(s)));
  assert.deepStrictEqual(raw.map(r=>r.sel[0]),[],'dialogs use shadow tokens, not literals');
});
test('tap targets: coarse pointers get 44px buttons',()=>{
  assert.match(CSS,/@media \(pointer:coarse\)\{[^{}]*button[^{}]*\{min-height:44px\}/);
});
