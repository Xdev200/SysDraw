const {chromium}=require('playwright-core');const fs=require('fs');
const BASE='http://localhost:8765/';const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
const app=async p=>{await p.goto(BASE+'?app=1');await sl(700);await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
async function axe(p){await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,targets:v.nodes.slice(0,6).map(n=>n.target.join(' ')+(n.any[0]&&n.any[0].data&&n.any[0].data.contrastRatio?` [${n.any[0].data.contrastRatio}:1 fg ${n.any[0].data.fgColor} bg ${n.any[0].data.bgColor} ${n.any[0].data.fontSize}]`:''))}))})}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
// AXE
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},
 appFirst:async()=>{await app(p)},
 checkResult:async()=>{await app(p);await p.evaluate(()=>{document.body.classList.add('nofx');SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()})},
 campaign:async()=>{await app(p);await p.evaluate(()=>showCampaign())},
 learn:async()=>{await app(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},
 profile:async()=>{await app(p);await p.evaluate(()=>showProfile())},
 inspect:async()=>{await app(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};for(const [k,f] of Object.entries(screens)){await ctx.clearCookies();await p.goto(BASE+'?app=1');await p.evaluate(()=>localStorage.clear());await f();R.axe[k]=await axe(p)}
// keyboard tab order on app
await p.evaluate(()=>localStorage.clear());await app(p);
R.tab=[];for(let i=0;i<40;i++){await p.keyboard.press('Tab');R.tab.push(await p.evaluate(()=>{const e=document.activeElement;return e?(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className?'.'+String(e.className).split(' ')[0]:''))+' '+(e.textContent||'').trim().slice(0,22):'none'}))}
R.paletteFocusable=await p.evaluate(()=>[...document.querySelectorAll('.pi')].filter(e=>e.tabIndex>=0).length+'/'+document.querySelectorAll('.pi').length);
R.svgNodesFocusable=await p.evaluate(()=>{build([['client',40,180],['server',300,180]],[[1,2]]);return [...document.querySelectorAll('#ng g')].filter(e=>e.tabIndex>=0).length});
// live regions
R.liveRegions=await p.evaluate(()=>[...document.querySelectorAll('[aria-live],[role=status],[role=alert]')].map(e=>e.id||e.className));
// modal semantics
R.modal=await p.evaluate(()=>{showCampaign();const m=document.querySelector('#mbox');return{role:m.getAttribute('role'),ariaModal:m.getAttribute('aria-modal'),focusInside:m.contains(document.activeElement)}});
await p.evaluate(()=>closeModal());
// touch target sizes
R.small=await p.evaluate(()=>[...document.querySelectorAll('header button, .tabs button, #chip')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [e.id||e.textContent.trim().slice(0,14),Math.round(r.width),Math.round(r.height)]}));
// contrast pairs (computed)
R.contrast=await p.evaluate(()=>{const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
 const bgOf=e=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c))return c;e=e.parentElement}return 'rgb(255,255,255)'};
 const sels=['#scTitle','#scTitle b','#xpTxt','#lvlTitle','.tip','.brief','.mut','.lcard span','.affd','.affnote','.badge.t-Beginner','.badge.b-pro','.tabs button','.tabs button.on','.pi span:last-child','header button','button.pri','.node text','.chipc','.req li','#sideBody h3','.stat small'];
 return sels.map(s=>{const e=document.querySelector(s);if(!e)return[s,'absent'];const cs=getComputedStyle(e);const fg=cs.color,bg=bgOf(e);const a=lum(fg),bb=lum(bg);const r=(Math.max(a,bb)+.05)/(Math.min(a,bb)+.05);return[s,fg,bg,cs.fontSize,cs.fontWeight,cs.fontStyle,r.toFixed(2)]})});
// node text fill
R.nodeText=await p.evaluate(()=>{const t=document.querySelector('.node text');return t?getComputedStyle(t).fill:null});
// tip pill specifics
R.tip=await p.evaluate(()=>{const e=document.querySelector('.tip');const cs=getComputedStyle(e);return{color:cs.color,bg:cs.backgroundColor,fs:cs.fontSize,opacity:cs.opacity,text:e.textContent}});
// PERF: 40 nodes, 60 edges, drag latency
R.perf=await p.evaluate(()=>{const spec=[],ed=[];const types=Object.keys(C);for(let i=0;i<40;i++)spec.push([types[i%types.length],40+(i%8)*200,40+Math.floor(i/8)*110]);for(let i=1;i<=60;i++)ed.push([((i*7)%40)+1,((i*13)%40)+1]);build(spec,ed.filter(([a,b])=>a!=b));
 const t0=performance.now();for(let i=0;i<100;i++)draw();const per=(performance.now()-t0)/100;return{nodes:SysDraw.graph.nodes.length,edges:SysDraw.graph.edges.length,drawMsAvg:+per.toFixed(2),domNodes:document.querySelectorAll('#cv *').length}});
// real drag of a node with 40 nodes: measure frame times
await p.evaluate(()=>{window._ft=[];let last=performance.now();(function f(){const n=performance.now();_ft.push(n-last);last=n;if(_ft.length<400)requestAnimationFrame(f)})()});
const box=await p.evaluate(()=>{const n=SysDraw.graph.nodes[0];const r=document.querySelector('#cv').getBoundingClientRect();return{x:r.left+SysDraw.pan.x+n.x+100,y:r.top+SysDraw.pan.y+n.y+15}});
await p.mouse.move(box.x,box.y);await p.mouse.down();for(let i=0;i<120;i++){await p.mouse.move(box.x+i*3,box.y+i)}await p.mouse.up();
R.dragFrames=await p.evaluate(()=>{const f=_ft.slice(5).sort((a,b)=>a-b);return{frames:f.length,p50:+f[f.length>>1].toFixed(1),p95:+f[Math.floor(f.length*.95)].toFixed(1),max:+f[f.length-1].toFixed(1)}});
// memory on scenario switch
const cdp=await ctx.newCDPSession(p);await cdp.send('HeapProfiler.enable');
const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return (await p.evaluate(()=>performance.memory.usedJSHeapSize))};
await p.evaluate(()=>{localStorage.clear();Object.values(BACKEND_SCENARIOS).forEach(s=>P.best[s.id]={stars:3,xp:1})});
const h0=await heap();const ids=['b1','b2','b3','b4','b5','b6','i1','i2'];
for(let k=0;k<30;k++)for(const id of ids)await p.evaluate(id=>SysDraw.openScenario(id),id);
const h1=await heap();for(let k=0;k<30;k++)for(const id of ids)await p.evaluate(id=>SysDraw.openScenario(id),id);const h2=await heap();
R.heap={baselineMB:(h0/1e6).toFixed(2),after240MB:(h1/1e6).toFixed(2),after480MB:(h2/1e6).toFixed(2),listeners:await p.evaluate(()=>typeof getEventListeners)};
// refresh mid-build
await p.evaluate(()=>localStorage.clear());await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');SysDraw.addNode('client',40,40);SysDraw.addNode('server',300,40);SysDraw.connect(1,2)});
const before=await p.evaluate(()=>SysDraw.graph.nodes.length);await p.reload();await sl(800);await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true));
R.refresh={before,after:await p.evaluate(()=>SysDraw.graph.nodes.length),scenario:await p.evaluate(()=>document.querySelector('#scTitle').textContent),landingShown:await p.evaluate(()=>!document.getElementById('landing').hidden)};
// Daily: which scenario on fresh profile; can daily be repeated?
R.dailyFresh=await p.evaluate(()=>{localStorage.clear();P=defProfile();return dailyScenario().id});
// Instant-pass check: b1 with client->server only
R.b1Partial=await p.evaluate(()=>{P=defProfile();SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);const r=grade(cur,SysDraw.graph);return{pct:r.pct,stars:r.stars,fails:r.rs.filter(x=>!x.ok).map(x=>x.label)}});
R.b1Empty=await p.evaluate(()=>{SysDraw.openScenario('b1');setGraph();const r=grade(cur,SysDraw.graph);return{pct:r.pct,stars:r.stars,passes:r.rs.filter(x=>x.ok).map(x=>x.label)}});
// each backend scenario: score of empty canvas / start design
R.emptyScores=await p.evaluate(()=>allCampaignScenarios().map(s=>{const r=grade(s,s.start?JSON.parse(JSON.stringify(s.start)):{nodes:[],edges:[]});return [s.id,r.pct,r.stars]}));
// gaming: dump every component, connect every pair from client chain
R.kitchenSink=await p.evaluate(()=>BACKEND_SCENARIOS.map(s=>{const ts=Object.keys(BACKEND_C);const nodes=ts.map((t,i)=>({id:i+1,t,x:0,y:0}));const edges=[];nodes.forEach(a=>nodes.forEach(b=>{if(a!=b)edges.push({a:a.id,b:b.id})}));const r=grade(s,{nodes,edges});return [s.id,r.pct,r.stars]}));
fs.writeFileSync('measure.json',JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1).slice(0,200));await b.close()})();
