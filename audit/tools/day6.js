// Pass 2 Day 6 checks (same script before and after): requests and bytes, lazy stories, cache headers, repeat visit,
// SEO files and meta tags, mocked-clock daily/streak, funnel events, CSP violations, screenshots.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day6.js <outdir>
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'../..');const OUT=path.resolve(process.argv[2]||'.');fs.mkdirSync(OUT,{recursive:true});
const {start}=require(ROOT+'/tests/e2e/serve.js');const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const hits=[];const srv=await start(0,{compress:true});srv.on('request',(req,res)=>res.on('finish',()=>hits.push({url:req.url.split('?')[0],status:res.statusCode})));
const PORT=srv.address().port,BASE=`http://localhost:${PORT}/`;const R={};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const getH=u=>new Promise(res=>http.get(BASE+u.replace(/^\//,''),{headers:{'accept-encoding':'identity'}},r=>{let n=0;r.on('data',d=>n+=d.length);r.on('end',()=>res({status:r.statusCode,type:r.headers['content-type']||null,cache:r.headers['cache-control']||null,csp:!!r.headers['content-security-policy'],bytes:n}))}));
const kind=u=>/stories\.js|snippets\.js/.test(u)?'stories/snippets':/story-index/.test(u)?'story-index':/\/js\//.test(u)?'js':/\/data\//.test(u)?'data':/\.css/.test(u)?'css':/\.png/.test(u)?'png':'doc';
async function load(url,w=1440,h=900,after){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const reqs=[];
 p.on('requestfinished',async r=>{try{const s=await r.sizes();reqs.push({url:r.url().replace(BASE,'/'),enc:s.responseBodySize})}catch(e){}});
 await p.addInitScript(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await p.goto(url);await sl(1800);
 const lcp=await p.evaluate(()=>new Promise(r=>{let v=0;new PerformanceObserver(l=>{for(const e of l.getEntries())v=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});setTimeout(()=>r(Math.round(v)),150)}));
 const sum=a=>({n:a.length,enc:a.reduce((x,y)=>x+(y.enc||0),0)});const by={};reqs.forEach(r=>{(by[kind(r.url)]=by[kind(r.url)]||[]).push(r)});
 const o={requests:reqs.length,encodedBytes:sum(reqs).enc,byKind:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,sum(v)])),storiesRequested:reqs.some(r=>/stories\.js/.test(r.url)),snippetsRequested:reqs.some(r=>/snippets\.js/.test(r.url)),lcpMs:lcp,errors:errs};
 if(after)Object.assign(o,await after(p,reqs));o.csp=await p.evaluate(()=>window.__csp);return{o,p,c}}
// ---- 1 landing and app loads ----
{const {o,p,c}=await load(BASE);o.deferScripts=await p.evaluate(()=>[...document.scripts].filter(s=>s.src).map(s=>s.defer));o.deferAll=o.deferScripts.length>0&&o.deferScripts.every(Boolean);o.storyCountShown=await p.evaluate(()=>typeof Stories!='undefined'?Stories.count():null);await p.screenshot({path:path.join(OUT,'landing-1440.png')});R.landing=o;await c.close()}
{const {o,p,c}=await load(BASE,375,812);await p.screenshot({path:path.join(OUT,'landing-375.png')});R.landing375=o;await c.close()}
{const {o,p,c}=await load(BASE+'?app=1',1440,900,async(p,reqs)=>{await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true)});const n0=reqs.length;await p.evaluate(()=>openTopic('load-balancer'));await sl(1500);
  const r=await p.evaluate(()=>{const e=document.querySelector('#reader');return{open:!!e&&e.classList.contains('on'),mode:Reader.mode,words:e?(document.querySelector('#readerBody')||e).textContent.trim().split(/\s+/).length:0,storyLoaded:!!window.SYSDRAW_STORIES,snippetsLoaded:!!window.SYSDRAW_SNIPPETS}});
  return{reader:r,readerRequests:reqs.slice(n0).map(x=>x.url)}});await p.screenshot({path:path.join(OUT,'reader-1440.png')});R.app=o;await c.close()}
// ---- 2 headers and files ----
R.files={};for(const u of ['/index.html','/js/app.js','/css/app.css','/data/stories.js','/data/concepts.js','/data/story-index.js','/robots.txt','/sitemap.xml','/og.png','/audit/00-summary.md','/tests/e2e/lib.js'])R.files[u]=await getH(u);
R.meta=(()=>{const h=fs.readFileSync(ROOT+'/index.html','utf8');const m={};for(const x of h.matchAll(/<meta\s+(?:property|name)="((?:og|twitter):[^"]+)"\s+content="([^"]*)"/g))m[x[1]]=x[2];const cn=/<link rel="canonical" href="([^"]*)"/.exec(h);return{tags:m,canonical:cn?cn[1]:null}})();
R.robots=fs.existsSync(ROOT+'/robots.txt')?fs.readFileSync(ROOT+'/robots.txt','utf8'):null;R.sitemap=fs.existsSync(ROOT+'/sitemap.xml')?fs.readFileSync(ROOT+'/sitemap.xml','utf8'):null;
if(fs.existsSync(ROOT+'/og.png')){const png=fs.readFileSync(ROOT+'/og.png');R.ogSize={w:png.readUInt32BE(16),h:png.readUInt32BE(20),bytes:png.length};fs.copyFileSync(ROOT+'/og.png',path.join(OUT,'og.png'))}
// ---- 3 repeat visit ----
{const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();await p.goto(BASE+'?app=1');await sl(1500);hits.length=0;await p.goto(BASE+'?app=1');await sl(1500);
 const st=u=>hits.filter(h=>u.test(h.url));const f=u=>({requests:st(u).length,revalidated304:st(u).filter(h=>h.status==304).length,full200:st(u).filter(h=>h.status==200).length});
 R.repeat={js:f(/^\/js\//),css:f(/^\/css\//),data:f(/^\/data\//),doc:f(/^\/(index\.html)?$/)};await c.close()}
// ---- 4 mocked clock: daily and streak (IST) ----
{const c=await b.newContext({viewport:{width:1440,height:900},timezoneId:'Asia/Calcutta'});const p=await c.newPage();const at=iso=>c.clock.setFixedTime(new Date(iso));
 await at('2026-12-05T18:29:00Z');await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sl(300);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx')});
 const day=async iso=>{await at(iso);return p.evaluate(()=>today())};
 R.clock={ist2359:await day('2026-12-05T18:29:00Z'),ist0001:await day('2026-12-05T18:31:00Z'),ist0100:await day('2026-12-05T19:30:00Z'),ist1200:await day('2026-12-06T06:30:00Z')};
 R.clock.dailyFreshUser=await p.evaluate(()=>dailyScenario().id);
 await at('2026-12-05T18:20:00Z');await p.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()});
 R.clock.afterSolveAt2350={streak:await p.evaluate(()=>P.streak),lastDay:await p.evaluate(()=>P.lastDay)};
 await at('2026-12-05T18:40:00Z');R.clock.dailyAfterB1=await p.evaluate(()=>dailyScenario().id);R.clock.b2Unlocked=await p.evaluate(()=>!!findS('b2')&&playable(findS('b2')));
 await p.evaluate(()=>{openScenario('b2',{quiet:true});build([['client',30,190],['lb',240,190],['server',460,100],['server',460,280],['sql',690,190]],[[1,2],[2,3],[2,4],[3,5],[4,5]]);doCheck()});
 R.clock.afterSolveAt0010={streak:await p.evaluate(()=>P.streak),lastDay:await p.evaluate(()=>P.lastDay)};
 R.clock.dailyStableWhileOpen=await p.evaluate(()=>{const a=dailyScenario().id;openScenario(a,{quiet:true});return a===dailyScenario().id});
 await c.close()}
// ---- 5 funnel events, scripted b1 run by keyboard ----
{const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await p.addInitScript(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sl(500);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);openScenario('b1',{quiet:true});document.body.classList.add('nofx')});
 const K=p.keyboard,act=()=>p.evaluate(()=>{const e=document.activeElement,n=e.closest&&e.closest('#ng g.node');return{pal:e.classList.contains('pi'),t:e.dataset&&e.dataset.t,node:!!n,label:n&&n.getAttribute('aria-label')}});
 const tab=async(pred,sh)=>{for(let i=0;i<60&&!pred(await act());i++){if(sh){await K.down('Shift');await K.press('Tab');await K.up('Shift')}else await K.press('Tab')}};
 const run=async()=>{for(const t of ['client','server','sql']){await tab(a=>a.pal);await K.press('Home');for(let i=0;i<30&&(await act()).t!=t;i++)await K.press('ArrowDown');await K.press('Enter');await sl(120)}
  for(const [from,to] of [['Client','Web/App Server'],['Web/App Server','SQL']]){await tab(a=>a.node,true);for(const k of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ArrowRight']){if(((await act()).label||'').startsWith(from))break;await K.press(k)}await K.press('c');for(const k of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(k);if(((await act()).label||'').startsWith(to))break}await K.press('Enter');await sl(100)}
  await K.down('Control');await K.press('Enter');await K.up('Control');await sl(300)};
 await run();R.funnel={run1:await p.evaluate(()=>SYSDRAW_TRACK_LOG.map(e=>e.event)),stars:await p.evaluate(()=>lastRes&&lastRes.stars),props:await p.evaluate(()=>SYSDRAW_TRACK_LOG.filter(e=>/^(app_open|first_)/.test(e.event)).map(e=>e.event+':'+JSON.stringify(e.props)))};
 await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sl(400);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);openScenario('b1',{quiet:true});setGraph();document.body.classList.add('nofx')});await run();
 R.funnel.run2=await p.evaluate(()=>SYSDRAW_TRACK_LOG.map(e=>e.event));
 R.funnel.beacon=await p.evaluate(()=>{window.__b=[];navigator.sendBeacon=(u,d)=>{__b.push(u);return true};const e=CONFIG.ANALYTICS;const out={};e.endpoint=undefined;track('probe_default');out.noEndpoint=__b.length;e.endpoint='/t';track('probe_same');out.same=__b.length;e.endpoint='https://evil.example/t';track('probe_abs');out.absolute=__b.length;e.endpoint='//evil.example/t';track('probe_rel');out.protocolRelative=__b.length;e.endpoint=null;return out});
 R.funnel.csp=await p.evaluate(()=>window.__csp);R.funnel.errors=errs;await c.close()}
R.hitsToCheckedFiles=null;fs.writeFileSync(path.join(OUT,'day6-checks.json'),JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1));
await b.close();srv.close();process.exit(0)})();
