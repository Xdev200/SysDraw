// W4-3 share card (Week 4 Day 2): js/share.js layout helpers, card size and file name, wiring of the two entry points,
// plain Export PNG kept, no colour literals, no third-party names, no emoji in the new UI.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const share=R('js/share.js'),app=R('js/app.js'),html=R('index.html');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(share,ctx);const S=ctx.window.SysDrawShare;
const mono=s=>s.length*10; // 10 px per character

test('SysDrawShare exposes the card API and a 1200x630 card size',()=>{
  for(const k of ['wrapLines','cardFileName','cardInput','renderShareCard','shareCard','diagramSVG'])assert.equal(typeof S[k],'function',k);
  assert.equal(S.CARD_W,1200);assert.equal(S.CARD_H,630);
});
test('wrapLines wraps on spaces and keeps short titles on one line',()=>{
  assert.deepEqual(Array.from(S.wrapLines(mono,'Hello, Production',400,3)),['Hello, Production']);
  assert.deepEqual(Array.from(S.wrapLines(mono,'Incident: Search Melted the DB',200,3)),['Incident: Search','Melted the DB']);
});
test('wrapLines caps at maxLines with an ellipsis, and splits a single overlong word',()=>{
  const l=Array.from(S.wrapLines(mono,'Design a globally distributed real-time collaborative document editing platform',150,3));
  assert.equal(l.length,3);assert.ok(l[2].endsWith('…'),l[2]);
  for(const x of l)assert.ok(mono(x)<=150,x);
  const w=Array.from(S.wrapLines(mono,'Supercalifragilisticexpialidocious',100,3));
  assert.ok(w.length>=2);for(const x of w)assert.ok(mono(x)<=100,x);
  assert.deepEqual(Array.from(S.wrapLines(mono,'',100,3)),[]);
});
test('cardFileName is sysdraw-card-<id>.png, sanitised, with a plain fallback',()=>{
  assert.equal(S.cardFileName('b1'),'sysdraw-card-b1.png');
  assert.equal(S.cardFileName(null),'sysdraw-card.png');
  assert.equal(S.cardFileName(''),'sysdraw-card.png');
  assert.equal(S.cardFileName('My Custom #1!'),'sysdraw-card-my-custom-1.png');
  assert.match(S.cardFileName('../../etc/passwd'),/^sysdraw-card-[a-z0-9-]+\.png$/);
});
test('index.html loads js/share.js before app.js and adds Share card to the File menu after Export PNG',()=>{
  const s=html.indexOf('js/share.js'),a=html.indexOf('js/app.js');assert.ok(s>0&&a>s,'share.js before app.js');
  const exp=html.indexOf('id="exp"'),sh=html.indexOf('id="share"'),cust=html.indexOf('id="cust"');
  assert.ok(exp>0&&sh>exp&&cust>sh,'Share card sits between Export PNG and Custom scenario');
  assert.match(html,/id="share"[^>]*>(?:(?!<\/button>).)*Share card<\/button>/);
  assert.ok(!/id="share"[^>]*data-pro/.test(html),'share card is not a Pro item');
});
test('app.js wires the File menu button and shows the result-panel button only after a Check',()=>{
  assert.match(app,/\$\('#share'\)\.onclick=\(\)=>SysDrawShare\.shareCard\(\)/);
  assert.match(app,/function shareRowHTML\(s\)\{if\(!lastRes\)return''/);
  assert.match(app,/id=shareRes onclick="SysDrawShare\.shareCard\(\)"/);
  assert.match(app,/\$\{shareRowHTML\(s\)\}<div class=checklist>/);
  assert.match(app,/\$\{resultHTML\(\)\}\$\{lastRes\?shareRowHTML\(null\):''\}/,'free build result gets the button too');
});
test('plain diagram Export PNG is unchanged',()=>{
  assert.match(app,/function exportPNG\(\)\{if\(!isPro\(\)\)\{showPricing\('Export PNG'\);return\}if\(!g\.nodes\.length\)return;/);
  assert.match(app,/c\.toBlob\(b=>download\('sysdraw-design\.png',b\)\)/);
});
test('share.js reads colours and fonts from tokens, with no hex literals, and waits for fonts',()=>{
  const code=share.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/mg,'');
  assert.deepEqual(code.match(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g)||[],[]);
  for(const t of ['--c-paper','--c-ink','--c-turmeric','--font-display','--font-body'])assert.ok(share.includes(t),t);
  assert.match(share,/document\.fonts\.ready/);
  assert.match(share,/cv\.width=CARD_W;cv\.height=CARD_H/);
});
test('share card text has no third-party names and the new buttons have no emoji',()=>{
  const C7=/\b(twitter|tweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|redis|kafka|s3|postgres(ql)?|mysql|facebook|amazon|aws|linkedin)\b/i;
  const lits=[...share.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)].map(m=>m[1]||m[2]||m[3]||'');
  assert.deepEqual(lits.filter(s=>C7.test(s)),[]);
  assert.ok(share.includes("'SysDraw'")||share.includes("SysDraw'"),'SysDraw branding');
  const emoji=/[\u2600-\u27BF\u2B00-\u2BFF\uFE0F]|[\uD800-\uDBFF][\uDC00-\uDFFF]/;
  assert.ok(!emoji.test(share.replace(/^\s*\/\/.*$/mg,'')));
  const btn=html.slice(html.indexOf('id="share"'),html.indexOf('</button>',html.indexOf('id="share"')));assert.ok(!emoji.test(btn));
});
test('share card download goes through the existing download() and a failure shows a toast',()=>{
  // Day 3: delivery moved into deliverCard(), which downloads as the fallback when native share is unavailable
  assert.ok(share.includes('deliverCard(await card.blob,card.fileName)'));assert.ok(share.includes('download(fileName,blob)'));
  assert.ok(share.includes('catch(e){toast('));
});
