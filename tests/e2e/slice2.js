const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 t(await A.ev(()=>!document.querySelector('#goPro')&&!document.querySelector('#proTag')),'Go Pro button and Pro tag removed');
 await A.click('.dd>button');const menu=await A.ev(()=>document.querySelector('.ddm').innerText);t(!/🔒/.test(menu),'File menu has no locks: '+menu.replace(/\n/g,' / '));
 await p.keyboard.press('Escape');await A.click('#btnMap');const camp=await A.ev(()=>document.querySelector('#mbox').innerText);t(!/💎|\(Pro\)|\bPro\b/.test(camp),'campaign map has no Pro/💎 markers');
 t(await A.ev(()=>document.querySelectorAll('#mbox .mn.pro').length)==0,'no .pro cards');await p.keyboard.press('Escape');
 await A.ev(()=>showPricing('x'));t(await A.ev(()=>!document.querySelector('#modal.on')),'pricing modal never opens');
 t(await A.ev(()=>activateLicense('SYSD-TEST-0001-ABCD')).then(v=>!v),'license activation disabled');
 const src=await A.ev(()=>document.documentElement.outerHTML);t(!/money-back|SYSD-DEMO/.test(src),'no money-back / demo key in DOM');
 // model answers free on intermediate: inject solved state & check i1 with fixed design
 await A.ev(()=>{['b1','b2','b3','b4','b5'].forEach(id=>P.best[id]={stars:3,xp:155})});await A.ev(()=>openScenario('i1'));
 // fix incident via mouse: delete server->worker edges, add queue, connect
 const ids=await A.ev(()=>SysDraw.graph.edges.filter(e=>tp(SysDraw.graph,e.b)=='worker').map(e=>[e.a,e.b]));
 for(const [a,bb] of ids){await A.clickEdge(a,bb);await p.keyboard.press('Delete');await sleep(50)}
 t(ids.length==2&&(await A.graph()).nodes.length==6&&(await A.graph()).edges.length==5,'deleted 2 sync Server→Worker edges by mouse');
 await A.dragPalette('queue',900,560);const q=await A.lastId();const srv=await A.ev(()=>SysDraw.graph.nodes.filter(n=>n.t=='server').map(n=>n.id));const wk=await A.ev(()=>SysDraw.graph.nodes.find(n=>n.t=='worker').id);
 await A.connectNodes(srv[0],q);await A.connectNodes(srv[1],q);await A.connectNodes(q,wk);await A.click('#chk');
 const res=await A.ev(()=>({fails:lastRes.rs.filter(x=>!x.ok).map(x=>x.label),e:JSON.stringify(SysDraw.graph.edges),stars:lastRes.stars,side:document.querySelector('#sideBody').innerText}));t(res.stars==3,'i1 incident solved with mouse, stars='+res.stars+' '+res.fails+res.e);t(/MODEL ANSWER/i.test(res.side)&&!/Pro feature/.test(res.side),'model answer shown free on Intermediate');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();
