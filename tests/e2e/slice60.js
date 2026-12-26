// Week 4 Day 2 · W4-3 share card, at 1440x900 and 375x812:
// File menu and result-panel "Share card" download sysdraw-card-<id>.png as a 1200x630 PNG that is not blank and carries the
// diagram; no button before a Check; free build names the card sysdraw-card.png; plain Export PNG still downloads the diagram;
// keyboard reachability, focus kept, no CSP violations, no overflow, no console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs');
const B1=[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]];
const waitFile=async(dl,re,ms=6000)=>{const t0=Date.now();while(Date.now()-t0<ms){const f=fs.readdirSync(dl).filter(x=>re.test(x)&&!x.endsWith('.crdownload'));if(f.length)return f[0];await sleep(100)}return null};
const clear=dl=>{for(const f of fs.readdirSync(dl))fs.rmSync(dl+'/'+f)};
function pngInfo(buf){const sig=buf.slice(0,8).toString('hex')=='89504e470d0a1a0a';return{sig,w:buf.readUInt32BE(16),h:buf.readUInt32BE(20)}}
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs,dl}=await launch(BASE+'index.html?app=1');const A=api(p);await p.setViewport({width:w,height:h});
  const csp=[];await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  t(await A.ev(()=>typeof SysDrawShare=='object'),tag+'js/share.js loads and exposes SysDrawShare');
  // pixel stats of the downloaded PNG, decoded in the page
  const stats=async f=>p.evaluate(async b64=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
    const px=(X,Y,Wd,Ht)=>{const d=x.getImageData(X,Y,Wd,Ht).data,cols=new Set();let dark=0;for(let i=0;i<d.length;i+=4){cols.add(d[i]+','+d[i+1]+','+d[i+2]);if(d[i]+d[i+1]+d[i+2]<200)dark++}return{colors:cols.size,dark}};
    return{w:img.width,h:img.height,all:px(0,0,c.width,c.height),panel:px(560,184,564,370),left:px(60,180,450,420)}},fs.readFileSync(f).toString('base64'));
  const openFile=async()=>{await p.evaluate(()=>{const d=document.querySelector('.dd');if(!d.classList.contains('open'))d.querySelector(':scope>button').click()});await sleep(150)};
  // ---- before a Check: File menu has Share card, result panel does not ----
  await A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp)},B1);await sleep(200);
  if(w<900){await A.ev(()=>setDrawer('side'));await sleep(300)}
  t(await A.ev(()=>!document.querySelector('#shareRes')),tag+'no result-panel Share card before a Check');
  if(w<900){await A.ev(()=>setDrawer(''));await sleep(300)}
  await openFile();
  const menu=await A.ev(()=>{const s=document.querySelector('#share'),e=document.querySelector('#exp');const r=s.getBoundingClientRect();return{txt:s.textContent.trim(),after:!!(e.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING),vis:r.width>0&&r.height>0,h:r.height,inView:r.left>=0&&r.right<=innerWidth}});
  t(menu.txt=='Share card'&&menu.after&&menu.vis&&menu.inView&&menu.h>=32,tag+'File menu shows "Share card" after Export PNG, visible and on screen ('+JSON.stringify(menu)+')');
  // keyboard: Tab from Export PNG reaches Share card with a visible focus ring
  await p.evaluate(()=>document.querySelector('#exp').focus());await p.keyboard.press('Tab');await sleep(80);
  const kb=await A.ev(()=>{const a=document.activeElement,cs=getComputedStyle(a);return{id:a.id,ring:(cs.outlineStyle!='none'&&parseFloat(cs.outlineWidth)>0)||cs.boxShadow!='none'}});
  t(kb.id=='share',tag+'Tab from Export PNG moves focus to Share card ('+kb.id+')');
  t(kb.ring,tag+'focused Share card shows a focus indicator');
  clear(dl);await p.keyboard.press('Enter');const f1=await waitFile(dl,/^sysdraw-card-b1.*\.png$/);
  t(!!f1,tag+'Enter on the File menu Share card downloads sysdraw-card-b1.png ('+fs.readdirSync(dl).join(',')+')');
  if(f1){const info=pngInfo(fs.readFileSync(dl+'/'+f1));const s=await stats(dl+'/'+f1);
   t(info.sig&&info.w==1200&&info.h==630&&s.w==1200&&s.h==630,tag+'File menu card is a 1200x630 PNG ('+info.w+'x'+info.h+')');
   t(s.all.colors>8&&s.panel.dark>50,tag+'card is not blank and the diagram panel has diagram ink ('+s.all.colors+' colours, '+s.panel.dark+' dark panel px)');
   t(await A.ev(()=>SysDrawShare.cardInput().stars===null),tag+'before a Check the card input has no stars (Not checked yet)')}
  await sleep(200);
  // ---- after a Check: result panel button next to Read the story ----
  await A.ev(()=>$('#chk').click());await sleep(600);
  if(w<900){await A.ev(()=>setDrawer('side'));await sleep(400)}
  const res=await A.ev(()=>{const s=document.querySelector('#shareRes');if(!s)return null;const r=s.getBoundingClientRect(),st=document.querySelector('#readStory');const sr=st&&st.getBoundingClientRect();
   return{txt:s.textContent.trim(),w:r.width,h:r.height,inView:r.left>=0&&r.right<=innerWidth+1,story:!!st,near:sr?Math.abs(sr.top-r.top)<4||r.top>=sr.bottom-1:null,stars:lastRes.stars}});
  t(!!res&&res.txt=='Share card'&&res.h>=32&&res.inView,tag+'after Check the result panel shows Share card ('+JSON.stringify(res)+')');
   if(await A.ev(()=>CONFIG.STORIES_UI===false)){} else t(!!res&&res.story&&res.near,tag+'result-panel Share card sits next to or under Read the story');
   if(await A.ev(()=>CONFIG.STORIES_UI===false))t(await A.ev(()=>!document.querySelector('#readStory')&&!!document.querySelector('#shareRes')),tag+'"Read the story" is hidden next to Share card while the Story UI is hidden');
  clear(dl);await p.evaluate(()=>document.querySelector('#shareRes').focus());await p.keyboard.press('Enter');
  const f2=await waitFile(dl,/^sysdraw-card-b1.*\.png$/);
  t(!!f2,tag+'Enter on the result-panel Share card downloads sysdraw-card-b1.png');
  if(f2){const info=pngInfo(fs.readFileSync(dl+'/'+f2));const s=await stats(dl+'/'+f2);
   t(info.sig&&info.w==1200&&info.h==630,tag+'result-panel card is a 1200x630 PNG');
   t(s.panel.dark>50&&s.left.colors>4,tag+'result-panel card has the diagram and left-column text');
   t(await A.ev(()=>SysDrawShare.cardInput().stars)===3,tag+'after a 3-star Check the card shows the Check stars')}
  await sleep(200);
  t(await A.ev(()=>document.activeElement&&document.activeElement.id)=='shareRes',tag+'focus stays on the result-panel Share card after download');
  if(w<900){await A.ev(()=>setDrawer(''));await sleep(300)}
  // ---- plain Export PNG unchanged ----
  clear(dl);await A.ev(()=>exportPNG());const f3=await waitFile(dl,/^sysdraw-design.*\.png$/);
  t(!!f3,tag+'plain Export PNG still downloads sysdraw-design.png');
  if(f3){const s=await stats(dl+'/'+f3);t(s.w!=1200||s.h!=630,tag+'Export PNG is still the plain diagram size, not the card ('+s.w+'x'+s.h+')')}
  // ---- free build ----
  await A.ev(sp=>{freeBuild();build(...sp)},B1);await sleep(200);
  clear(dl);await openFile();await p.evaluate(()=>document.querySelector('#share').click());const f4=await waitFile(dl,/^sysdraw-card.*\.png$/);
  t(f4=='sysdraw-card.png',tag+'free build card downloads as sysdraw-card.png ('+f4+')');
  t(await A.ev(()=>SysDrawShare.cardInput().title)=='Free build',tag+'free build card title is "Free build"');
  // ---- empty canvas still downloads ----
  await A.ev(()=>{freeBuild();g.nodes.length=0;g.edges.length=0;draw()});await sleep(150);
  clear(dl);await A.ev(()=>SysDrawShare.shareCard());const f5=await waitFile(dl,/^sysdraw-card.*\.png$/);
  t(!!f5&&pngInfo(fs.readFileSync(dl+'/'+f5)).w==1200,tag+'empty canvas still downloads a 1200x630 card');
  const v=await A.ev(()=>window.__csp||[]);csp.push(...v);
  t(csp.length==0,tag+'no CSP violations '+csp.join('|'));
  const ov=await A.ev(()=>document.documentElement.scrollWidth>innerWidth+1);t(!ov,tag+'no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})();
