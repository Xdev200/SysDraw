// W4-3 share card polish (Week 4 Day 3): title clean-up, wrapping and ellipsis for long/custom titles, title fitting,
// free build / custom / not checked copy, wide and tall diagram framing, and native file share with cancel and download fallback.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const share=R('js/share.js');
const downloads=[];
const ctx={window:{},download:(n,b)=>downloads.push(n),File:globalThis.File,Blob:globalThis.Blob,location:{host:'localhost:8797'}};
vm.createContext(ctx);vm.runInContext(share,ctx);const S=ctx.window.SysDrawShare;
const mono=s=>s.length*10; // 10 px per character
const measureAt=size=>s=>s.length*size*0.5;
const plain=x=>JSON.parse(JSON.stringify(x));

test('cleanTitle collapses whitespace and line breaks and drops zero-width and control characters',()=>{
  assert.equal(S.cleanTitle('  Design\n a\t\tfood \u200Bdelivery\u0000 app  '),'Design a food delivery app');
  assert.equal(S.cleanTitle(null),'');assert.equal(S.cleanTitle(undefined),'');
});
test('wrapLines keeps every line within maxWidth, also for very long unbroken words',()=>{
  const l=plain(S.wrapLines(mono,'Kulhad '+('Supercalifragilisticexpialidocious').repeat(5)+' feed',120,3));
  assert.equal(l.length,3);for(const x of l)assert.ok(mono(x)<=120,x);
  assert.ok(l[2].endsWith('\u2026'),l[2]);
  const all=plain(S.wrapLines(mono,'x'.repeat(200),90,Infinity));for(const x of all)assert.ok(mono(x)<=90,x);
});
test('wrapLines normalises multi-line titles and ends a truncated line with an ellipsis, without trailing punctuation',()=>{
  assert.deepEqual(plain(S.wrapLines(mono,'Hello,\nProduction',400,3)),['Hello, Production']);
  const l=plain(S.wrapLines(mono,'One two three, four five six seven eight nine ten',120,2));
  assert.equal(l.length,2);assert.match(l[1],/[^\s,;:.\-]\u2026$/);
  assert.deepEqual(plain(S.wrapLines(mono,'   ',100,3)),[]);
});
test('fitTitle shrinks the font before dropping words, and ellipsises only at the minimum size',()=>{
  const short=plain(S.fitTitle(measureAt,'URL Shortener',440,3,58,36));
  assert.equal(short.size,58);assert.deepEqual(short.lines,['URL Shortener']);assert.equal(short.truncated,false);
  const mid=plain(S.fitTitle(measureAt,'Incident: Search Melted the Database Under Load',440,3,58,36));
  assert.ok(mid.size<58&&mid.size>=36,String(mid.size));assert.ok(mid.lines.length<=3);assert.equal(mid.truncated,false);
  const long=plain(S.fitTitle(measureAt,'Design a globally distributed real-time collaborative document editing platform with offline sync and conflict resolution for Kulhad Labs teams',440,3,58,36));
  assert.equal(long.size,36);assert.equal(long.lines.length,3);assert.equal(long.truncated,true);assert.ok(long.lines[2].endsWith('\u2026'));
  for(const x of long.lines)assert.ok(measureAt(36)(x)<=440,x);
  const wide=plain(S.fitTitle(measureAt,'Design a globally distributed real-time collaborative document editing platform with offline sync',700,2,50,32));
  assert.ok(wide.lines.length<=2);
  assert.deepEqual(plain(S.fitTitle(measureAt,'',440,3,58,36)).lines,['Free build'],'blank title falls back to Free build');
});
test('free build, custom scenario and scenario labels, and the status text for not checked and 0 to 3 stars',()=>{
  assert.equal(S.kindLabel({kind:'free',scenarioId:null}),'FREE BUILD');
  assert.equal(S.kindLabel({kind:'custom',scenarioId:'c1'}),'CUSTOM SCENARIO');
  assert.equal(S.kindLabel({kind:'scenario',scenarioId:'b1'}),'SCENARIO');
  assert.equal(S.statusText(null),'Not checked yet');
  assert.deepEqual([0,1,2,3].map(n=>S.statusText(n)),['0 of 3 stars','1 of 3 stars','2 of 3 stars','3 of 3 stars']);
  vm.runInContext('var cur=null,lastRes=null',ctx);
  let i=plain(S.cardInput());assert.equal(i.title,'Free build');assert.equal(i.kind,'free');assert.equal(i.stars,null);
  vm.runInContext("cur={id:'c9',custom:true,title:'  My   kulhad feed '};lastRes={stars:2}",ctx);
  i=plain(S.cardInput());assert.equal(i.title,'My kulhad feed');assert.equal(i.kind,'custom');assert.equal(i.stars,2);
  vm.runInContext("cur={id:'b1',title:'Hello, Production'};lastRes={stars:7}",ctx);
  i=plain(S.cardInput());assert.equal(i.kind,'scenario');assert.equal(i.stars,3,'stars clamp to 3');
  vm.runInContext("cur={id:'b1',title:'   '}",ctx);assert.equal(S.cardInput().title,'Free build');
  vm.runInContext('cur=null;lastRes=null',ctx);
});
test('cardLayout picks the wide layout for wide horizontal diagrams and split for tall, square and empty ones',()=>{
  const b1w=3*180+2*80+28,rowH=68+28;
  assert.equal(S.cardLayout(b1w,rowH),'wide','b1 three parts in a row');
  assert.equal(S.cardLayout(5*240+180+28,rowH),'wide','6-part pipeline');
  assert.equal(S.cardLayout(180+28,5*120+68+28),'tall','6-part vertical stack uses the full-height tall panel');
  assert.equal(S.cardLayout(600,450),'split','4:3 diagram');
  assert.equal(S.cardLayout(0,0),'split','empty canvas');
  assert.equal(S.cardLayout(300,300),'tall','a square diagram is drawn larger in the full-height panel');
});
test('fitDiagram contains the diagram inside the panel padding, centred, and never above 1.6x',()=>{
  for(const name of ['split','wide']){const P=S.PANELS[name];
   for(const [dw,dh] of [[668,96],[1408,96],[208,696],[240,240],[80,60],[3000,100]]){
    const f=S.fitDiagram(dw,dh,P);
    assert.ok(f.x>=P.x+P.pad-0.01&&f.y>=P.y+P.pad-0.01,name+' inside left/top padding');
    assert.ok(f.x+f.w<=P.x+P.w-P.pad+0.01&&f.y+f.h<=P.y+P.h-P.pad+0.01,name+' inside right/bottom padding');
    assert.ok(Math.abs((f.x+f.w/2)-(P.x+P.w/2))<0.01&&Math.abs((f.y+f.h/2)-(P.y+P.h/2))<0.01,name+' centred');
    assert.ok(Math.abs(f.w/f.h-dw/dh)<1e-9,name+' keeps aspect ratio');
    assert.ok(f.k<=1.6+1e-9,name+' scale capped');
   }}
  for(const P of Object.values(S.PANELS)){assert.ok(P.x>=40&&(P.y>=143||P===S.PANELS.tall&&P.y>=36),'panel below the header rule (tall: inside the border) and inside the border');assert.ok(P.x+P.w+8<=1180&&P.y+P.h+8<=610,'panel and its shadow inside the border')}
});
test('wide layout draws a 6-part pipeline at least 1.8x larger than the Day 2 split panel would',()=>{
  const dw=5*240+180+28,dh=96;
  const day2={x:548,y:172,w:588,h:394,pad:28};
  const kWide=S.fitDiagram(dw,dh,S.PANELS.wide).k,kDay2=S.fitDiagram(dw,dh,day2).k;
  assert.equal(S.cardLayout(dw,dh),'wide');
  assert.ok(kWide/kDay2>=1.8,'ratio '+(kWide/kDay2).toFixed(2));
  assert.ok(13*kWide>=9,'node labels at least 9 px on the card: '+(13*kWide).toFixed(1));
});
const nav=(can,shareFn)=>({canShare:can,share:shareFn});
const blob=()=>new Blob(['png'],{type:'image/png'});
test('deliverCard uses native file share when files can be shared',async()=>{
  downloads.length=0;let got=null;
  const how=await S.deliverCard(blob(),'sysdraw-card-b1.png',nav(()=>true,async d=>{got=d}));
  assert.equal(how,'shared');assert.equal(downloads.length,0);
  assert.equal(got.files.length,1);assert.equal(got.files[0].name,'sysdraw-card-b1.png');assert.equal(got.files[0].type,'image/png');
});
test('deliverCard treats a cancelled share sheet (AbortError) as cancelled, with no download',async()=>{
  downloads.length=0;
  const how=await S.deliverCard(blob(),'sysdraw-card.png',nav(()=>true,async()=>{const e=new Error('cancel');e.name='AbortError';throw e}));
  assert.equal(how,'cancelled');assert.equal(downloads.length,0);
});
test('deliverCard falls back to a PNG download when native share is missing, unsupported, or fails',async()=>{
  const cases=[
    null,{},
    {share:async()=>{}},
    nav(()=>false,async()=>{throw new Error('should not be called')}),
    nav(()=>{throw new TypeError('bad')},async()=>{}),
    nav(()=>true,async()=>{const e=new Error('blocked');e.name='NotAllowedError';throw e}),
    nav(()=>true,async()=>{throw new Error('boom')}),
  ];
  for(const n of cases){downloads.length=0;assert.equal(await S.deliverCard(blob(),'sysdraw-card-b1.png',n),'downloaded');assert.deepEqual(downloads,['sysdraw-card-b1.png'])}
});
test('shareCard stays quiet on cancel, toasts on download or share, and a render failure still toasts',()=>{
  assert.match(share,/if\(how==='downloaded'\)toast\(/);assert.match(share,/else if\(how==='shared'\)toast\(/);
  assert.ok(!/cancelled'\)toast/.test(share),'no toast on cancel');
  assert.match(share,/catch\(e\)\{toast\('Could not make the share card'/);
});
test('share card polish adds no colour literals, third-party names or emoji',()=>{
  const code=share.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/mg,'');
  assert.deepEqual(code.match(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g)||[],[]);
  const emoji=/[\u2600-\u27BF\u2B00-\u2BFF\uFE0F]|[\uD800-\uDBFF][\uDC00-\uDFFF]/;
  assert.ok(!emoji.test(code));
  assert.ok(!/\b(twitter|whatsapp|facebook|linkedin|instagram)\b/i.test(code));
});
