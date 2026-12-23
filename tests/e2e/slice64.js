// Week 4 Day 6 · follow-ups and polish, at 1440x900 and 375x812, with a mocked clock in IST:
// after a missed day the header and profile show streak 0 (storage and best streak untouched); today and yesterday keep the
// stored count; the next activity starts again at 1; a tab shown again after midnight redraws the header;
// truncated share card titles end on a whole word; the changelog mentions the streak; no overflow; no console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const TALL=[[['client',300,20],['lb',300,140],['server',300,260],['cache',300,380],['sql',300,500],['monitor',300,620]],[[1,2],[2,3],[3,4],[4,5],[3,6]]];
 const MIDWORD='Build a rate limiter for the Kulhad Labs chai ordering API that protects the kitchen from bursts and keeps the menu fast for every customer';
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs}=await launch(BASE+'index.html?app=1');const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{const R=Date;window.__now=R.parse(sessionStorage.getItem('__t')||'2026-12-10T06:30:00Z');class F extends R{constructor(...a){if(a.length)super(...a);else super(window.__now)}static now(){return window.__now}}window.Date=F});
  const SEED={xp:640,best:{b1:{stars:3,xp:155}},streak:5,bestStreak:8,lastDay:'2026-12-10',solves:4};
  const boot=async(iso,seed)=>{await p.emulateTimezone('Asia/Calcutta');await p.goto(BASE+'index.html?app=1');await p.evaluate(s=>{localStorage.clear();localStorage.setItem('sysdraw.profile.v1',JSON.stringify(s))},seed||SEED);await at(iso);await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx')})};
  const at=iso=>A.ev(i=>{window.__now=Date.parse(i);sessionStorage.setItem('__t',i)},iso);
  const ui=()=>A.ev(()=>({hdr:document.getElementById('streak').textContent.trim(),title:document.getElementById('streak').title,streak:P.streak,best:P.bestStreak,lastDay:P.lastDay,
   raw:localStorage.getItem('sysdraw.profile.v1')}));
  const prof=async()=>{await A.ev(()=>document.getElementById('chip').click());await sleep(300);
   const r=await A.ev(()=>{const s=[...document.querySelectorAll('#modal .pstat')].find(e=>/Day streak/.test(e.textContent));return s?s.textContent.replace(/\s+/g,' ').trim():null});
   await p.keyboard.press('Escape');await sleep(200);return r};
  const ov=()=>A.ev(()=>document.documentElement.scrollWidth>innerWidth+1);

  // ---- today: stored streak shown ----
  await boot('2026-12-10T06:30:00Z');
  let s=await ui();t(s.hdr=='5',tag+'last activity today: header shows the stored streak 5 ('+s.hdr+')');

  // ---- yesterday: still shown ----
  await boot('2026-12-11T06:30:00Z');
  s=await ui();t(s.hdr=='5',tag+'last activity yesterday: header shows 5 ('+s.hdr+')');
  let pr=await prof();t(pr&&/^5Daystreak\(best8\)$/.test(pr.replace(/\s/g,'')),tag+'yesterday: profile shows 5, best 8 ("'+pr+'")');

  // ---- two days later: missed day, show 0 ----
  await boot('2026-12-12T06:30:00Z');
  s=await ui();const rawBefore=s.raw;
  t(s.hdr=='0',tag+'missed day: header shows 0 instead of the stale 5 ('+s.hdr+')');
  t(/^0 day streak\./.test(s.title),tag+'missed day: header title starts with "0 day streak" ("'+s.title+'")');
  t(s.streak==5&&s.best==8&&s.lastDay=='2026-12-10',tag+'missed day: stored streak 5, best 8 and lastDay unchanged in memory');
  const st=JSON.parse(s.raw);t(st.streak==5&&st.bestStreak==8&&st.lastDay=='2026-12-10',tag+'missed day: localStorage profile not rewritten ('+JSON.stringify({streak:st.streak,bestStreak:st.bestStreak,lastDay:st.lastDay})+')');
  pr=await prof();t(pr&&/^0Daystreak\(best8\)$/.test(pr.replace(/\s/g,'')),tag+'missed day: profile shows 0, best 8 ("'+pr+'")');
  t(!await ov(),tag+'profile no horizontal overflow');
  await A.ev(()=>document.getElementById('chip').click());await sleep(300);
  const grid=await A.ev(()=>{const m=document.querySelector('#modal .mbox')||document.querySelector('#modal');const mr=m.getBoundingClientRect();
   const st=[...document.querySelectorAll('#modal .pstat')].map(e=>e.getBoundingClientRect());
   return{n:st.length,cols:getComputedStyle(document.querySelector('#modal .pgrid')).gridTemplateColumns.split(' ').length,inside:st.every(r=>r.left>=mr.left-0.5&&r.right<=mr.right+0.5&&r.right<=innerWidth+0.5),modalRight:Math.round(mr.right),maxRight:Math.round(Math.max(...st.map(r=>r.right)))}});
  t(grid.n==8&&grid.inside,tag+'profile: all 8 stat tiles are inside the modal ('+grid.cols+' columns, right edge '+grid.maxRight+' vs modal '+grid.modalRight+')');
  t(w>480||grid.cols==2,tag+'profile: narrow screen uses 2 stat columns ('+grid.cols+')');
  await p.keyboard.press('Escape');await sleep(200);

  // ---- next activity starts again at 1, best kept ----
  await A.ev(()=>{openScenario('b1',{quiet:true});setGraph({nodes:[],edges:[]})});
  await p.click('#chk');await sleep(300);
  s=await ui();const st2=JSON.parse(s.raw);
  t(s.streak==1&&s.hdr=='1'&&s.lastDay=='2026-12-12'&&st2.streak==1,tag+'after a missed day a Check starts the streak again at 1 ('+s.hdr+')');
  t(s.best==8&&st2.bestStreak==8,tag+'best streak 8 kept after the reset');

  // ---- tab left open across days: shown again redraws the header ----
  await boot('2026-12-10T06:30:00Z');
  await at('2026-12-14T06:30:00Z');
  s=await ui();t(s.hdr=='5',tag+'open tab before it is shown again still has the old header ('+s.hdr+')');
  await A.ev(()=>document.dispatchEvent(new Event('visibilitychange')));await sleep(100);
  s=await ui();t(s.hdr=='0'&&s.streak==5,tag+'tab shown again after missed days: header redraws to 0, stored streak untouched ('+s.hdr+')');

  // ---- far gap ----
  await boot('2027-01-20T06:30:00Z');
  s=await ui();t(s.hdr=='0',tag+'a month later: header shows 0 ('+s.hdr+')');

  // ---- share card: truncated title ends on a whole word ----
  await A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp)},TALL);await sleep(200);
  const words=MIDWORD.split(' ');
  for(const inp of [{title:MIDWORD,stars:2},{title:MIDWORD,stars:2,kind:'custom'}]){
   const c=await A.ev(async inp=>{const cd=await SysDrawShare.renderShareCard(inp);return{layout:cd.layout,lines:cd.title.lines,truncated:cd.title.truncated}},inp);
   const last=c.lines[c.lines.length-1];
   const whole=last.replace(/\u2026$/,'').split(' ').filter(Boolean).every(x=>words.includes(x));
   t(c.truncated&&last.endsWith('\u2026')&&whole,tag+(inp.kind?'custom ':'')+'truncated share card title ends on a whole word ('+c.layout+': '+JSON.stringify(c.lines)+')');}
  const lw=await A.ev(async()=>{const cd=await SysDrawShare.renderShareCard({title:'Kulhad '+('Supercalifragilisticexpialidocious').repeat(5)+' feed',stars:1});return cd.title.lines});
  t(lw.length>0&&lw[lw.length-1].endsWith('\u2026'),tag+'very long unbroken word still truncates with an ellipsis ('+JSON.stringify(lw)+')');

  // ---- changelog mentions the streak ----
  const {b:lb,p:lp,errs:lerrs}=await launch(BASE,{landing:true});await lp.setViewport({width:w,height:h});
  const chg=await lp.evaluate(async()=>{const btn=document.getElementById('lChangelog');if(!btn)return 'nobtn';btn.click();await new Promise(r=>setTimeout(r,300));const m=document.getElementById('modal');return m?m.textContent:null});
  const lov=await lp.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  t(!lov,tag+'changelog landing no horizontal overflow');t(lerrs.length==0,tag+'landing zero console/page errors '+lerrs.join('|'));await lb.close();
  t(!!chg&&/streak now grows on any day you solve a scenario, run a Check or read a story in Story mode/.test(chg),tag+'changelog lists the streak activity change');
  t(!await ov(),tag+'landing no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})();
