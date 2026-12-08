// W3-1 accuracy fixes (A1 to A4). Real mouse for the canvas steps.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 // ---- A2 + A3: i5 (incident, DB with no replica). Server → Replica alone must not count. ----
 await A.ev(()=>openScenario('i5',{fromLanding:true}));await sleep(200);
 const base=await A.graph();const sql=base.nodes.find(n=>n.t=='sql'),srv=base.nodes.filter(n=>n.t=='server')[0];
 await A.dragPalette('replica',1000,520);let g=await A.graph();const rep=g.nodes.find(n=>n.t=='replica');t(!!rep,'replica dropped on the canvas with the mouse');
 await A.connectNodes(srv.id,rep.id);g=await A.graph();t(g.edges.some(e=>e.a==srv.id&&e.b==rep.id),'Server → Replica drawn');
 await A.click('#chk');
 const failed=()=>A.ev(()=>lastRes.rs.filter(r=>!r.ok).map(r=>r.label));
 t((await failed()).includes('Database has a replica / failover copy'),'Server → Replica alone fails "Database has a replica / failover copy"');
 const hint=await A.ev(()=>lastRes.rs.find(r=>/replica/.test(r.label)).hint);
 t(/synchronous or semi-sync/.test(hint)&&/lose the most recent writes/.test(hint)&&/DB → Replica/.test(hint),'A3: hint names DB → Replica and the sync / semi-sync trade-off: '+hint);
 await A.connectNodes(sql.id,rep.id);await A.click('#chk');
 t(!(await failed()).includes('Database has a replica / failover copy'),'DB → Replica passes the check');
 // delete the bad arrow; still passes (the DB edge carries it)
 await A.clickEdge(srv.id,rep.id);await p.keyboard.press('Delete');await sleep(60);await A.click('#chk');
 t(!(await failed()).includes('Database has a replica / failover copy')&&!(await A.graph()).edges.some(e=>e.a==srv.id&&e.b==rep.id),'removing the Server → Replica arrow keeps the check passing');
 // existing replica solutions still pass: i5 reference design, e1/e2-style region DB rule
 const sol=await A.ev(()=>{openScenario('i5',{fromLanding:true});build([['client',30,170],['lb',240,170],['server',450,90],['server',450,260],['cache',680,60],['sql',680,170],['replica',680,300],['mon',900,170]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6],[6,7],[6,8],[3,8]]);return doCheck().stars});
 t(sol==3,'i5 reference design with DB → Replica still earns 3 stars');
 // ---- A1: model answer text ----
 const a1=await A.ev(()=>SCENARIOS.find(s=>s.id=='a1').model);
 t(/atomic stock decrement is what prevents overselling/.test(a1)&&/queue absorbs the spike/.test(a1)&&!/shock absorber/.test(a1),'A1: a1 model credits the atomic stock decrement, not the queue, for preventing overselling');
 // ---- A4: label ----
 await A.ev(()=>{openScenario('b2',{fromLanding:true});setGraph()});await sleep(100);
 const pal=await A.ev(()=>[...document.querySelectorAll('.pi')].map(e=>e.innerText.replace(/\n/g,' ')).join('|'));
 t(/Message Queue \/ Log/.test(pal)&&!/Kafka\)/.test(pal),'A4: palette says "Message Queue / Log"');
 await A.dragPalette('queue',800,300);
 const nl=await A.ev(()=>{const n=g.nodes.find(n=>n.t=='queue'),gr=[...document.querySelectorAll('.node')].find(e=>e.textContent.includes('Message Queue')),r=gr.querySelector('rect').getBoundingClientRect(),tx=gr.querySelector('text').getBoundingClientRect();return{text:gr.querySelector('text').textContent,fits:tx.right<=r.right-4&&tx.left>=r.left&&tx.bottom<=r.bottom&&tx.top>=r.top,w:Math.round(tx.width),box:Math.round(r.width)}});
 t(nl.text=='Message Queue / Log'&&nl.fits,'A4: node label shows the full name and stays inside the node '+JSON.stringify(nl));
 const insp=await A.ev(()=>{inspect('queue');return document.querySelector('#sideBody').innerText});
 t(/Message Queue \/ Log/.test(insp),'A4: Inspect panel title uses the new name');
 t(!(await A.ev(()=>document.body.innerText)).includes('(Kafka)'),'no leftover "(Kafka)" label in the page');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();
