// Shared RL rule hints and palette component labels are Day 3 (W3-2b) and are not checked here.
// W3-2a: backend scenario text names no third-party company, product or brand (C7 list), renamed titles and briefs
// render without clipping at 1440 and 375, and designs saved under the existing scenario ids still load unchanged.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const IDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
const RENAMED={b2:'The Viral Post',i3:'Kulhad Feed: Home Timeline',a1:'Kulhad Labs Flash Sale'};
const hits=arr=>arr.filter(x=>C7.test(x)).map(x=>x.match(C7)[0]+' in "'+x.slice(0,70)+'"');
// an element is clipped when its text is wider than its box and overflow is hidden, or it runs past its container
const clipped=(el)=>{if(!el)return 'missing';const cs=getComputedStyle(el);const hid=/hidden|clip/.test(cs.overflow+cs.overflowX+cs.overflowY);
  const par=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect();
  return (hid&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))||r.right>par.right+1||r.left<par.left-1||r.right>innerWidth+1?'clipped':'ok'};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
  await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);CONFIG.LIVE_TIERS.includes('Expert')||CONFIG.LIVE_TIERS.push('Expert')});
  const tag=w+' ';
  // ---- campaign picker ----
  await A.ev(()=>showCampaign());await sleep(500);
  const camp=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('.modal .mn .ti, [role=dialog] .mn .ti, .mn .ti')].map(e=>({text:e.textContent.trim(),clip:c(e)}))},clipped.toString());
  t(camp.length>=24,tag+'campaign lists the backend scenarios ('+camp.length+' tiles)');
  const ch=hits(camp.map(x=>x.text));t(ch.length===0,tag+'campaign titles: 0 C7 names'+(ch.length?' -- '+ch.join('; '):''));
  for(const [id,title] of Object.entries(RENAMED))t(camp.some(x=>x.text===title),tag+'campaign shows "'+title+'" ('+id+')');
  const cc=camp.filter(x=>x.clip!=='ok');t(cc.length===0,tag+'campaign titles not clipped'+(cc.length?' -- '+cc.map(x=>x.text+':'+x.clip).join(', '):''));
  await p.keyboard.press('Escape');await sleep(300);
  // ---- each backend scenario panel: title, brief, reqs, checklist labels/hints, model ----
  const all=[];
  for(const id of IDS){
   const r=await A.ev(id=>{const ok=openScenario(id,{quiet:true,fromLanding:true});document.querySelectorAll('details').forEach(d=>d.open=true);
     // run a check so the model answer renders
     const s=cur;doCheck();
     const panel=[...document.querySelectorAll('#sideBody h2, #sideBody .brief, #sideBody .req li, #sideBody .model')].map(e=>e.textContent.trim());
     const head=(document.querySelector('#scTitle')||{}).textContent||'';
     return{ok,id:cur&&cur.id,title:cur&&cur.title,panel,head,tips:(s.tips||[]),model:s.model||''}},id);
   if(w===375&&id===IDS[0]){await p.click('#btnPanel').catch(()=>{});await sleep(300)}
   t(r.ok!==false&&r.id===id,tag+id+' opens under its id');
   all.push(...r.panel,r.head,...r.tips,'model: '+r.model);
   if(RENAMED[id]||['b5','i1','i4','a2','e2','e4'].includes(id)){
    const cl=await p.evaluate(fn=>{const c=eval(fn);const q=s=>document.querySelector('#sideBody '+s);return{title:c(q('h2')),brief:c(q('.brief'))}},clipped.toString());
    t(cl.title==='ok'&&cl.brief==='ok',tag+id+' "'+r.title+'": panel title and brief not clipped '+JSON.stringify(cl));
    if(RENAMED[id])t(r.title===RENAMED[id],tag+id+' panel title is "'+RENAMED[id]+'" (got "'+r.title+'")');
   }
  }
  const ah=hits(all);t(ah.length===0,tag+'all 24 backend scenario panels, tips and models: 0 C7 names ('+all.length+' strings)'+(ah.length?' -- '+ah.join('; '):''));
  // ---- saved designs under existing ids load unchanged ----
  for(const id of ['b2','i3','a1','e2']){
   const saved={nodes:[{id:1,t:'client',x:30,y:190},{id:2,t:'lb',x:240,y:190},{id:3,t:'server',x:460,y:100},{id:4,t:'server',x:460,y:280},{id:5,t:'cache',x:690,y:190}],edges:[{a:1,b:2},{a:2,b:3},{a:2,b:4},{a:3,b:5}]};
   const r=await A.ev((id,saved)=>{localStorage.setItem('sysdraw.design.'+id,JSON.stringify(saved));openScenario(id,{quiet:true,fromLanding:true});loadDesign();
     return{nodes:g.nodes.map(n=>n.id+':'+n.t+':'+n.x+':'+n.y).join(','),edges:g.edges.map(e=>e.a+'>'+e.b).join(','),raw:localStorage.getItem('sysdraw.design.'+id)}},id,saved);
   t(r.nodes==='1:client:30:190,2:lb:240:190,3:server:460:100,4:server:460:280,5:cache:690:190'&&r.edges==='1>2,2>3,2>4,3>5'&&r.raw===JSON.stringify(saved),tag+'saved design under '+id+' loads with the same nodes and edges, stored text untouched');
  }
  t(errs.length===0,tag+'no page errors '+errs.join('|'));
  await b.close()}
 srv.close();})();
