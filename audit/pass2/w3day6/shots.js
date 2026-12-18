// usage: node shots.js <before|after> <outdir> <repo root>   (run from tests/e2e so puppeteer resolves)
const {launch,api,sleep}=require('/workspace/sysdraw/tests/e2e/lib');
const [,,tag,out,root]=process.argv;const fs=require('fs'),http=require('http'),path=require('path');fs.mkdirSync(out,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const BASE='http://localhost:'+srv.address().port+'/';
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
  await p.goto(BASE+'?app=1');await sleep(600);
  await A.ev(()=>{localStorage.clear()});await p.reload();await sleep(700);await A.ev(()=>{Onboarding.active&&Onboarding.finish(true)});
  const panel=async()=>{if(w===375){await A.ev(()=>setDrawer('side'));await sleep(500)}};
  const sideShot=async name=>{const el=await p.$('#side');const box=await el.boundingBox();
    if(w===375)await p.screenshot({path:out+'/'+tag+'-'+name+'-'+w+'.png'});
    else await p.screenshot({path:out+'/'+tag+'-'+name+'-'+w+'.png',clip:{x:0,y:0,width:Math.ceil(box.x+box.width+4),height:h}});};
  // set cur directly, as the Day 5 shots did, so later scenarios are not blocked by campaign locks
  const openS=async id=>{await A.ev(id=>{const s=findS(id);if(s.track&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});cur=s;lastRes=null;revealed=new Set();if(typeof tipsShown!=='undefined')tipsShown=0;setGraph(s.start);updateHeader();setTab('brief');document.querySelector('#toasts').innerHTML=''},id);await sleep(200)};
  for(const [id,kind] of [['b3','backend'],['fi3','frontend']]){
   await openS(id);await panel();await A.ev(()=>{document.querySelector('#sideBody').scrollTop=0});await sideShot('brief-'+kind+'-'+id);
   console.log(tag,w,id,'opened',await A.ev(()=>cur&&cur.id),'switch',await A.ev(()=>!!document.querySelector('.briefsw')));
   if(tag==='after'){
    await A.ev(()=>{const x=[...document.querySelectorAll('.briefsw button')].find(b=>/Hinglish/.test(b.textContent));x&&x.click()});await sleep(300);
    await sideShot('brief-hinglish-'+kind+'-'+id);
    const m=await A.ev(()=>{const br=document.querySelector('#sideBody .brief');return{text:br.textContent.slice(0,60),lang:br.getAttribute('lang')}});console.log(tag,w,id,'hinglish',JSON.stringify(m));
    await A.ev(()=>{const x=[...document.querySelectorAll('.briefsw button')].find(b=>/Standard/.test(b.textContent));x&&x.click()});await sleep(200);
   }
   for(let k=1;k<=4;k++){
    await A.ev(()=>{document.querySelector('#toasts').innerHTML=''});
    await p.click('#hint');await sleep(450);
    const tt=await A.ev(()=>document.querySelector('#toasts').innerText.replace(/\s+/g,' ').trim());
    await p.screenshot({path:out+'/'+tag+'-hint'+k+'-'+kind+'-'+id+'-'+w+'.png'});
    await panel();await A.ev(()=>{document.querySelector('#sideBody').scrollTop=0});await sideShot('hint'+k+'-panel-'+kind+'-'+id);
    console.log(tag,w,id,'hint',k,JSON.stringify(tt));
   }
   await A.ev(()=>{document.querySelector('#toasts').innerHTML=''});
  }
  await A.ev(()=>{openReader('caching','story')});await sleep(1800);
  await p.screenshot({path:out+'/'+tag+'-story-caching-'+w+'.png'});
  console.log(tag,w,'story lang',await A.ev(()=>{const a=document.querySelector('#reader article');return a?a.getAttribute('lang'):null}));
  await A.ev(()=>{Reader.setMode('standard')});await sleep(500);
  await p.screenshot({path:out+'/'+tag+'-standard-caching-'+w+'.png'});
  console.log(tag,w,'standard lang',await A.ev(()=>{const a=document.querySelector('#reader article');return a?a.getAttribute('lang'):null}));
  await b.close();
 }
 srv.close()})();
