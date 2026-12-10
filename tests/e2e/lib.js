const puppeteer=require('puppeteer-core');const fs=require('fs');const path=require('path');
// APP is the workspace URL. The landing page is what a normal visit to / (or index.html) shows;
// existing tests boot the canvas with ?app=1 so they keep asserting against the editor.
// Pass {landing:true} (and a URL without ?app=1) to test the landing page itself.
const APP_FILE='file://'+path.resolve(__dirname,'../../index.html');
const APP=APP_FILE+'?app=1';
const CHROME=process.env.CHROME||'/usr/bin/google-chrome';
function workspaceUrl(url){
 if(!url||url==='about:blank')return url;
 try{const u=new URL(url);if(u.searchParams.get('app')==='1')return url;if(/^(#show=|#selftest)/.test(u.hash||''))return url;u.searchParams.set('app','1');return u.href}catch(e){return url}
}

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(url=APP,opts={}){
 if(!opts.landing)url=workspaceUrl(url);
 const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--allow-file-access-from-files'],defaultViewport:{width:1440,height:900},userDataDir:opts.udd});
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('console',m=>{if(m.type()=='error')errs.push('console: '+m.text())});
 const dl=opts.dl||'/tmp/sd-dl';fs.rmSync(dl,{recursive:true,force:true});fs.mkdirSync(dl,{recursive:true});
 const cdp=await p.createCDPSession();await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dl}).catch(()=>cdp.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:dl}));
 await p.goto(url);await sleep(500);
 if(!opts.keepTour)await p.evaluate(()=>{if(typeof Onboarding!='undefined'&&Onboarding.active)Onboarding.finish(true)}).catch(()=>{});return{b,p,errs,dl}}
function api(p){
 const ev=(f,...a)=>p.evaluate(f,...a);
 return{
  ev,
  graph:()=>ev(()=>JSON.parse(JSON.stringify(SysDraw.graph))),
  async dragPalette(type,x,y){const h=await p.$(`.pi[data-t="${type}"]`)||(await p.$$('.pi'))[await ev(t=>Object.keys(C).indexOf(t),type)];await h.evaluate(e=>e.scrollIntoView({block:'nearest'}));const bb=await h.boundingBox();
   await p.mouse.move(bb.x+20,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(x,y,{steps:12});await p.mouse.up();await sleep(150)},
  // screen center of node by id
  nodeBox:id=>ev(id=>{const n=SysDraw.graph.nodes.find(n=>n.id==id);const r=document.querySelector('#cv').getBoundingClientRect();const pan=SysDraw.pan;return{x:r.left+pan.x+n.x,y:r.top+pan.y+n.y,w:180,h:68}},id),
  async moveNode(id,dx,dy){const b=await this.nodeBox(id);await p.mouse.move(b.x+100,b.y+15);await p.mouse.down();await p.mouse.move(b.x+100+dx,b.y+15+dy,{steps:10});await p.mouse.up();await sleep(80)},
  async connectNodes(a,bId){const A=await this.nodeBox(a),B=await this.nodeBox(bId);await p.mouse.move(A.x+A.w,A.y+A.h/2);await p.mouse.down();await p.mouse.move(B.x+B.w/2,B.y+B.h/2,{steps:12});await p.mouse.up();await sleep(80)},
  async clickNode(id){const b=await this.nodeBox(id);await p.mouse.click(b.x+100,b.y+12);await sleep(80)},
  async pan(x,y,dx,dy){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:10});await p.mouse.up();await sleep(80)},
  // File → Clear canvas now asks first; this clicks it and confirms
  async clear(){await ev(()=>document.querySelector('#clr').click());await sleep(60);if(await ev(()=>!!document.querySelector('#modal.on #cfOk'))){await ev(()=>document.querySelector('#cfOk').click());await sleep(60)}},
  async click(sel){await p.click(sel);await sleep(150)},
  async clickEdge(a,bb){const pt=await ev(([a,bb])=>{const g=SysDraw.graph,A_=g.nodes.find(n=>n.id==a),B=g.nodes.find(n=>n.id==bb);const p1=edgePt(A_,ctr(B)),q=edgePt(B,ctr(A_));const r=document.querySelector('#cv').getBoundingClientRect();
   for(let t=.5;t<.95;t+=.05)for(const tt of [t,1-t]){const x=r.left+pan.x+p1.x+(q.x-p1.x)*tt,y=r.top+pan.y+p1.y+(q.y-p1.y)*tt,e=document.elementFromPoint(x,y);if(e&&e.classList.contains('ehit')&&e.dataset.a==a&&e.dataset.b==bb)return{x,y}}return null},[a,bb]);
   if(!pt)throw new Error('edge not clickable '+a+'->'+bb);await p.mouse.click(pt.x,pt.y);await sleep(50)},
  lastId:()=>ev(()=>Math.max(...SysDraw.graph.nodes.map(n=>n.id)))
 }}
module.exports={launch,api,sleep,APP,APP_FILE,workspaceUrl};
