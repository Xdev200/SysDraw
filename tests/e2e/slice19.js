// W5-8: safe storage. Legacy (pre-versioning) payloads load unchanged and migrate; corrupt or wrong-shaped payloads
// never crash boot, fall back, and are quarantined instead of destroyed; storage failures are survivable; migration hook order.
const {launch,api,sleep}=require('./lib');const FX=require('./fixtures/legacy-storage-v0.json').storage;
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const boot=async seed=>{await A.ev(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},seed);await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>Onboarding.active&&Onboarding.finish(true))};
 const keys=()=>A.ev(()=>Object.keys(localStorage).sort());
 // ---- 1. legacy payload from the Day 1 build ----
 await boot(FX);await p.keyboard.press('Escape');
 const L=await A.ev(()=>({xp:P.xp,best:P.best,custom:P.custom.map(c=>c.id),viewed:[...Viewed.set()],track:curTrack,schema:localStorage.getItem('sysdraw.schema'),
   profileRaw:localStorage.getItem('sysdraw.profile.v1'),b2:(openScenario('b2'),JSON.parse(JSON.stringify(g))),b3:(openScenario('b3'),JSON.parse(JSON.stringify(g))),mig:MIGRATION}));
 t(L.xp==385&&L.best.b1.stars==3&&L.best.b2.stars==3&&L.custom.length==1&&L.custom[0]=='c1700000000000','legacy profile loads unchanged: xp, best, custom '+JSON.stringify({xp:L.xp,best:L.best}));
 t(JSON.stringify(L.b2)==JSON.stringify(JSON.parse(FX['sysdraw.design.b2']))&&JSON.stringify(L.b3)==JSON.stringify(JSON.parse(FX['sysdraw.design.b3'])),'legacy saved designs b2 and b3 open exactly as stored');
 t(L.viewed.join()=='client-server-model,http-https'&&L.track=='backend','legacy viewed topics and track preserved');
 t(L.schema=='1'&&L.mig.from==0&&L.mig.to==1&&!L.mig.error,'legacy data migrated 0 → 1: schema stamped '+JSON.stringify(L.mig));
 t(L.profileRaw===FX['sysdraw.profile.v1'],'migration did not rewrite the stored profile (byte-identical)');
 const k1=await keys();t(Object.keys(FX).every(k=>k1.includes(k))&&k1.includes('sysdraw.backup.0.profile.v1')&&k1.includes('sysdraw.backup.0.design.b2'),'pre-migration backups written: '+k1.filter(k=>/backup/.test(k)).join(','));
 t(!k1.some(k=>/corrupt/.test(k)),'valid legacy data was not quarantined');
 const same=await A.ev(fx=>Object.keys(fx).every(k=>localStorage.getItem(k)===fx[k]||k=='sysdraw.onboarded'),FX);t(same,'every legacy key still holds its original text');
 // saved progress is usable: solve b3 on top of legacy profile, old best kept
 await A.ev(()=>{openScenario('b3');build([['client',30,200],['lb',240,200],['server',460,110],['server',460,290],['cache',700,60],['sql',700,250]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6]]);doCheck()});
 t(await A.ev(()=>P.best.b3.stars==3&&P.best.b1.stars==3&&P.xp>385),'solving b3 on a legacy profile adds XP and keeps b1/b2');
 // idempotent: second boot does not migrate again nor overwrite backups
 const bk=await A.ev(()=>localStorage.getItem('sysdraw.backup.0.profile.v1'));await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');
 t(await A.ev(()=>MIGRATION.from==1&&MIGRATION.to==1)&&await A.ev(()=>localStorage.getItem('sysdraw.backup.0.profile.v1'))===bk,'second boot: no migration, backup untouched');
 // ---- 2. corrupt payloads ----
 const bad={'sysdraw.profile.v1':'{not json','sysdraw.design.b2':'[[[','sysdraw.design.b1':'{"nodes":"nope"}','sysdraw.viewed':'{"a":1}','sysdraw.track':'"frontend"x','sysdraw.onboarded':'done'};
 errs.length=0;await boot(bad);
 const C1=await A.ev(()=>({xp:P.xp,best:Object.keys(P.best).length,viewed:Viewed.set().size,b2:(storedGraph('design.b2')||{nodes:[]}).nodes.length,b1:(openScenario('b1'),g.nodes.length),track:curTrack,errors:SysDraw.errors.length}));
 t(C1.xp==0&&C1.best==0&&C1.viewed==0&&C1.b2==0&&C1.b1==0&&C1.track=='backend','corrupt profile/designs/viewed/track: app boots with defaults '+JSON.stringify(C1));
 t(errs.length==0&&C1.errors==0,'no page errors on corrupt storage '+errs.join('|'));
 const q=await A.ev(()=>{const g=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};return{p:g('sysdraw.corrupt.profile.v1.0'),d:g('sysdraw.corrupt.design.b2.0'),d1:g('sysdraw.corrupt.design.b1.0'),v:g('sysdraw.corrupt.viewed.0')}});
 t(q.p&&q.p.raw=='{not json'&&q.d&&q.d.raw=='[[['&&q.d1&&q.d1.raw=='{"nodes":"nope"}'&&q.v&&q.v.raw=='{"a":1}','corrupt originals quarantined verbatim (nothing deleted) '+JSON.stringify(q).slice(0,160));
 t(await A.ev(()=>localStorage.getItem('sysdraw.design.b2'))=='[[[','original corrupt design key is left in place');
 await A.ev(()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()});
 t(await A.ev(()=>P.best.b1.stars==3&&JSON.parse(localStorage.getItem('sysdraw.profile.v1')).best.b1.stars==3)&&(await A.ev(()=>JSON.parse(localStorage.getItem('sysdraw.corrupt.profile.v1.0')).raw))=='{not json','after recovery the app saves normally and the corrupt copy survives the overwrite');
 // ---- 3. wrong shapes ----
 const odd={'sysdraw.profile.v1':JSON.stringify({xp:'lots',streak:7,best:{b1:{stars:9,xp:1},b2:{stars:2,xp:50},b3:null},custom:[1,{id:'x',title:'ok'},{id:5}],futureKey:{a:1}}),
  'sysdraw.design.b1':JSON.stringify({scenario:'b1',nodes:[{id:1,t:'client',x:10,y:10},{id:1,t:'dup',x:0,y:0},{id:2,t:'server',x:'a',y:0},{id:3,t:'oldType',x:5,y:5}],edges:[{a:1,b:3},{a:1,b:9},{a:'x',b:1},null]})};
 await boot(odd);
 const O=await A.ev(()=>({xp:P.xp,streak:P.streak,best:Object.keys(P.best),custom:P.custom.map(c=>c.id),fk:P.futureKey,b2:(openScenario('b1'),JSON.parse(JSON.stringify(g))),q:Object.keys(localStorage).filter(k=>/corrupt/.test(k))}));
 t(O.xp==0&&O.streak==7&&O.best.join()=='b2'&&O.custom.join()=='x'&&O.fk&&O.fk.a==1,'wrong-typed profile fields fall back, valid ones and unknown keys are kept '+JSON.stringify({xp:O.xp,streak:O.streak,best:O.best,custom:O.custom}));
 t(O.b2.nodes.map(n=>n.id+n.t).join()=='1client,3oldType'&&O.b2.edges.length==1&&O.b2.edges[0].b==3,'design keeps drawable nodes (unknown type kept), drops dangling edges '+JSON.stringify(O.b2));
 t(O.q.includes('sysdraw.corrupt.profile.v1.0')&&O.q.includes('sysdraw.corrupt.design.b1.0'),'lossy repairs quarantine the raw payload: '+O.q.join(','));
 // ---- 4. storage that throws ----
 await boot({});await p.evaluateOnNewDocument(()=>{Storage.prototype.getItem=function(){throw new DOMException('blocked','SecurityError')};Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}});
 errs.length=0;await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);
 const S=await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);const r=doCheck();saveDesign();return{stars:r.stars,xp:P.xp,toast:document.querySelector('#toasts').innerText}});
 t(S.stars==3&&/Not saved/.test(S.toast)&&errs.length==0,'blocked/full storage: app boots, Check works in memory, Save says "Not saved", no errors '+JSON.stringify(S)+errs.join('|'));
 await b.close();
 // ---- 5. migration hook ----
 const R=await launch();const B=api(R.p);
 const M=await B.ev(()=>{localStorage.clear();STORE.set('schema','1');STORE.set('profile.v1',JSON.stringify({xp:5,best:{}}));const raw=STORE.get('profile.v1');const log=[];
  MIGRATIONS[1]=s=>{log.push('1→2');s.set('migrated.demo','yes')};MIGRATIONS[2]=()=>{log.push('2→3');throw new Error('boom')};SCHEMA_VERSION=3;
  const res=migrateStorage();return{res,log,schema:STORE.get('schema'),demo:STORE.get('migrated.demo'),bk:STORE.get('backup.1.profile.v1')===raw,same:STORE.get('profile.v1')===raw}});
 t(M.log.join()=='1→2,2→3'&&M.res.error=='boom'&&M.res.to==2&&M.schema=='2'&&M.demo=='yes'&&M.bk&&M.same,'migration hook: steps run in order, a failing step stops the chain at its last good version, data and backup intact '+JSON.stringify(M));
 const N=await B.ev(()=>{SCHEMA_VERSION=1;STORE.set('schema','7');STORE.set('profile.v1','{"xp":1}');const res=migrateStorage();return{res,schema:STORE.get('schema'),keys:STORE.keys().filter(k=>/backup\.7/.test(k)).length}});
 t(N.res.newer===true&&N.schema=='7'&&N.keys==0,'data from a newer schema is left alone '+JSON.stringify(N));
 t(R.errs.length==0,'no errors '+R.errs.join('|'));await R.b.close()})();
