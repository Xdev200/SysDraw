// Remaining W1-5 fixes D: a story read counts for the daily streak only in Story mode. Opening a topic in Standard mode does not
// Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
// count; switching from Standard to Story in the same open counts; opening straight into Story counts; a Check still counts.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);
 const boot=async pref=>{await A.ev(r=>{localStorage.clear();if(r)localStorage.setItem('sysdraw.readMode',r)},pref);await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await p.evaluate(()=>{CONFIG.STORIES_UI=true})};
 const streak=()=>A.ev(()=>{const x=JSON.parse(localStorage.getItem('sysdraw.profile.v1')||'{}');return x.streak||0});
 const openIn=async mode=>{await A.ev(m=>{Reader.show('availability',m)},mode);await p.waitForFunction(()=>Reader.open&&document.querySelector('#reader.on'));await sleep(300);return A.ev(()=>Reader.mode)};
 const close=async()=>{await A.ev(()=>Reader.close());await sleep(150)};
 await boot('standard');
 t(await openIn()==='standard','opens in Standard mode');
 t(await streak()==0,'Standard open does not count ('+await streak()+')');
 await A.ev(()=>Reader.setMode('story'));await sleep(300);
 t(await A.ev(()=>Reader.mode)==='story'&&await streak()==1,'switching to Story in the same open counts ('+await streak()+')');
 await close();
 await boot(null);
 t(await openIn()==='story','default opens in Story mode');
 t(await streak()==1,'Story open counts ('+await streak()+')');
 await close();
 await boot('standard');
 await A.ev(()=>{openScenario('b1');doCheck()});await sleep(300);
 t(await streak()==1,'a Check still counts ('+await streak()+')');
 t(errs.length==0,'no page errors '+errs.join(' | '));
 await b.close();
})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});
