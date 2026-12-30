// W2-2a regression gate: no colour-contrast failures on the key screens, at 1440 and 375.
//  1. axe-core `color-contrast` (needs axe-core: AXE_CORE=/path/to/axe.min.js, or /workspace/audit-tools/node_modules; otherwise a loud SKIP line, NOT a PASS)
//  2. a built-in estimate that needs no dependency: every visible text node's colour against the stacked background colours
//     (opacity applied, images ignored), 4.5:1 (3:1 for large text). Catches fades, tokens changed to a too-light value, white on a mid-tone fill.
// Served through serve.js (real CSP headers). Screens that are timing dependent wait 1 s so entrance animations have finished.
const fs=require('fs');const path=require('path');
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const AXE=[process.env.AXE_CORE,'/workspace/audit-tools/node_modules/axe-core/axe.min.js',path.resolve(__dirname,'../../node_modules/axe-core/axe.min.js')].filter(Boolean).find(f=>fs.existsSync(f));
// text-contrast estimate, runs in the page
const SCAN=()=>{
 const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return[0,0,0,0];const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return[p[0],p[1],p[2],p.length>3?p[3]:1]};
 const over=(t,b)=>{const a=t[3];return[t[0]*a+b[0]*(1-a),t[1]*a+b[1]*(1-a),t[2]*a+b[2]*(1-a),1]};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const seen=new Set();
 while(n=w.nextNode()){const el=n.parentElement;if(!el||seen.has(el)||!n.textContent.trim())continue;seen.add(el);
  if(['SCRIPT','STYLE','NOSCRIPT'].includes(el.tagName)||el.closest('svg'))continue;
  const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
  if(!/[\p{L}\p{N}]/u.test(n.textContent))continue;            // icons and emoji: not text
  if(el.closest(':disabled,[aria-disabled=true]'))continue;        // inactive controls are exempt (WCAG 1.4.3)
  const top=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));
  if(r.bottom<0||r.top>innerHeight||!top||!(top===el||el.contains(top)||top.contains(el)))continue;  // off-screen or covered (e.g. page behind a modal)
  let cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')continue;
  let op=1,hidden=false,layers=[],m=el;
  while(m&&m.nodeType===1){const s=getComputedStyle(m);if(s.display==='none'||s.visibility==='hidden'){hidden=true;break}op*=parseFloat(s.opacity);const bg=parse(s.backgroundColor);if(bg[3]>0&&m!==el||m===el&&bg[3]>0)layers.push(bg);if(bg[3]===1)break;m=m.parentElement}
  if(hidden||op===0)continue;
  const ob=el.closest('[hidden],.sr,[aria-hidden=true]');if(ob&&ob.matches('.sr'))continue;
  let bg=[255,255,255,1];for(let i=layers.length-1;i>=0;i--)bg=over(layers[i],bg);
  const f=parse(cs.color),fg=over([f[0],f[1],f[2],f[3]*op],bg),px=parseFloat(cs.fontSize),large=px>=24||(px>=18.66&&parseInt(cs.fontWeight)>=700);
  const rt=ratio(fg,bg);if(rt<(large?3:4.5)-.005)out.push((el.id?'#'+el.id:el.tagName.toLowerCase()+(el.className&&typeof el.className=='string'?'.'+el.className.trim().split(/\s+/).join('.'):''))+' "'+n.textContent.trim().slice(0,24)+'" '+rt.toFixed(2))}
 return out};
const SCREENS={
 'landing':async(p,B)=>{await p.goto(B);await sleep(1300)},
 'landing, dark theme':async(p,B)=>{await p.goto(B);await p.evaluate(()=>{document.documentElement.setAttribute('data-theme','dark');document.getElementById('landing').scrollTop=document.getElementById('landing').scrollHeight});await sleep(300)},
 'app, first load (tour)':async(p,B)=>{await p.goto(B+'?app=1');await sleep(900)},
 'mid-build, node selected':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);sel={n:SysDraw.graph.nodes[1]};draw()})},
 'check failed':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()})},
 'check passed (3 stars)':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()})},
 'learn (backend)':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);showLearn()})},
 'campaign (seeded)':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);showCampaign()})},
 'profile (achievements)':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);showProfile()})},
 'story reader':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);openTopic('caching')});await sleep(600)},
 'inspect':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);inspect('lb')})},
 'pricing':async(p,B)=>{await p.goto(B+'?app=1');await sleep(700);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);showPricing('test')})},
};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,p,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 if(!AXE)console.log('SKIP axe-core not found (set AXE_CORE=/path/to/axe.min.js): the axe half of the contrast gate did NOT run; only the built-in estimate below ran');
 const axeSrc=AXE&&fs.readFileSync(AXE,'utf8');let nAxe=0,nEst=0,screens=0;
 for(const w of [1440,375]){await p.setViewport({width:w,height:w==375?812:900});
  for(const [name,fn] of Object.entries(SCREENS)){
   try{await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await fn(p,BASE);await sleep(1000);screens++;
    const est=await p.evaluate(SCAN);nEst+=est.length;t(est.length==0,`${name} @${w}: text contrast estimate, ${est.length} below 4.5:1 (3:1 large)`+(est.length?' — '+est.slice(0,6).join('; '):''));
    if(AXE){await p.evaluate(axeSrc);const v=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}});return r.violations.flatMap(x=>x.nodes.map(n=>n.target.join(' ')+' '+((n.any[0]||{}).data||{}).contrastRatio))});nAxe+=v.length;t(v.length==0,`${name} @${w}: axe color-contrast, ${v.length} violations`+(v.length?' — '+v.slice(0,6).join('; '):''))}
   }catch(e){t(false,`${name} @${w}: crashed — ${e.message.split('\n')[0]}`)}}}
 t(screens==2*Object.keys(SCREENS).length,`${screens} screen/width states audited`);
 t(await p.evaluate(()=>window.__csp.length)==0,'no CSP violations while auditing');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})().catch(e=>{console.log('FAIL crashed '+e.message);process.exit(1)});
