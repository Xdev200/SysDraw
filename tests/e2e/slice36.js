// W4-2: funnel analytics. A scripted first run (mouse, like a user) leaves landing_view/app_open, first_node, first_connection, first_check and
// first_pass in SYSDRAW_TRACK_LOG once each and in order; day2_return fires once on the next local day; nothing is sent unless a same-origin
// endpoint is configured; the real CSP header is active and sees no violation.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const posts=[];
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 p.on('request',r=>{if(r.method()!='GET')posts.push(r.method()+' '+r.url())});
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 const FUN=['landing_view','app_open','first_node','first_connection','first_check','first_pass','day2_return'];
 const log=()=>A.ev(F=>SYSDRAW_TRACK_LOG.map(e=>e.event).filter(e=>F.includes(e)),FUN);
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE);await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);
 t(JSON.stringify(await log())==JSON.stringify(['landing_view']),'the landing page records landing_view');
 await p.click('[data-act="enter"]');await sleep(500);
 t(JSON.stringify(await log())==JSON.stringify(['landing_view','app_open']),'Start Designing records app_open');
 t(await A.ev(()=>SYSDRAW_TRACK_LOG.find(e=>e.event=='app_open').props.from)=='landing','app_open says it came from the landing page');
 await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});await A.ev(()=>openScenario('b1',{quiet:true}));await sleep(200);
 await A.dragPalette('client',450,250);await sleep(150);
 t((await log()).includes('first_node'),'dropping the first component records first_node');
 const n1=await A.lastId();await A.dragPalette('server',750,250);const n2=await A.lastId();await A.dragPalette('sql',1000,250);const n3=await A.lastId();
 t((await log()).filter(e=>e=='first_node').length==1,'first_node is recorded once, not for every component');
 t(!(await log()).includes('first_connection'),'no first_connection before a wire exists');
 await A.connectNodes(n1,n2);await sleep(150);
 t((await log()).includes('first_connection'),'the first wire records first_connection');
 await A.connectNodes(n2,n3);await sleep(150);
 t(!(await log()).includes('first_check'),'no first_check before Check is pressed');
 await A.click('#chk');await sleep(300);
 const L=await log();
 t(JSON.stringify(L)==JSON.stringify(['landing_view','app_open','first_node','first_connection','first_check','first_pass']),'the funnel is in order: '+L.join(' > '));
 t(await A.ev(()=>SYSDRAW_TRACK_LOG.find(e=>e.event=='first_pass').props.stars)>0,'first_pass carries only the scenario id and star count');
 await A.click('#chk');await sleep(200);await A.dragPalette('lb',750,430);await sleep(150);
 t(JSON.stringify(await log())==JSON.stringify(L),'a second check and another component add no first_* events');
 // ---- reload: first_* never repeat for the same browser ----
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 t(JSON.stringify(await log())==JSON.stringify(['app_open']),'after a reload only app_open fires (direct open)');
 await A.ev(()=>{openScenario('b1',{quiet:true})});await A.dragPalette('client',450,250);await A.click('#chk');await sleep(200);
 t(JSON.stringify(await log())==JSON.stringify(['app_open']),'building and checking again after a reload records no first_* events');
 // ---- day 2 ----
 await A.ev(()=>{const d=new Date(Date.now()-864e5),q=n=>String(n).padStart(2,'0');P.lastDay=d.getFullYear()+'-'+q(d.getMonth()+1)+'-'+q(d.getDate());saveP()});
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
 t((await log()).filter(e=>e=='day2_return').length==1,'coming back the day after the last play records day2_return');
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
 t(!(await log()).includes('day2_return'),'day2_return is not repeated on the same day');
 // ---- nothing leaves the page by default ----
 t(posts.length==0,'no POST or beacon request with the default config '+posts.join(','));
 t(await A.ev(()=>CONFIG.ANALYTICS.endpoint===null&&CONFIG.ANALYTICS.handler===null),'the shipped config has no handler and no endpoint');
 // ---- the optional same-origin endpoint ----
 const beacon=async(ep,{dnt}={})=>A.ev(async(ep,dnt)=>{const calls=[];navigator.sendBeacon=(u,d)=>{calls.push([u,d]);return true};
   Object.defineProperty(navigator,'doNotTrack',{value:dnt?'1':null,configurable:true});CONFIG.ANALYTICS.endpoint=ep;track('probe',{id:'b1'});CONFIG.ANALYTICS.endpoint=null;
   return Promise.all(calls.map(async([u,d])=>({u,body:JSON.parse(await d.text()),type:d.type})))},ep,!!dnt);
 const ok=await beacon('/_a');t(ok.length==1&&ok[0].u=='/_a'&&ok[0].body.event=='probe'&&ok[0].body.props.id=='b1'&&ok[0].type=='application/json','a same-origin endpoint receives one JSON beacon per event');
 for(const bad of ['https://evil.example/a','//evil.example/a','/\\evil.example','http://localhost:1/a','a/b',''])t((await beacon(bad)).length==0,'endpoint '+JSON.stringify(bad)+' is refused');
 t((await beacon('/_a',{dnt:true})).length==0,'Do Not Track switches the beacon off');
 t((await A.ev(()=>CONFIG.ANALYTICS.endpoint))===null,'(endpoint restored)');
 t(await A.ev(()=>{CONFIG.ANALYTICS.handler=()=>{throw new Error('boom')};track('x');CONFIG.ANALYTICS.handler=null;return true}),'a throwing handler cannot break the app');
 t((await A.ev(()=>__csp)).length==0,'no CSP violations ('+JSON.stringify(await A.ev(()=>__csp))+')');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close();srv.close()})();
