// New live scenarios: every live scenario is 3-star solvable, XP/badge reachability, and mouse-solve Search + Auth scenarios.
const {launch,api,sleep}=require('./lib');const SOL=require('./solutions');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const live=await A.ev(()=>liveScenarios().map(s=>s.id));t(live.length==20,'20 live scenarios: '+live.join(','));
 t(live.every(id=>SOL[id]),'every live scenario has a reference solution');
 const res=await A.ev(sol=>Object.entries(sol).map(([id,[ts,es]])=>{const g={nodes:ts.map((t,i)=>({id:i+1,t,x:i*200,y:0})),edges:es.map(([a,b])=>({a,b}))};const r=grade(findS(id),g);return[id,r.stars,r.rs.filter(x=>!x.ok).map(x=>x.label).join('; ')]}),SOL);
 const bad=res.filter(r=>r[1]<3);t(!bad.length,'all reference solutions grade 3★ '+JSON.stringify(bad));
 const empty=await A.ev(()=>liveScenarios().map(s=>[s.id,grade(s,s.start||{nodes:[],edges:[]}).stars]).filter(x=>x[1]>0));t(!empty.length,'no live scenario passes from its starting state '+JSON.stringify(empty));
 const meta=await A.ev(()=>liveScenarios().map(s=>({id:s.id,ok:!!(s.brief&&s.stats&&s.reqs&&s.reqs.length&&s.rules.length&&s.model&&s.learn&&s.learn.concepts.length>=2&&s.learn.concepts.every(c=>Concepts.get(c))&&scenarioRules(s).every(r=>r.hint))})).filter(x=>!x.ok));
 t(!meta.length,'every live scenario has brief, targets, requirements, rules with hints, model answer, 2+ valid learn concepts '+JSON.stringify(meta));
 const xp=await A.ev(()=>{const per=s=>Math.round(TIER_XP[s.tier])+Math.round(TIER_XP[s.tier]*.25)+30;const L=liveScenarios();return{max:L.reduce((a,s)=>a+per(s),0),byTier:TIERS.map(t=>[t,L.filter(s=>s.tier==t).length,L.filter(s=>s.tier==t).reduce((a,s)=>a+per(s),0)])}});
 t(xp.max>=5500,'max reachable XP '+xp.max+' (Principal at 5000) '+JSON.stringify(xp.byTier));
 // simulate a perfect run through award() to confirm the real XP code agrees and Principal is reached
 const run=await A.ev(sol=>{STORE.clear();P=defProfile();for(const s of liveScenarios()){const [ts,es]=sol[s.id];const g={nodes:ts.map((t,i)=>({id:i+1,t,x:0,y:0})),edges:es.map(([a,b])=>({a,b}))};award(s,grade(s,g),true)}
  const again=liveScenarios().map(s=>award(s,{stars:3},true).gained).reduce((a,b)=>a+b,0);return{xp:P.xp,level:levelOf(P.xp).title,again,ach:visibleAch().filter(a=>!P.ach[a[0]]).map(a=>a[0]),vis:visibleAch().map(a=>a[0])}},SOL);
 t(run.level=='Principal Architect'&&run.again==0,`perfect run via award(): ${run.xp} XP → ${run.level}; replays add ${run.again}`);
 t(run.vis.includes('adv')&&run.vis.includes('auth')&&run.vis.includes('search')&&!run.vis.includes('exp'),'visible badges now include Builder of Systems, Gatekeeper, Search Party; Grand Architect still hidden ('+run.vis.length+')');
 const unreachedByPlay=run.ach.filter(a=>!['streak3','streak7','placer','wirer','sim','creator','fbeg','fint','fadv','flive','fmedia'].includes(a));t(!unreachedByPlay.length,'every scenario/XP/star badge unlocked by the perfect run (remaining are activity badges: '+run.ach.join(',')+')');
 await A.ev(()=>{STORE.clear();P=defProfile();updateHeader()});
 // --- mouse-solve: unlock progression up to the targets, then build by hand ---
 const unlock=async ids=>A.ev(ids=>{ids.forEach(id=>P.best[id]={stars:3,xp:1});saveP()},ids);
 const solveByMouse=async(id,layout,edges,del=[])=>{t(await A.ev(id=>openScenario(id),id),'open '+id);
  for(const [a,bb] of del){await A.clickEdge(a,bb);await p.keyboard.press('Delete');await sleep(40)}
  const start=(await A.graph()).nodes.length;for(const [type,x,y] of layout)await A.dragPalette(type,x,y);
  const ids=(await A.graph()).nodes.map(n=>n.id);const ref=i=>typeof i=='string'?Number(i):ids[start+i];
  for(const [a,bb] of edges)await A.connectNodes(ref(a),ref(bb));await A.click('#chk');
  const r=await A.ev(()=>({stars:lastRes.stars,fail:lastRes.rs.filter(x=>!x.ok).map(x=>x.label).concat(lastRes.stars<3?[JSON.stringify(SysDraw.graph)]:[])}));t(r.stars==3,`${id} solved by mouse: ${r.stars}★ ${r.fail.join('; ')}`);return r};
 // b6 Sign In, Please (Auth): empty start. layout indexes 0..4
 await unlock(['b1','b2','b3','b4','b5']);
 await solveByMouse('b6',[['client',430,200],['server',700,200],['auth',980,200],['sql',980,420],['cache',700,420]],[[0,1],[1,2],[2,3],[2,4]]);
 const side=await A.ev(()=>document.querySelector('#sideBody').innerText);t(/MODEL ANSWER/i.test(side)&&/Auth Service/.test(side),'b6 shows model answer after solving');
 // i8 Search incident: start has 5 nodes (ids 1..5); add queue, worker, search
 await unlock(['b6','i1','i2','i3','i4','i5','i6','i7']);
 await solveByMouse('i8',[['queue',640,560],['worker',900,560],['search',900,390]],[['3',0],['4',0],[0,1],[1,2],['3',2]]);
 // i7 Auth incident: delete Client→LB, insert Rate Limiter in front, add Redis + Monitoring
 await solveByMouse('i7',[['rl',420,420],['cache',420,600],['mon',700,520]],[['1',0],[0,'2'],[0,1],[2,'5']],[[1,2]]);
 // a6 SSO (Auth, Advanced): build from scratch
 await unlock(['i8','a1','a2','a3','a4','a5']);
 await A.ev(()=>document.querySelector('#clr').click());
 await solveByMouse('a6',[['client',420,120],['rl',420,300],['gw',620,300],['micro',880,120],['micro',880,300],['micro',880,480],['auth',620,520],['cache',420,520],['sql',620,700],['mon',880,680]],
  [[0,1],[1,2],[2,3],[2,4],[2,5],[2,6],[2,7],[6,8],[9,5]]);
 // campaign map: Advanced live, Expert coming soon
 await A.click('#btnMap');const camp=await A.ev(()=>({soon:document.querySelectorAll('#mbox .mn.soon').length,txt:document.querySelector('#mbox').innerText}));
 t(camp.soon==4&&/\/ 60 stars/.test(camp.txt),'campaign: 4 Expert cards Coming soon, star total 60');await p.keyboard.press('Escape');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();
