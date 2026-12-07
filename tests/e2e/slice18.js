// Grading integrity (W1-2): required components cap at 0★, unrelated components and backwards arrows cap at 1★,
// a kitchen-sink design never passes, every reference solution still gets 3★, and saved designs keep loading.
const {launch,api,sleep}=require('./lib');const SOL=require('./solutions');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const all=await A.ev(()=>[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS].map(s=>s.id));t(all.length==39,'39 scenarios (24 backend + 15 frontend)');
 // kitchen sink: every component, every pair wired both ways
 const ks=await A.ev(()=>[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS].map(s=>{const ts=Object.keys(s.track=='frontend'?FRONTEND_C:BACKEND_C),nodes=ts.map((t,i)=>({id:i+1,t,x:0,y:0})),edges=[];
  nodes.forEach(a=>nodes.forEach(c=>{if(a!=c)edges.push({a:a.id,b:c.id})}));const r=grade(s,{nodes,edges});return[s.id,r.stars,r.rs.filter(x=>!x.ok).map(x=>x.label)]}));
 const ksBad=ks.filter(x=>x[1]>1);t(!ksBad.length,'kitchen sink gets ≤1★ on all 39 scenarios '+JSON.stringify(ksBad));
 t(ks.every(x=>x[2].includes('Only components this brief needs')&&x[2].includes('Arrows point downstream (caller → callee)')),'kitchen sink fails both sanity rules everywhere');
 // b1 partial: Client → Server only
 const b1=await A.ev(()=>{const r=grade(findS('b1'),{nodes:[{id:1,t:'client',x:0,y:0},{id:2,t:'server',x:0,y:0}],edges:[{a:1,b:2}]});return{stars:r.stars,capped:r.capped}});
 t(b1.stars==0&&b1.capped=='Uses SQL DB','b1 Client → Server gets 0★, capped by "Uses SQL DB" '+JSON.stringify(b1));
 // every reference solution (backend incl. Expert, and frontend) still 3★
 const sols=await A.ev(sol=>{const g=(ts,es)=>({nodes:ts.map((t,i)=>({id:i+1,t,x:i*200,y:0})),edges:es.map(([a,c])=>({a,b:c}))});
  return[...Object.entries(sol).map(([id,[ts,es]])=>[id,grade(findS(id),g(ts,es))]),...Object.entries(FRONTEND_SOLUTIONS).map(([id,s])=>[id,grade(findS(id),g(s.nodes.map(n=>n[0]),s.edges))])].map(([id,r])=>[id,r.stars,r.rs.filter(x=>!x.ok).map(x=>x.label)])},SOL);
 const solBad=sols.filter(x=>x[1]<3);t(sols.length==39&&!solBad.length,`all ${sols.length} reference solutions grade 3★ `+JSON.stringify(solBad));
 // allow-lists cover required + reference solution
 const cover=await A.ev(sol=>[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS].filter(s=>{const a=allowSet(s),st=sol[s.id]?sol[s.id][0]:FRONTEND_SOLUTIONS[s.id].nodes.map(n=>n[0]);return!Array.isArray(s.allow)||![...s.required,...st].every(t=>a.has(t))}).map(s=>s.id),SOL);
 t(!cover.length,'every scenario has an allow-list covering required + reference solution '+cover.join(','));
 // variants a learner might reasonably draw
 const v=await A.ev(sol=>{const g=(ts,es)=>({nodes:ts.map((t,i)=>({id:i+1,t,x:0,y:0})),edges:es.map(([a,c])=>({a,b:c}))});const G=(id,ts,es)=>{const r=grade(findS(id),g(ts,es));return{stars:r.stars,capped:r.capped,hints:r.rs.filter(x=>!x.ok).map(x=>x.hint)}};
  const [bt,be]=sol.b2,fs=FRONTEND_SOLUTIONS.fb1;
  return{mondns:G('b2',[...bt,'mon','dns'],[...be,[6,3],[1,7]]),
   mobile:G('b2',['mobile',...bt.slice(1)],be),
   queue:G('b2',[...bt,'queue'],[...be,[3,6]]),
   back:G('b2',bt,[...be,[5,3]]),
   intoClient:G('b2',bt,[...be,[3,1]]),
   replica:G('i5',...sol.i5),
   feBack:G('fb1',fs.nodes.map(n=>n[0]),[...fs.edges,...fs.edges.filter(([a,c])=>fs.nodes[c-1][0]=='state-store').map(([a,c])=>[c,a])])}},SOL);
 t(v.mondns.stars==3,'b2 + Monitoring + DNS still 3★ (always-related components) '+JSON.stringify(v.mondns));
 t(v.mobile.stars==3,'b2 with a Mobile App instead of a Client still 3★ '+JSON.stringify(v.mobile));
 t(v.queue.stars==1&&v.queue.capped=='Only components this brief needs'&&v.queue.hints.some(h=>/Not needed here: Message Queue \/ Log\. Remove it\./.test(h)),'b2 + unrelated Queue capped at 1★, hint names the queue '+JSON.stringify(v.queue));
 t(v.back.stars==1&&v.back.hints.some(h=>/Reverse: SQL DB → Web\/App Server/.test(h)),'b2 + SQL → Server arrow capped at 1★, hint names the arrow '+JSON.stringify(v.back));
 t(v.intoClient.stars==1,'b2 + Server → Client arrow capped at 1★ '+JSON.stringify(v.intoClient));
 t(v.feBack.stars==3,'fb1 with State Store → Browser arrows (in-browser) still 3★ '+JSON.stringify(v.feBack));
 // UI: results say why the score is capped
 await A.ev(()=>{openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()});await sleep(200);
 const ui=await A.ev(()=>document.querySelector('#sideBody .score').innerText);
 t(/Capped at 0★/.test(ui)&&/Uses SQL DB/.test(ui),'results explain the cap: '+ui);
 // saved designs: an old saved design with an extra component still loads; earlier best is kept
 await A.ev(()=>{P.best.b1={stars:3,xp:155};P.best.b2={stars:3,xp:155};saveP();STORE.set('design.b2',JSON.stringify({nodes:[{id:1,t:'client',x:40,y:180},{id:2,t:'lb',x:240,y:180},{id:3,t:'server',x:460,y:100},{id:4,t:'server',x:460,y:280},{id:5,t:'sql',x:690,y:180},{id:6,t:'queue',x:690,y:360}],edges:[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6]].map(([a,b])=>({a,b}))}))});
 const sd=await A.ev(()=>{const ok=openScenario('b2');const n=SysDraw.graph.nodes.length;const r=doCheck();return{ok,n,stars:r.stars,best:P.best.b2.stars}});
 t(sd.ok&&sd.n==6&&sd.stars==1&&sd.best==3,'saved b2 design with a Queue loads (6 nodes), grades 1★, stored best stays 3★ '+JSON.stringify(sd));
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();
