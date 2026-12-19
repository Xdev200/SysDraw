// Week 4 Day 1 guard for Week 4 items already shipped in Week 1, at 1440x900 and 375x812:
// W4-1 local-midnight rollover (01:00 IST) and daily pool; W4-2 funnel events after a scripted b1 run, nothing sent by default;
// W4-3 (part) OG/Twitter meta and og.png; W4-6 no Pro UI. Plus overflow and console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  // ---- landing: OG tags, og.png, overflow ----
  {const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await sleep(400);
   const m=await p.evaluate(()=>{const g=k=>{const e=document.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]');return e&&e.content};
    return{t:g('og:title'),i:g('og:image'),c:g('twitter:card'),ov:document.documentElement.scrollWidth>innerWidth+1}});
   t(!!m.t&&/og\.png$/.test(m.i||'')&&m.c=='summary_large_image',tag+'landing has og:title, og:image (og.png) and twitter:card');
   const og=await p.evaluate(async()=>{const r=await fetch('/og.png');const b=await r.arrayBuffer();const v=new DataView(b);return[r.status,v.getUint32(16),v.getUint32(20)]});
   t(og[0]==200&&og[1]==1200&&og[2]==630,tag+'og.png served 200, 1200x630 ('+og.join('x')+')');
   t(!m.ov,tag+'landing no horizontal overflow');
   t(errs.length==0,tag+'landing zero console/page errors '+errs.join('|'));
   await b.close()}
  // ---- app: W4-1 mocked clock in IST ----
  {const {b,p,errs}=await launch(BASE+'index.html?app=1');const A=api(p);await p.setViewport({width:w,height:h});
   await p.evaluateOnNewDocument(()=>{const R=Date;window.__now=R.parse('2026-12-05T19:30:00Z');class F extends R{constructor(...a){if(a.length)super(...a);else super(window.__now)}static now(){return window.__now}}window.Date=F});
   await p.emulateTimezone('Asia/Calcutta');await p.goto(BASE+'index.html?app=1');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
   await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
   t(await A.ev(()=>today())=='2026-12-06',tag+'W4-1 01:00 IST on 6 Dec is the local day 2026-12-06');
   await A.ev(()=>{window.__now=Date.parse('2026-12-05T18:29:00Z')});
   t(await A.ev(()=>today())=='2026-12-05',tag+'W4-1 23:59 IST on 5 Dec is still 2026-12-05');
   const B1=[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]];
   const run=()=>A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp);return doCheck().stars},B1);
   t(await run()>0,tag+'W4-1 b1 solved at 23:59 IST');
   t(await A.ev(()=>P.streak)==1&&await A.ev(()=>P.lastDay)=='2026-12-05',tag+'W4-1 streak 1, lastDay is the local date');
   await A.ev(()=>{window.__now=Date.parse('2026-12-05T18:40:00Z')});await run();
   t(await A.ev(()=>P.streak)==2,tag+'W4-1 a solve at 00:10 IST next local day makes the streak 2');
   await A.ev(()=>{openScenario('b1',{quiet:true})});
   const d=await A.ev(()=>{const x=dailyScenario();return x&&x.id});
   t(d!=='b1'||await A.ev(()=>!playable(findS('b2'))),tag+'W4-1 daily is not b1 once b2 is unlocked (daily '+d+')');
   // ---- W4-2 funnel ----
   // first_node/first_connection fire on real placements and wires, so build b1 again the way a user does
   await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
   await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true})});
   if(w>768){const cx=Math.round(w/2);
    await A.dragPalette('client',cx-120,200);const n1=await A.lastId();await A.dragPalette('server',cx+60,200);const n2=await A.lastId();await A.dragPalette('sql',cx+60,380);const n3=await A.lastId();
    await A.connectNodes(n1,n2);await A.connectNodes(n2,n3);await sleep(150);await A.click('#chk')}
   else{// 375: the Parts drawer hides the palette from mouse drags, so place and wire through the same addNode/connect paths the tap-to-add uses
    await A.ev(()=>{const a=addNode('client',20,120),b=addNode('server',20,260),c=addNode('sql',20,400);connect(a.id,b.id);connect(b.id,c.id)});await A.ev(()=>$('#chk').click())}
   await sleep(300);
   const F=['first_node','first_connection','first_check','first_pass'];
   const log=await A.ev(F=>SYSDRAW_TRACK_LOG.map(e=>e.event).filter(e=>F.includes(e)),F);
   t(F.every(e=>log.filter(x=>x==e).length==1)&&JSON.stringify(log)==JSON.stringify(F),tag+'W4-2 funnel first_node > first_connection > first_check > first_pass, once each: '+log.join(' > '));
   t(await A.ev(()=>CONFIG.ANALYTICS.endpoint===null&&CONFIG.ANALYTICS.handler===null),tag+'W4-2 analytics stays local by default');
   // ---- W4-6 Pro off ----
   const pro=await A.ev(()=>({on:CONFIG.PRO_ENABLED,txt:document.body.innerText,pricing:!!document.querySelector('#pricing,.pricing')}));
   t(pro.on===false&&!/Go Pro|Upgrade to Pro/.test(pro.txt)&&!pro.pricing,tag+'W4-6 Pro is off and no Pro/upgrade UI shows');
   const ov=await A.ev(()=>document.documentElement.scrollWidth>innerWidth+1);t(!ov,tag+'app no horizontal overflow');
   t(errs.length==0,tag+'app zero console/page errors '+errs.join('|'));
   await b.close()}
 }
 srv.close()})();
