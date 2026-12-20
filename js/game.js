// ---- Gamification, profile, achievements, monetization runtime ----
// The local calendar date (not UTC): the daily challenge and the streak roll over at the user's own midnight.
// Dates already stored by older builds were UTC dates; award() tolerates the one-day skew (see the streak line).
const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const dayDiff=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const LEVELS=[[0,'Intern'],[400,'Junior Engineer'],[1200,'Senior Engineer'],[2800,'Staff Engineer'],[5000,'Principal Architect']];
// Storage namespaces: real progress lives under 'sysdraw.'; test-only hash routes (#show=…, #selftest)
// use 'sysdraw-test.' so seeding/wiping there can never touch a real profile.
const TEST_MODE=/^#(show=|selftest)/.test(location.hash);
// Every storage access goes through STORE: it never throws (blocked/private/full storage), and getJSON never lets a
// corrupt or hand-edited payload crash boot. Anything unreadable, or anything validation had to drop, is copied to
// corrupt.<key>.<n> first (max 5 per key, never deleted) so a later autosave cannot destroy the user's only copy.
const STORE={ns:TEST_MODE?'sysdraw-test.':'sysdraw.',
  get(k){try{return localStorage.getItem(this.ns+k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(this.ns+k,v);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(this.ns+k)}catch(e){}},
  keys(){try{return Object.keys(localStorage).filter(k=>k.startsWith(this.ns)).map(k=>k.slice(this.ns.length))}catch(e){return[]}},
  clear(){try{Object.keys(localStorage).filter(k=>k.startsWith(this.ns)).forEach(k=>localStorage.removeItem(k))}catch(e){}},
  quarantine(k,raw,why){for(let n=0;n<5;n++){const q='corrupt.'+k+'.'+n,old=this.get(q);if(old==null){this.set(q,JSON.stringify({at:new Date().toISOString(),why,raw}));return true}
    try{if(JSON.parse(old).raw===raw)return true}catch(e){}}return false},
  // validate(parsed) returns the cleaned value, or undefined when unusable. Unusable → fallback. Lossy → quarantine, still use the cleaned value.
  getJSON(k,validate,fallback){const raw=this.get(k);if(raw==null)return fallback;let v;
    try{v=JSON.parse(raw)}catch(e){this.quarantine(k,raw,'unparseable');return fallback}
    try{const r=validate?validate(v):v;if(r===undefined||r===null){this.quarantine(k,raw,'bad shape');return fallback}
      if(!covers(r,v))this.quarantine(k,raw,'repaired');return r}catch(e){this.quarantine(k,raw,'validator threw');return fallback}}};
// does cleaned value r still contain everything in source v? (extra keys in r are fine)
function covers(r,v){if(v===null||typeof v!='object')return r===v;if(r===null||typeof r!='object'||Array.isArray(r)!==Array.isArray(v))return false;
  return Array.isArray(v)?v.length==r.length&&v.every((x,i)=>covers(r[i],x)):Object.keys(v).every(k=>k in r&&covers(r[k],v[k]))}
const isObj=x=>!!x&&typeof x=='object'&&!Array.isArray(x),finite=x=>typeof x=='number'&&Number.isFinite(x);
// Graph {nodes:[{id,t,x,y}],edges:[{a,b}]}. Lenient on purpose (unknown component types stay: a renamed type still draws);
// drops only entries that cannot be drawn. Extra keys on the payload are preserved.
function cleanGraph(o){if(!isObj(o)||!Array.isArray(o.nodes)||o.nodes.length>1000)return undefined;const ids=new Set(),nodes=[];
  o.nodes.forEach(n=>{if(isObj(n)&&Number.isInteger(n.id)&&n.id>=0&&!ids.has(n.id)&&typeof n.t=='string'&&finite(n.x)&&finite(n.y)){ids.add(n.id);nodes.push(n)}});
  const edges=(Array.isArray(o.edges)?o.edges:[]).filter(e=>isObj(e)&&ids.has(e.a)&&ids.has(e.b));return{...o,nodes,edges}}
const pureGraph=o=>({nodes:o.nodes,edges:o.edges});
// stored design: legacy raw {nodes,edges} (explicit Save) or autosave envelope {v:1,at,graph}
function validateStoredDesign(o){if(isObj(o)&&!('nodes' in o)&&isObj(o.graph)){const gr=cleanGraph(o.graph);return gr&&{...o,graph:gr}}return cleanGraph(o)}
const storedGraph=k=>{const d=STORE.getJSON(k,validateStoredDesign,null);return d?pureGraph(d.graph||d):null};
function validateProfile(o){if(!isObj(o))return undefined;const d=defProfile(),out={};
  for(const k of Object.keys(o)){if(!(k in d)){out[k]=o[k];continue}const dv=d[k],v=o[k];
    if(Array.isArray(dv)?Array.isArray(v):isObj(dv)?isObj(v):typeof v==typeof dv&&(typeof v!='number'||finite(v)))out[k]=v}
  if(out.best){const b={};for(const id of Object.keys(out.best)){const e=out.best[id];if(isObj(e)&&finite(e.stars)&&finite(e.xp)&&e.stars>=0&&e.stars<=3)b[id]=e}out.best=b}
  if(out.custom)out.custom=out.custom.filter(c=>isObj(c)&&typeof c.id=='string'&&typeof c.title=='string');
  return Object.assign(d,out)}
// ---- schema version + migrations ----
// v0 = unversioned data written before Day 2 (profile.v1, design.<id>). Its shape is already the v1 shape, so 0→1 rewrites nothing.
// Add the next step as MIGRATIONS[1]=store=>{…}. Steps must be additive; a throwing step stops the chain and leaves data as it was.
let SCHEMA_VERSION=1;   // let so tests can exercise a future step
const MIGRATIONS={0:()=>{}};
function migrateStorage(){const raw=STORE.get('schema');let v=raw==null?0:parseInt(raw,10);if(!Number.isInteger(v)||v<0)v=0;
  if(v>SCHEMA_VERSION)return{from:v,to:v,newer:true};            // written by a newer build: leave everything alone
  const from=v;if(v<SCHEMA_VERSION){
    STORE.keys().filter(k=>!/^(backup|corrupt)\./.test(k)&&k!='schema').forEach(k=>{const b='backup.'+from+'.'+k;if(STORE.get(b)==null)STORE.set(b,STORE.get(k))});
    try{while(v<SCHEMA_VERSION){const f=MIGRATIONS[v];if(f)f(STORE);v++;STORE.set('schema',String(v))}}catch(e){return{from,to:v,error:String(e&&e.message||e)}}}
  return{from,to:v}}
// switching between test and real routes without a reload would keep the wrong namespace
addEventListener('hashchange',()=>{const t=/^#(show=|selftest)/.test(location.hash);if(t||t!=TEST_MODE)location.reload()});
const PKEY='profile.v1';
const defProfile=()=>({xp:0,best:{},ach:{},streak:0,bestStreak:0,lastDay:'',hintDay:'',hintsToday:0,totalHints:0,placed:0,wires:0,sims:0,solves:0,pro:false,plan:'',license:'',dailyDone:'',custom:[]});
const MIGRATION=migrateStorage();
let P=STORE.getJSON(PKEY,validateProfile,null)||defProfile();
const saveP=()=>STORE.set(PKEY,JSON.stringify(P));
function levelOf(xp){let i=0;LEVELS.forEach((l,j)=>{if(xp>=l[0])i=j});const nx=LEVELS[i+1];return{i,title:LEVELS[i][1],cur:LEVELS[i][0],next:nx?nx[0]:null,pct:nx?(xp-LEVELS[i][0])/(nx[0]-LEVELS[i][0]):1}}
const totalStars=()=>Object.values(P.best).reduce((a,b)=>a+(b.stars||0),0);
const scenarioList=tr=>((tr==='frontend'?FRONTEND_SCENARIOS:BACKEND_SCENARIOS)||SCENARIOS);
const solvedIn=(t,tr)=>scenarioList(tr||(typeof curTrack!=='undefined'?curTrack:'backend')).filter(s=>s.tier==t).every(s=>(P.best[s.id]||{}).stars>0);
const ACH=[
 ['first','rocket','Hello World','Solve your first scenario',()=>P.solves>=1],
 ['three','star','Perfectionist','Earn 3 stars on a scenario',()=>Object.values(P.best).some(b=>b.stars==3)],
 ['nohint','brain','No Training Wheels','Solve a scenario without hints',p=>p&&p.noHints&&p.stars>0],
 ['fire','extinguisher','Firefighter','Resolve an incident scenario',p=>p&&p.s.type=='incident'&&p.stars>0],
 ['beg','cap','Graduate','Solve every Beginner scenario',()=>solvedIn('Beginner','backend'),()=>tierLive('Beginner')],
 ['int','wrench','Practitioner','Solve every Intermediate scenario',()=>solvedIn('Intermediate','backend'),()=>tierLive('Intermediate')],
 ['adv','crane','Builder of Systems','Solve every Advanced scenario',()=>solvedIn('Advanced','backend'),()=>tierLive('Advanced')],
 ['exp','crown','Grand Architect','Solve every Expert scenario',()=>solvedIn('Expert','backend'),()=>tierLive('Expert')],
 ['auth','lock','Gatekeeper','Solve every Auth scenario',()=>themeSolved('auth'),()=>themeLive('auth')],
 ['search','search','Search Party','Solve every Search scenario',()=>themeSolved('search'),()=>themeLive('search')],
 ['fbeg','cap','Frontend Graduate','Solve every Frontend Beginner scenario',()=>solvedIn('Beginner','frontend'),()=>tierLive('Beginner')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['fint','image','Interface Practitioner','Solve every Frontend Intermediate scenario',()=>solvedIn('Intermediate','frontend'),()=>tierLive('Intermediate')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['fadv','layout','Interface Architect','Solve every Frontend Advanced scenario',()=>solvedIn('Advanced','frontend'),()=>tierLive('Advanced')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['flive','signal','Live Wire','Solve every Frontend realtime scenario',()=>themeSolved('realtime'),()=>themeLive('realtime')],
 ['fmedia','clapper','Showtime','Solve every Frontend media scenario',()=>themeSolved('media'),()=>themeLive('media')],
 ['streak3','flame','On Fire','3-day streak',()=>P.streak>=3],
 ['streak7','volcano','Unstoppable','7-day streak',()=>P.streak>=7],
 ['daily','calendar','Daily Driver','Complete a daily challenge',()=>!!P.dailyDone],
 ['placer','brick','Lego Master','Place 50 components',()=>P.placed>=50],
 ['wirer','plug','Wire Wizard','Draw 50 connections',()=>P.wires>=50],
 ['sim','wave','Traffic Controller','Run the simulator 5 times',()=>P.sims>=5],
 ['senior','medal','Promotion!','Reach Senior Engineer',()=>P.xp>=1200],
 ['stars30','sparkle','Star Collector','Collect 30 stars',()=>totalStars()>=30],
 ['pro','gem','Supporter','Unlock SysDraw Pro',()=>CONFIG.PRO_ENABLED&&P.pro,()=>CONFIG.PRO_ENABLED],
 ['creator','pencil','Scenario Author','Create a custom scenario',()=>P.custom.length>0,()=>isPro()]
];
// a badge is shown/unlockable only if its 6th element (visibility) passes: keeps every visible badge reachable with live content
const tierLive=t=>CONFIG.LIVE_TIERS.includes(t);
const themeOf=th=>(typeof allCampaignScenarios==='function'?allCampaignScenarios():SCENARIOS).filter(s=>s.theme==th);
const themeLive=th=>themeOf(th).length>0&&themeOf(th).every(s=>tierLive(s.tier));
const themeSolved=th=>themeLive(th)&&themeOf(th).every(s=>(P.best[s.id]||{}).stars>0);
const visibleAch=()=>ACH.filter(a=>!a[5]||a[5]());
// everything unlocked by one action shares a single toast
function checkAch(ctx){const won=[];visibleAch().forEach(([id,ic,name,desc,f])=>{if(!P.ach[id]&&f(ctx)){P.ach[id]=today();saveP();won.push([ic,name,desc])}});
  if(won.length==1)toast(`${ui(won[0][0])}Achievement unlocked`,`<b>${won[0][1]}</b><br>${won[0][2]}`,'ach');
  else if(won.length>1)toast(`${ui('medal')}${won.length} achievements unlocked`,won.map(([ic,name,desc])=>`${ui(ic)}<b>${name}</b>: ${desc}`).join('<br>'),'ach')}
function bump(k,n=1){P[k]+=n;saveP();checkAch();if(P[k]===n&&typeof track=='function'){if(k=='placed')track('first_node');else if(k=='wires')track('first_connection')}}
// --- access control ---
const isFreeScenario=s=>s.custom||CONFIG.FREE.tiers.includes(s.tier)||CONFIG.FREE.extraScenarioIds.includes(s.id);
const isPro=()=>!CONFIG.PRO_ENABLED||P.pro;
const proLocked=s=>!isPro()&&!isFreeScenario(s);
function progressUnlocked(s){const list=s.custom?[]:scenarioList(s.track||'backend');const i=list.indexOf(s);if(i<=0)return true;
  // a scenario unlocks when the previous one is solved, or the first of a tier when 60% of the previous tier is solved
  const prev=list[i-1];if((P.best[prev.id]||{}).stars>0)return true;
  if(prev.tier!=s.tier){const pt=list.filter(x=>x.tier==prev.tier);return pt.filter(x=>(P.best[x.id]||{}).stars>0).length/pt.length>=.6}return false}
const isLive=s=>!!s.custom||tierLive(s.tier);
const liveScenarios=()=>(typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS).filter(isLive);
const playable=s=>s.custom||(isLive(s)&&progressUnlocked(s)&&!proLocked(s));
// Daily pool = unlocked, unsolved and not the scenario that is open. The pick is stored per local day (STORE 'daily') so opening it,
// or solving something else, does not change it mid-day; a pick that is no longer playable is re-picked. When the strict pool is empty
// (a new user who only has b1) the daily falls back to a looser pool and is not stored, so it is re-evaluated once b2 unlocks.
let _dailyMem=null;
function dailyScenario(){const all=typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS,pool=all.filter(playable),d=today();
 let st=null;try{const raw=STORE.get('daily');st=raw?JSON.parse(raw):_dailyMem}catch(e){st=_dailyMem}
 if(st&&st.d===d){const k=pool.find(x=>x.id===st.id);if(k)return k}
 let c=null;try{c=typeof cur!=='undefined'?cur:null}catch(e){}
 const solved=x=>((P.best[x.id]||{}).stars||0)>0,strict=pool.filter(x=>!solved(x)&&!(c&&x.id===c.id));
 let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;
 if(strict.length){const k=strict[h%strict.length];_dailyMem={d,id:k.id};STORE.set('daily',JSON.stringify(_dailyMem));return k}
 const loose=[pool.filter(x=>!solved(x)),pool.filter(x=>!(c&&x.id===c.id)),pool].find(a=>a.length)||pool;return loose[h%loose.length]}
function hintsLeft(){if(isPro())return Infinity;if(P.hintDay!=today()){P.hintDay=today();P.hintsToday=0;saveP()}return Math.max(0,CONFIG.FREE.hintsPerDay-P.hintsToday)}
function spendHint(){if(isPro()){P.totalHints++;saveP();return true}if(hintsLeft()<=0)return false;P.hintsToday++;P.totalHints++;saveP();return true}
// --- streak activity (W4-5) ---
// A solve, a Check run or a story read counts as the day's activity. All three share the one streak step on the existing
// profile fields (streak, lastDay, bestStreak), so a day counts once however many activities happen, and older builds still read it.
const STREAK_SOURCES=['solve','check','story'];
function touchStreak(src){if(!STREAK_SOURCES.includes(src))return false;
  const d=today();if(P.lastDay==d)return false;// already counted today
  const gap=P.lastDay?dayDiff(P.lastDay,d):null;P.streak=gap===1?P.streak+1:(gap!==null&&gap<0?Math.max(1,P.streak):1);// gap<0: a UTC date written by an older build, or the clock moved back: keep the streak
  P.lastDay=d;P.bestStreak=Math.max(P.bestStreak,P.streak);saveP();
  if(typeof updateHeader=='function')updateHeader();checkAch();return true}
// Day 6: the streak as it stands today, for display only. After a missed day (lastDay older than yesterday) the stored count is
// stale until the next activity resets it to 1, so show 0. Storage is not touched; bestStreak is kept.
function currentStreak(){if(!P.lastDay||!P.streak)return P.streak;
  const gap=dayDiff(P.lastDay,today());return isFinite(gap)&&gap>=2?0:P.streak}
// --- awarding ---
function award(s,res,noHints){const prev=P.best[s.id]||{stars:0,xp:0},base=s.custom?80:TIER_XP[s.tier];
  let xp=Math.round(base*res.stars/3)+(res.stars==3?Math.round(base*.25):0)+(noHints&&res.stars>0?30:0);
  const gained=Math.max(0,xp-prev.xp);let bonus=0,isDaily=false;
  if(res.stars>0){if(!prev.stars){P.solves++;if(P.solves==1&&typeof track=='function')track('first_pass',{id:s.id,stars:res.stars})}
    touchStreak('solve');const d=today();
    const ds=dailyScenario();if(ds&&ds.id==s.id&&P.dailyDone!=d){bonus=75;P.dailyDone=d;isDaily=true}}
  const lvBefore=levelOf(P.xp).i;
  P.best[s.id]={stars:Math.max(prev.stars,res.stars),xp:Math.max(prev.xp,xp)};P.xp+=gained+bonus;saveP();
  const lvAfter=levelOf(P.xp);if(lvAfter.i>lvBefore)setTimeout(()=>{toast(ui('sparkle')+'Level up!',`You are now a <b>${lvAfter.title}</b>`,'lvl');confetti(220)},900);
  checkAch({s,stars:res.stars,noHints});return{gained,bonus,isDaily,total:gained+bonus}}
// --- license (PLACEHOLDER validation — see MONETIZATION.md) ---
function licChecksum(body){let h=7;for(const c of body)h=(h*131+c.charCodeAt(0))%1679616;return h.toString(36).toUpperCase().padStart(4,'0')}
function validLicenseFormat(k){k=(k||'').trim().toUpperCase();const m=k.match(new RegExp('^'+CONFIG.LICENSE.prefix+'-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$'));return!!m&&licChecksum(m[1]+m[2])==m[3]}
async function activateLicense(k){if(!CONFIG.PRO_ENABLED)return false;k=(k||'').trim().toUpperCase();
  if(CONFIG.LICENSE.verifyUrl){try{const r=await fetch(CONFIG.LICENSE.verifyUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k})});const j=await r.json();if(!j.valid)return false;P.plan=j.plan||'pro'}catch(e){return false}}
  else if(!validLicenseFormat(k))return false;
  P.pro=true;P.license=k;P.plan=P.plan||'pro';saveP();checkAch();return true}
function deactivatePro(){P.pro=false;P.license='';P.plan='';saveP()}
// --- toasts & confetti ---
function toast(title,body,kind=''){const t=document.createElement('div');t.className='toast '+kind;t.innerHTML=`<div class=tt>${title}</div><div>${body}</div>`;const box=document.getElementById('toasts');t.onclick=()=>t.remove();box.append(t);while(box.children.length>2)box.firstChild.remove();setTimeout(()=>t.classList.add('out'),3800);setTimeout(()=>t.remove(),4400)}
// canvas needs resolved colours: read the tokens (W2-4)
function confettiColors(){const cs=getComputedStyle(document.documentElement);return['--accent','--ok-fill','--highlight','--accent-fill','--surface-sunk','--line'].map(n=>cs.getPropertyValue(n).trim())}
function confetti(n=160){if(document.body.classList.contains('nofx')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cv=document.getElementById('confetti'),x=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;cv.style.display='block';
  const cols=confettiColors(),ps=[...Array(n)].map(()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.35,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,r:Math.random()*6+3,c:cols[Math.random()*6|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));let f=0;
  (function step(){x.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});
    if(++f<150)requestAnimationFrame(step);else{x.clearRect(0,0,cv.width,cv.height);cv.style.display='none'}})()}
