// Week 5 Day 5 · W5-6 (part 2): story pages and sitemap. Through serve.js (vercel.json headers, .vercelignore):
// /sitemap.xml returns 200 with >= 415 <loc> URLs; every sitemap URL returns 200 (paths mapped onto the local server);
// a raw story page has > 300 words; a concept page has its canonical and a link to /?app=1. Then at 1440x900 and 375x812 on
// /learn/, a backend concept, its story, a frontend concept and its story: 200, CSP script-src 'self', no <script> or inline
// handlers, 0 securitypolicyviolation events, 0 console/page errors, no horizontal overflow, styled from tokens, canonical,
// concept <-> story links both ways, axe serious/critical 0 and color-contrast 0 on the index, a concept and a story.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs');
const AXE=[process.env.AXE_CORE,'/workspace/w2d4-tools/node_modules/axe-core/axe.min.js','/workspace/audit-tools/node_modules/axe-core/axe.min.js'].filter(Boolean).find(f=>fs.existsSync(f));
const HOST='https://sysdraw-pink.vercel.app';
const PAGES=['/learn/','/learn/caching/','/learn/caching/story/','/learn/fsd-07-01/','/learn/fsd-07-01/story/'];
const words=html=>html.replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').split(/\s+/).filter(Boolean).length;
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port;const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 if(!AXE)console.log('SKIP axe-core not found (set AXE_CORE): the axe checks did NOT run');
 const axeSrc=AXE&&fs.readFileSync(AXE,'utf8');
 // sitemap
 const sm=await fetch(BASE+'/sitemap.xml');const xml=await sm.text();
 t(sm.status===200,'/sitemap.xml returns 200 ('+sm.status+')');
 t(/xml/.test(sm.headers.get('content-type')||''),'/sitemap.xml served as XML ('+sm.headers.get('content-type')+')');
 const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 t(locs.length>=415,'/sitemap.xml lists >= 415 URLs ('+locs.length+')');
 t(locs.every(l=>l.startsWith(HOST+'/')),'every <loc> uses the canonical host');
 t(new Set(locs).size===locs.length,'no duplicate <loc>');
 let bad=[],storyLocs=[];
 for(const l of locs){const p=l.slice(HOST.length);const r=await fetch(BASE+p);if(r.status!==200)bad.push(p+' '+r.status);if(/\/story\/$/.test(p))storyLocs.push(p)}
 t(bad.length===0,'every sitemap URL returns 200 ('+(locs.length-bad.length)+'/'+locs.length+')'+(bad.length?' bad: '+bad.slice(0,5).join(', '):''));
 t(storyLocs.length===200,'sitemap lists 200 story URLs ('+storyLocs.length+')');
 // raw story pages
 let small=[];for(const p of storyLocs){const w=words(await (await fetch(BASE+p)).text());if(w<=300)small.push(p+' '+w)}
 const cw=words(await (await fetch(BASE+'/learn/caching/story/')).text());
 t(cw>300,'raw story page /learn/caching/story/ has > 300 words ('+cw+')');
 t(small.length===0,'every raw story page has > 300 words'+(small.length?' small: '+small.slice(0,5).join(', '):''));
 // concept page
 const cp=await (await fetch(BASE+'/learn/caching/')).text();
 t(cp.includes('<link rel="canonical" href="'+HOST+'/learn/caching/">'),'concept page /learn/caching/ has its canonical');
 t(/href="\/\?app=1[^"]*"/.test(cp),'concept page /learn/caching/ links to the app (/?app=1)');
 const storyUI=require('../../scripts/build-pages.js').STORIES_UI;
 if(!storyUI)t(!cp.includes('href="/learn/caching/story/"')&&!cp.includes('data-toc="sec-story"'),'concept page /learn/caching/ does not link to its story while the Hinglish Story UI is hidden');
 else t(cp.includes('href="/learn/caching/story/"'),'concept page /learn/caching/ links to its story');
 const sp=await (await fetch(BASE+'/learn/caching/story/')).text();
 t(sp.includes('<link rel="canonical" href="'+HOST+'/learn/caching/story/">')&&sp.includes('<a href="/learn/caching/">'),'story page has its canonical and links back to the concept');
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+': ';
  const {b,p,errs}=await launch('about:blank',{landing:true});const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  for(const u of PAGES){const e0=errs.length;const rr=await p.goto(BASE+u,{waitUntil:'networkidle0'});await sleep(300);
   t(rr.status()===200,tag+u+' returns 200 ('+rr.status()+')');
   t(/script-src 'self'(;|$)/.test(rr.headers()['content-security-policy']||''),tag+u+" served with script-src 'self'");
   const r=await A.ev(()=>{const bad=[];for(const e of document.querySelectorAll('*'))for(const a of e.attributes)if(/^on/i.test(a.name))bad.push(a.name);
    const h1=document.querySelector('h1'),cs=getComputedStyle(document.body);
    return{scripts:[...document.scripts].filter(s=>!/\/js\/(theme|reader-nav|learn-nav)\.js$/.test(s.getAttribute('src')||'')).length,bad,csp:window.__csp||[],over:document.documentElement.scrollWidth>innerWidth+1,sw:document.documentElement.scrollWidth,
     bg:cs.backgroundColor,font:h1?getComputedStyle(h1).fontFamily:'',canon:(document.querySelector('link[rel=canonical]')||{}).href,
     links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')),strong:document.querySelectorAll('article strong').length,
     answer:(document.querySelector('.answer')||{}).textContent||''}});
   t(r.scripts===0&&r.bad.length===0,tag+u+': no scripts except the theme bootstrap and the sidebar scripts, no inline handlers ('+r.scripts+', '+r.bad.length+')');
   t(r.csp.length===0,tag+u+': 0 CSP violations'+(r.csp.length?' ('+r.csp.join(' | ')+')':''));
   t(!r.over,tag+u+': no horizontal overflow (scrollWidth '+r.sw+')');
   t(r.bg==='rgb(236, 238, 237)'&&/IBM Plex Sans/.test(r.font),tag+u+': styled from tokens (bg '+r.bg+', h1 '+r.font.split(',')[0]+')');
   t(r.canon===HOST+u,tag+u+': canonical '+r.canon);
   if(u.endsWith('/story/')){const c=u.replace(/story\/$/,'');
    t(r.links.includes(c),tag+u+': links back to its concept page '+c);
    t(r.strong>0&&/Answer: [ABC]\./.test(r.answer),tag+u+': bold terms rendered ('+r.strong+') and quick-check answer shown');
    t(r.links.includes('/learn/'),tag+u+': breadcrumb links /learn/')}
   else if(u!=='/learn/'&&!storyUI)t(!r.links.includes(u+'story/'),tag+u+': does not link to its story while the Story UI is hidden');
   else if(u!=='/learn/')t(r.links.includes(u+'story/'),tag+u+': links to its story '+u+'story/');
   t(errs.length===e0,tag+u+': 0 console/page errors'+(errs.length>e0?' ('+errs.slice(e0).join(' | ')+')':''));
   if(AXE&&(u==='/learn/'||u==='/learn/caching/'||u==='/learn/caching/story/'||u==='/learn/fsd-07-01/story/')){
    await p.evaluate(axeSrc);const v=await p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(x=>({id:x.id,impact:x.impact,n:x.nodes.length})));
    const serious=v.filter(x=>x.impact==='serious'||x.impact==='critical'),cc=v.filter(x=>x.id==='color-contrast');
    t(serious.length===0,tag+u+': axe 0 serious/critical'+(serious.length?' ('+serious.map(x=>x.id+':'+x.n).join(',')+')':''));
    t(cc.length===0,tag+u+': axe color-contrast 0'+(cc.length?' ('+cc.map(x=>x.n).join(',')+')':'')+(v.length?' [other: '+v.map(x=>x.id+':'+x.impact).join(',')+']':''))}
  }
  await b.close()}
 srv.close();})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
