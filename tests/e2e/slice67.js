// Week 5 Day 4 · W5-6: static /learn/ pages. Through serve.js (vercel.json headers, .vercelignore): /learn/, one backend concept,
// one frontend concept, one duplicate topic and one renamed real-world prompt, at 1440x900 and 375x812.
// Checks: 200, served CSP script-src 'self', 0 <script> and 0 inline on* in the DOM, 0 securitypolicyviolation events, 0 console/page errors,
// no horizontal overflow, stylesheets applied (paper background, display font on h1), CTAs point into the app, axe serious/critical 0
// and color-contrast 0 (axe loaded with page.evaluate, like slice43). Then the "Open in SysDraw" link is followed.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs'),path=require('path');
const AXE=[process.env.AXE_CORE,'/workspace/w2d4-tools/node_modules/axe-core/axe.min.js','/workspace/audit-tools/node_modules/axe-core/axe.min.js'].filter(Boolean).find(f=>fs.existsSync(f));
const PAGES=['/learn/','/learn/caching/','/learn/fsd-07-01/','/learn/fsd-01-12/','/learn/fsd-10-06/'];
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port;const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 if(!AXE)console.log('SKIP axe-core not found (set AXE_CORE): the axe checks did NOT run');
 const axeSrc=AXE&&fs.readFileSync(AXE,'utf8');
 for(const u of PAGES){const r=await fetch(BASE+u);const csp=r.headers.get('content-security-policy')||'';
  t(r.status===200,u+' returns 200 ('+r.status+')');t(/script-src 'self'(;|$)/.test(csp),u+" served with script-src 'self'");
  t(/text\/html/.test(r.headers.get('content-type')||''),u+' is served as HTML')}
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+': ';
  const {b,p,errs}=await launch('about:blank',{landing:true});const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  for(const u of PAGES){const e0=errs.length;await p.goto(BASE+u,{waitUntil:'networkidle0'});await sleep(300);
   const r=await A.ev(()=>{const bad=[];for(const e of document.querySelectorAll('*'))for(const a of e.attributes)if(/^on/i.test(a.name))bad.push(a.name);
    const h1=document.querySelector('h1'),cs=getComputedStyle(document.body);
    return{scripts:document.scripts.length,bad,csp:window.__csp||[],over:document.documentElement.scrollWidth>innerWidth+1,sw:document.documentElement.scrollWidth,
     bg:cs.backgroundColor,font:h1?getComputedStyle(h1).fontFamily:'',h1:h1?h1.textContent:'',canon:(document.querySelector('link[rel=canonical]')||{}).href,
     open:[...document.querySelectorAll('a')].filter(a=>a.textContent==='Open in SysDraw').map(a=>a.getAttribute('href')),
     practise:[...document.querySelectorAll('a')].filter(a=>a.textContent==='Practise on the canvas').map(a=>a.getAttribute('href')),
     sheets:[...document.styleSheets].map(s=>{try{return s.cssRules.length}catch(e){return -1}})}});
   t(r.scripts===0&&r.bad.length===0,tag+u+': no scripts, no inline handlers ('+r.scripts+', '+r.bad.length+')');
   t(r.csp.length===0,tag+u+': 0 CSP violations'+(r.csp.length?' ('+r.csp.join(' | ')+')':''));
   t(!r.over,tag+u+': no horizontal overflow (scrollWidth '+r.sw+')');
   t(r.bg==='rgb(244, 236, 216)'&&/Bricolage/.test(r.font)&&r.sheets.length===2&&r.sheets.every(n=>n>0),tag+u+': styled from tokens (bg '+r.bg+', h1 '+r.font.split(',')[0]+', sheets '+r.sheets.join('/')+')');
   t(r.canon===('https://sysdraw-pink.vercel.app'+u),tag+u+': canonical '+r.canon);
   t(r.open.length>=1&&r.open.every(x=>/^\/\?app=1#learn=(backend|frontend)$/.test(x))&&r.practise.length>=1&&r.practise.every(x=>x==='/?app=1'),tag+u+': CTAs '+r.open.join(',')+' / '+r.practise.join(','));
   t(errs.length===e0,tag+u+': 0 console/page errors'+(errs.length>e0?' ('+errs.slice(e0).join(' | ')+')':''));
   if(AXE){await p.evaluate(axeSrc);const v=await p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(x=>({id:x.id,impact:x.impact,n:x.nodes.length})));
    const serious=v.filter(x=>x.impact==='serious'||x.impact==='critical'),cc=v.filter(x=>x.id==='color-contrast');
    t(serious.length===0,tag+u+': axe 0 serious/critical'+(serious.length?' ('+serious.map(x=>x.id+':'+x.n).join(',')+')':''));
    t(cc.length===0,tag+u+': axe color-contrast 0'+(cc.length?' ('+cc.map(x=>x.n).join(',')+')':'')+(v.length?' [other: '+v.map(x=>x.id+':'+x.impact).join(',')+']':''))}
  }
  // follow "Open in SysDraw" from a frontend concept page
  await p.goto(BASE+'/learn/fsd-07-01/',{waitUntil:'networkidle0'});
  await Promise.all([p.waitForNavigation({waitUntil:'load'}).catch(()=>{}),p.evaluate(()=>{[...document.querySelectorAll('a')].find(a=>a.textContent==='Open in SysDraw').click()})]);await sleep(1200);
  const d=await A.ev(()=>({url:location.pathname+location.search+location.hash,app:typeof SysDraw==='object',land:!!(document.querySelector('#landing')&&document.querySelector('#landing').classList.contains('on')),
   modal:!!(document.querySelector('#modal')&&document.querySelector('#modal').classList.contains('on')),track:(document.querySelector('#trackSw .on')||{}).dataset?.track,learn:/learn/i.test((document.querySelector('#modal')||{}).id||'')}));
  console.log('INFO '+tag+'Open in SysDraw landed on '+JSON.stringify(d));
  t(d.app&&d.url.startsWith('/?app=1'),tag+'"Open in SysDraw" opens the app ('+d.url+')');
  await b.close()}
 srv.close();})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
