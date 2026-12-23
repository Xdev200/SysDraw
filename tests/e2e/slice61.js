// Week 4 Day 3 · W4-3 share card polish, at 1440x900 and 375x812:
// long and custom titles stay inside the text area and never reach the status row, the URL or the diagram panel;
// free build, custom scenario, not checked, empty canvas and 0-3 star cards render; wide diagrams use the wide layout and
// draw larger than the Day 2 panel; native file share (success, AbortError cancel, other error falls back to download);
// no CSP violations, no overflow, no console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs');
const B1=[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]];
const WIDE6=[[['client',20,200],['lb',260,200],['gateway',500,200],['server',740,200],['cache',980,200],['sql',1220,200]],[[1,2],[2,3],[3,4],[4,5],[5,6]]];
const TALL=[[['client',300,20],['lb',300,140],['server',300,260],['cache',300,380],['sql',300,500],['monitor',300,620]],[[1,2],[2,3],[3,4],[4,5],[3,6]]];
const LONG='Design a globally distributed real-time collaborative document editing platform with offline sync and conflict resolution for Kulhad Labs teams';
const LONGWORD='Kulhad '+('Supercalifragilisticexpialidocious').repeat(5)+' feed';
const waitFile=async(dl,re,ms=4000)=>{const t0=Date.now();while(Date.now()-t0<ms){const f=fs.readdirSync(dl).filter(x=>re.test(x)&&!x.endsWith('.crdownload'));if(f.length)return f[0];await sleep(100)}return null};
const clear=dl=>{for(const f of fs.readdirSync(dl))fs.rmSync(dl+'/'+f)};
function pngInfo(buf){return{sig:buf.slice(0,8).toString('hex')=='89504e470d0a1a0a',w:buf.readUInt32BE(16),h:buf.readUInt32BE(20)}}
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs,dl}=await launch(BASE+'index.html?app=1');const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  // render a card in the page and report layout, title lines with their boxes, and ink checks
    const card=inp=>p.evaluate(async inp=>{const S=SysDrawShare,cd=await S.renderShareCard(inp),cv=cd.canvas,c=cv.getContext('2d');
   const lay=cd.layout,P=S.PANELS[lay];
   // text area for the title, and the boxes it must not reach
   let area,forbid;
   if(lay!=='wide'){area={x:64,w:440,top:204,bottom:424};forbid=[{name:'status',x:40,y:436,w:500,h:68},{name:'panel',x:P.x-6,y:P.y-6,w:P.w+20,h:P.h+20}]}
   else{area={x:64,w:null,top:192,bottom:P.y-8};forbid=[{name:'panel',x:P.x-6,y:P.y-6,w:P.w+20,h:P.h+20}]}
   const size=cd.title.size;c.font='800 '+size+'px '+getComputedStyle(document.documentElement).getPropertyValue('--font-display');
   const widths=cd.title.lines.map(l=>c.measureText(l).width);
   let lh=size*(lay!=='wide'?1.12:1.1);if(lay!=='wide'&&cd.title.lines.length>1)lh=Math.min(lh,(424-204-size)/(cd.title.lines.length-1));
   const boxes=cd.title.lines.map((l,i)=>({x:64,y:area.top+i*lh,w:widths[i],h:size}));
   const ink=(X,Y,Wd,Ht)=>{const d=c.getImageData(Math.round(X),Math.round(Y),Math.round(Wd),Math.round(Ht)).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<330)dark++;return dark};
   const bl=await cd.blob;
   return{layout:lay,size,lines:cd.title.lines,truncated:cd.title.truncated,boxes,area,fit:cd.fit,panel:P,input:cd.input,fileName:cd.fileName,type:bl.type,bytes:bl.size,
    titleRight:Math.max(...boxes.map(b=>b.x+b.w)),statusLeft:(()=>{if(lay!=='wide')return null;for(let X=1136;X>600;X--){if(ink(X,168,1,124)>0)continue;return X+1}return 600})(),panelInk:ink(P.x+20,P.y+20,P.w-40,P.h-40),statusInk:lay==='split'?ink(60,436,460,68):ink(700,170,440,70)}},inp||null);
  const inside=(r)=>{const a=r.area;return r.boxes.every(bx=>bx.x>=a.x-0.5&&(a.w==null||bx.x+bx.w<=a.x+a.w+0.5)&&bx.y>=a.top-0.5&&bx.y+bx.h<=a.bottom+0.5)};
  // ---- long and custom titles (tall diagram keeps the split layout) ----
  await A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp)},TALL);await sleep(200);
  let r=await card({title:LONG,stars:2});
  t((r.layout=='split'||r.layout=='tall')&&r.lines.length<=3&&inside(r),tag+'split/tall: long title fits in at most 3 lines inside the text area ('+r.size+'px, '+JSON.stringify(r.lines)+')');
  t(r.lines.every(l=>l.length>0)&&(!r.truncated||r.lines[r.lines.length-1].endsWith('\u2026')),tag+'split: truncated long title ends with an ellipsis');
  r=await card({title:LONGWORD,kind:'custom',stars:3});
  t((r.layout=='split'||r.layout=='tall')&&r.lines.length<=3&&inside(r),tag+'split/tall: very long unbroken word is split and stays inside the text area ('+JSON.stringify(r.lines)+')');
  r=await card({title:'Kulhad Feed: Home Timeline (Frontend)\n  with   extra   spacing',stars:null});
  t(r.lines.join(' ').indexOf('  ')<0&&inside(r),tag+'split/tall: line breaks and repeated spaces are collapsed ('+JSON.stringify(r.lines)+')');
  // ---- wide diagrams ----
  await A.ev(sp=>build(...sp),B1);await sleep(150);
  r=await card();
  t(r.layout=='wide',tag+'b1 (three parts in a row) uses the wide layout ('+r.layout+')');
  t(r.fit&&r.fit.k>1.1&&r.fit.x>=r.panel.x+r.panel.pad-0.5&&r.fit.x+r.fit.w<=r.panel.x+r.panel.w-r.panel.pad+0.5,tag+'b1 diagram is drawn large and inside the wide panel (scale '+(r.fit&&r.fit.k.toFixed(2))+')');
  await A.ev(sp=>build(...sp),WIDE6);await sleep(150);
  r=await card({title:LONG,stars:null,kind:'custom'});
  t(r.layout=='wide'&&r.fit.k*13>=9,tag+'6-part pipeline uses the wide layout with node labels at least 9 px ('+(r.fit.k*13).toFixed(1)+' px)');
  t(r.lines.length<=2&&inside(r)&&r.titleRight<=r.statusLeft-24,tag+'wide: long custom title uses at most 2 lines and stays left of the status block ('+JSON.stringify(r.lines)+')');
  t(r.input.kind=='custom'&&r.statusInk>50,tag+'wide: custom scenario label and status are drawn');
  // ---- states ----
  await A.ev(sp=>{freeBuild();build(...sp)},B1);await sleep(150);
  r=await card();
  t(r.input.title=='Free build'&&r.input.kind=='free'&&r.input.stars===null&&r.fileName=='sysdraw-card.png',tag+'free build card: title Free build, not checked, sysdraw-card.png');
  await A.ev(()=>{g.nodes.length=0;g.edges.length=0;draw()});await sleep(100);
  r=await card();
  t((r.layout=='split'||r.layout=='tall')&&r.panelInk>20&&r.bytes>5000,tag+'empty canvas card renders the empty panel message ('+r.panelInk+' ink px)');
  await A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp)},TALL);await sleep(150);
  const st=[];for(const s of [null,0,1,2,3]){const q=await card({stars:s});st.push(q.statusInk>50&&(q.layout=='split'||q.layout=='tall'))}
  t(st.every(Boolean),tag+'split/tall: not checked and 0, 1, 2, 3 star status rows are drawn ('+st.join(',')+')');
  const inp=await A.ev(()=>SysDrawShare.cardInput());
  t(inp.stars===null&&inp.title&&inp.url,tag+'scenario before a Check reports not checked ('+JSON.stringify(inp)+')');
  // ---- native share ----
  const mock=mode=>p.evaluate(mode=>{window.__shared=[];
   Object.defineProperty(navigator,'canShare',{configurable:true,value:mode=='none'?undefined:d=>mode!='nofiles'&&!!(d&&d.files&&d.files.length)});
   Object.defineProperty(navigator,'share',{configurable:true,value:mode=='none'?undefined:async d=>{window.__shared.push({n:d.files.length,name:d.files[0].name,type:d.files[0].type,size:d.files[0].size});
    if(mode=='abort')throw new DOMException('Share canceled','AbortError');if(mode=='fail')throw new DOMException('Permission denied','NotAllowedError')}});
   window.__toasts0=document.querySelectorAll('#toasts .toast').length},mode);
  const clickShare=async()=>{await A.ev(()=>{const d=document.querySelector('.dd');if(!d.classList.contains('open'))d.querySelector(':scope>button').click()});await sleep(120);await p.evaluate(()=>document.querySelector('#share').click())};
  await A.ev(sp=>build(...sp),B1);await sleep(100);
  // success
  clear(dl);await mock('ok');await clickShare();await sleep(1500);
  let sh=await A.ev(()=>window.__shared);
  t(sh.length==1&&sh[0].name=='sysdraw-card-b1.png'&&sh[0].type=='image/png'&&sh[0].size>5000,tag+'native share receives the PNG file ('+JSON.stringify(sh)+')');
  t(!fs.readdirSync(dl).some(f=>/sysdraw-card/.test(f)),tag+'native share success does not also download');
  // cancel
  clear(dl);await mock('abort');await p.evaluate(()=>{document.querySelectorAll('#toasts .toast').forEach(e=>e.remove())});await clickShare();await sleep(1500);
  sh=await A.ev(()=>({s:window.__shared,toasts:[...document.querySelectorAll('#toasts .toast')].map(e=>e.textContent)}));
  t(sh.s.length==1&&!fs.readdirSync(dl).some(f=>/sysdraw-card/.test(f)),tag+'cancelling native share downloads nothing');
  t(!sh.toasts.some(x=>/share card/i.test(x)),tag+'cancelling native share shows no toast ('+JSON.stringify(sh.toasts)+')');
  // other error -> download
  clear(dl);await mock('fail');await clickShare();let f=await waitFile(dl,/^sysdraw-card-b1.*\.png$/);
  t(!!f&&pngInfo(fs.readFileSync(dl+'/'+f)).w==1200,tag+'native share error falls back to a 1200x630 PNG download ('+f+')');
  // cannot share files -> download
  clear(dl);await mock('nofiles');await clickShare();f=await waitFile(dl,/^sysdraw-card-b1.*\.png$/);
  t(!!f&&pngInfo(fs.readFileSync(dl+'/'+f)).h==630,tag+'canShare false falls back to download ('+f+')');
  // no native share -> download
  clear(dl);await mock('none');await clickShare();f=await waitFile(dl,/^sysdraw-card-b1.*\.png$/);
  t(!!f&&pngInfo(fs.readFileSync(dl+'/'+f)).sig,tag+'without navigator.share the card downloads ('+f+')');
  const csp=await A.ev(()=>window.__csp||[]);
  t(csp.length==0,tag+'no CSP violations '+csp.join('|'));
  const ov=await A.ev(()=>document.documentElement.scrollWidth>innerWidth+1);t(!ov,tag+'no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})();
