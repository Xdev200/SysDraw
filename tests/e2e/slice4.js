const {launch,api,sleep,APP}=require('./lib');
(async()=>{const udd='/tmp/sd-udd4';require('fs').rmSync(udd,{recursive:true,force:true});
 const {b,p,errs}=await launch(undefined,{udd});const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 // real user progress: solve b1 with the mouse
 await A.ev(()=>{document.querySelector('#clr').click()});
 await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);await A.dragPalette('sql',1050,250);
 const [c,s,d]=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(c,s);await A.connectNodes(s,d);await A.click('#chk');
 const real=await A.ev(()=>({xp:P.xp,stars:lastRes.stars,key:!!localStorage.getItem('sysdraw.profile.v1')}));t(real.stars==3&&real.xp>0&&real.key,'real progress saved under sysdraw.* '+JSON.stringify(real));
 await A.click('.dd>button');await A.click('#sv');
 for(const route of ['#show=demo','#show=campaign','#selftest']){await p.goto(APP+route);await sleep(1500)}
 const st=await A.ev(()=>document.title);t(st=='SELFTEST PASS','selftest passes in test namespace ('+st+')');
 const out=await A.ev(()=>document.querySelector('#selftest')&&document.querySelector('#selftest').textContent);if(out&&/FAIL/.test(out))console.log(out);
 await p.goto(APP);await sleep(600);
 const after=await A.ev(()=>({xp:P.xp,b1:P.best.b1,ns:STORE.ns,design:!!STORE.get('design.b1'),keys:Object.keys(localStorage)}));
 t(after.xp==real.xp&&after.b1&&after.b1.stars==3&&after.ns=='sysdraw.'&&after.design,'real profile + saved design intact after test routes '+JSON.stringify(after));
 t(after.keys.some(k=>k.startsWith('sysdraw-test.')),'test data lived in sysdraw-test.*');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();
