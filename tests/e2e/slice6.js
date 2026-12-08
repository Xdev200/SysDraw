const {launch,api,sleep}=require('./lib');const fs=require('fs');
(async()=>{const udd='/tmp/sd-udd6';fs.rmSync(udd,{recursive:true,force:true});
 const {b,p,errs}=await launch(undefined,{udd,keepTour:true});const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const step=()=>A.ev(()=>Onboarding.active?Onboarding.steps[Onboarding.i].id:'none');
 t(await step()=='drag'&&await A.ev(()=>!!document.querySelector('#coach')&&!document.querySelector('#modal.on')),'first run: coach mark 1 (drag) shown, no modal covering it');
 t(await A.ev(()=>{const c=document.querySelector('#coach').getBoundingClientRect(),pl=document.querySelector('#pal').getBoundingClientRect(),sd=document.querySelector('#side').getBoundingClientRect();return c.right<=pl.left+1&&c.left>=sd.right-8}),'card placed beside the palette (left of it, over the canvas)');
 await A.dragPalette('client',480,300);t(await step()=='connect','dropping a component advances to step 2 (connect)');
 await A.dragPalette('server',800,300);await sleep(400);
 t(await A.ev(()=>{const r=document.querySelector('#coachRing').getBoundingClientRect(),ps=document.querySelectorAll('#ng .port'),pt=ps[0].getBoundingClientRect();return Math.abs((r.left+r.width/2)-(pt.left+pt.width/2))<2}),'step 2 ring highlights the first node port');
 await p.screenshot({path:require('path').join(require('os').tmpdir(),'sysdraw-onboarding.png')}); // outside the repo so test runs never dirty the tree
 const ids=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(ids[0],ids[1]);t(await step()=='check','drawing a connection advances to step 3 (check)');
 await A.click('#chk');t(await step()=='none'&&await A.ev(()=>STORE.get('onboarded'))=='done','clicking Check finishes the tour and remembers it');
 t(await A.ev(()=>typeof SYSDRAW_TRACK_LOG=='undefined'?'skip':SYSDRAW_TRACK_LOG.some(e=>e.event=='onboarding_done'&&e.props.skipped===false)),'onboarding_done tracked (skipped:false)');
 await p.reload();await sleep(600);t(await step()=='none'&&await A.ev(()=>!document.querySelector('#coach')),'not shown again after reload');
 await A.click('.dd>button');await A.click('#tour');t(await step()=='drag','File → Show tutorial replays it');
 await A.click('#coach .x');t(await step()=='none'&&await A.ev(()=>STORE.get('onboarded'))=='skipped','✕ dismisses the tour');
 // fresh profile: skip button
 await A.ev(()=>{localStorage.clear()});await p.reload();await sleep(600);t(await step()=='drag','fresh profile shows tour again');
 const btns=await p.$$('#coach .cfoot button');await btns[0].click();await sleep(100);t(await step()=='none'&&await A.ev(()=>STORE.get('onboarded'))=='skipped','Skip tour dismisses and remembers');
 await p.reload();await sleep(600);t(await step()=='none','skipped tour stays dismissed after reload');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();
