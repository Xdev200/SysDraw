// W3-2b: rendered frontend campaign tiles and scenario panels (title, brief, reqs, checklist labels and hints, model),
// backend checklist labels and hints, both palettes and Inspect text for all 49 components, and the landing demo nodes
// name no third-party company, product or brand (C7 list). Renamed titles and palette labels fit at 1440 and 375, and
// frontend designs saved under fi1, fi2, fa1, fa2 load unchanged.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const FIDS=['fb1','fb2','fb3','fb4','fb5','fi1','fi2','fi3','fi4','fi5','fa1','fa2','fa3','fa4','fa5'];
const BIDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
const RENAMED={fi1:'Kulhad Feed: Photo Stream',fi2:'Kulhad Feed: Home Timeline (Frontend)',fa1:'Video Watch Page',fa2:'Streaming Browse Page'};
const hits=arr=>arr.filter(x=>typeof x==='string'&&C7.test(x)).map(x=>x.match(C7)[0]+' in "'+x.slice(0,70)+'"');
const clipped=(el)=>{if(!el)return 'missing';const cs=getComputedStyle(el);const hid=/hidden|clip/.test(cs.overflow+cs.overflowX+cs.overflowY);
  const par=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect();
  return (hid&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))||r.right>par.right+1||r.left<par.left-1||r.right>innerWidth+1?'clipped':'ok'};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const tag=w+' ';
  // ---- frontend campaign + scenario panels, palettes, inspect ----
  {const {b,p,errs}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
  await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);setTrack('frontend')});
  await A.ev(()=>{FRONTEND_SCENARIOS.forEach(s=>P.best[s.id]={stars:3,xp:1});showCampaign()});await sleep(500);
  const camp=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('.mn .ti')].map(e=>({text:e.textContent.trim(),clip:c(e)}))},clipped.toString());
  t(camp.length>=15,tag+'frontend campaign lists its scenarios ('+camp.length+' tiles)');
  const ch=hits(camp.map(x=>x.text));t(ch.length===0,tag+'frontend campaign titles: 0 C7 names'+(ch.length?' -- '+ch.join('; '):''));
  for(const [id,title] of Object.entries(RENAMED))t(camp.some(x=>x.text===title),tag+'campaign shows "'+title+'" ('+id+')');
  const cc=camp.filter(x=>x.clip!=='ok');t(cc.length===0,tag+'frontend campaign titles not clipped'+(cc.length?' -- '+cc.map(x=>x.text+':'+x.clip).join(', '):''));
  await p.keyboard.press('Escape');await sleep(300);
  const all=[];
  for(const id of FIDS){
   const r=await A.ev(id=>{const ok=openScenario(id,{quiet:true,fromLanding:true});
     // reveal every checklist hint, then run a check so the model answer renders
     grade(cur,g).rs.forEach(x=>revealed.add(x.label));renderSide();doCheck();grade(cur,g).rs.forEach(x=>revealed.add(x.label));renderSide();
     document.querySelectorAll('details').forEach(d=>d.open=true);
     const panel=[...document.querySelectorAll('#sideBody h2, #sideBody .brief, #sideBody .req li, #sideBody .rule, #sideBody .h, #sideBody .model, #sideBody .chip')].map(e=>e.textContent.trim());
     const head=(document.querySelector('#scTitle')||{}).textContent||'';
     return{ok,id:cur&&cur.id,title:cur&&cur.title,panel,head,hints:panel.filter(x=>x).length,rules:[...document.querySelectorAll('#sideBody .h')].length}},id);
   if(w===375&&id===FIDS[0]){await p.click('#btnPanel').catch(()=>{});await sleep(300)}
   t(r.ok!==false&&r.id===id,tag+id+' opens under its id');
   all.push(...r.panel,r.head);
   if(RENAMED[id]||id==='fb4'||id==='fi3'){
    const cl=await p.evaluate(fn=>{const c=eval(fn);const q=s=>document.querySelector('#sideBody '+s);return{title:c(q('h2')),brief:c(q('.brief'))}},clipped.toString());
    t(cl.title==='ok'&&cl.brief==='ok',tag+id+' "'+r.title+'": panel title and brief not clipped '+JSON.stringify(cl));
    if(RENAMED[id])t(r.title===RENAMED[id],tag+id+' panel title is "'+RENAMED[id]+'" (got "'+r.title+'")');
   }
  }
  const ah=hits(all);t(ah.length===0,tag+'all 15 frontend scenario panels, checklist labels/hints and models: 0 C7 names ('+all.length+' strings)'+(ah.length?' -- '+ah.slice(0,8).join('; '):''));
  // ---- backend checklist labels and hints (shared RL rules) ----
  const back=[];
  for(const id of BIDS){
   const r=await A.ev(id=>{if(curTrack!=='backend')setTrack('backend');openScenario(id,{quiet:true,fromLanding:true});
     grade(cur,g).rs.forEach(x=>revealed.add(x.label));doCheck();grade(cur,g).rs.forEach(x=>revealed.add(x.label));renderSide();
     return[...document.querySelectorAll('#sideBody .rule, #sideBody .h, #sideBody .chip')].map(e=>e.textContent.trim())},id);
   back.push(...r);
  }
  const bh=hits(back);t(back.length>=100&&bh.length===0,tag+'backend checklist labels, hints and required chips across 24 scenarios: 0 C7 names ('+back.length+' strings)'+(bh.length?' -- '+bh.slice(0,8).join('; '):''));
  // ---- palettes and Inspect for all 49 components ----
  const comp=[];
  for(const tr of ['backend','frontend']){
   // Inspect text = the component's own heading and description (h2 + first p). The concept card under it is study-guide content (dictionary bot), checked separately.
   const r=await A.ev(tr=>{setTrack(tr);const pal=[...document.querySelectorAll('#pal .pi')].map(e=>e.textContent.trim());const ins=[];
     for(const k of Object.keys(C)){inspect(k);const sb=document.querySelector('#sideBody');ins.push(sb.querySelector('h2').textContent.trim()+' | '+sb.querySelector('p').textContent.trim());}
     const labels=Object.keys(C).map(k=>C[k][1]);return{pal,ins,labels,n:Object.keys(C).length}},tr);
   comp.push(...r.pal,...r.ins);
   const ph=hits([...r.pal,...r.ins]);t(r.pal.length===r.n&&ph.length===0,tag+tr+' palette ('+r.pal.length+' items) and Inspect text: 0 C7 names'+(ph.length?' -- '+ph.slice(0,6).join('; '):''));
   if(tr==='backend'){
    if(w===375){const b=await p.$('button[aria-label*=Parts i]');}
    if(w===375){await A.ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Parts/.test((x.getAttribute('aria-label')||x.textContent).trim()));b&&b.click()});await sleep(500)}
    const fit=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('#pal .pi span:last-child')].map(e=>({text:e.textContent.trim(),clip:c(e)}))},clipped.toString());
    const bad=fit.filter(x=>x.clip!=='ok');t(bad.length===0,tag+'backend palette labels not clipped'+(bad.length?' -- '+bad.map(x=>x.text+':'+x.clip).join(', '):''));
    for(const l of ['In-memory Cache','Object Storage','Search Index'])t(r.labels.includes(l),tag+'backend palette has "'+l+'"');
   }
  }
  // ---- saved frontend designs under existing ids load unchanged ----
  for(const id of ['fi1','fi2','fa1','fa2']){
   const saved={nodes:[{id:1,t:'browser-client',x:40,y:200},{id:2,t:'bff',x:260,y:200},{id:3,t:'state-store',x:40,y:380},{id:4,t:'image-cdn',x:480,y:200},{id:5,t:'cdn',x:480,y:60}],edges:[{a:1,b:2},{a:1,b:3},{a:1,b:4},{a:4,b:5}]};
   const r=await A.ev((id,saved)=>{setTrack('frontend');localStorage.setItem('sysdraw.design.'+id,JSON.stringify(saved));openScenario(id,{quiet:true,fromLanding:true});loadDesign();
     return{nodes:g.nodes.map(n=>n.id+':'+n.t+':'+n.x+':'+n.y).join(','),edges:g.edges.map(e=>e.a+'>'+e.b).join(','),raw:localStorage.getItem('sysdraw.design.'+id)}},id,saved);
   t(r.nodes==='1:browser-client:40:200,2:bff:260:200,3:state-store:40:380,4:image-cdn:480:200,5:cdn:480:60'&&r.edges==='1>2,1>3,1>4,4>5'&&r.raw===JSON.stringify(saved),tag+'saved frontend design under '+id+' loads with the same nodes and edges, stored text untouched');
  }
  t(errs.length===0,tag+'no page errors '+errs.join('|'));
  await b.close()}
  // ---- landing copy ----
  {const {b,p,errs}=await launch(BASE,{landing:true});const A=api(p);await p.setViewport({width:w,height:h});await sleep(600);
   const r=await A.ev(()=>document.getElementById('landing').innerText.split('\n').map(x=>x.trim()).filter(Boolean));
   const lh=hits(r);t(r.length>3&&lh.length===0,tag+'landing: 0 C7 names ('+r.length+' strings)'+(lh.length?' -- '+lh.join('; '):''));
   t(r.join(' ').includes('Free Open source Works offline No ads'),tag+'landing shows the Free · Open source · Works offline · No ads promise');
   t(!r.some(x=>/Guru Dakshina|Preview:/i.test(x)),tag+'landing hides Guru Dakshina and the preview note when no link is set');
   t(errs.length===0,tag+'landing: no page errors '+errs.join('|'));
   await b.close()}
 }
 srv.close();})();
