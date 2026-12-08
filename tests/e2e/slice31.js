// W5-3: prefers-reduced-motion. Emulated through CDP; a no-preference run proves the probes can see the motion.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 async function run(reduce){const {b,p,errs}=await launch(undefined,{keepTour:true});const A=api(p);
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]);
  await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(900);
  const tour=await A.ev(()=>({active:Onboarding.active,inf:document.getAnimations().filter(a=>a.effect&&a.effect.getTiming().iterations===Infinity).length,ring:getComputedStyle(document.getElementById('coachRing')||document.body).animationName,ringShown:!!document.getElementById('coachRing')}));
  await A.ev(()=>{Onboarding.finish(true);window.__cf=0;const cv=document.getElementById('confetti');new MutationObserver(()=>{if(cv.style.display=='block')__cf++}).observe(cv,{attributes:true,attributeFilter:['style']});openScenario('b1',{quiet:true});setGraph();build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()});
  await sleep(500);
  const r=await A.ev(()=>({stars:lastRes.stars,cf:__cf,confDisplay:getComputedStyle(document.getElementById('confetti')).display,toastAnim:[...document.querySelectorAll('#toasts .toast')].map(x=>getComputedStyle(x).animationName),btnTr:getComputedStyle(document.querySelector('#chk')).transitionDuration,xp:[...document.querySelectorAll('.xpgain')].map(x=>getComputedStyle(x).animationName),anims:document.getAnimations().length}));
  await p.setViewport({width:375,height:812,isMobile:true,hasTouch:true});await sleep(300);await A.ev(()=>setDrawer('pal'));await sleep(60);
  const dr=await A.ev(()=>({tr:getComputedStyle(document.querySelector('#pal')).transitionDuration,open:getComputedStyle(document.querySelector('#pal')).visibility}));
  await b.close();return{tour,r,dr,errs}}
 const R=await run(true),N=await run(false);
 t(R.r.stars==3&&N.r.stars==3,'both runs solve b1 to 3★');
 t(N.r.cf>0,'control (no preference): #confetti is shown on a 3★ solve, so the probe can see it');
 t(R.r.cf===0&&R.r.confDisplay=='none','reduced motion: #confetti never displays on a 3★ solve');
 t(N.tour.active&&N.tour.ringShown&&N.tour.inf>=1,'control: the tour ring pulses forever without the preference ('+N.tour.inf+' infinite animation, '+N.tour.ring+')');
 t(R.tour.active&&R.tour.ringShown&&R.tour.inf===0&&R.tour.ring=='none','reduced motion: the tour ring is still shown but does not animate (infinite animations: '+R.tour.inf+')');
 t(R.r.toastAnim.length>0&&R.r.toastAnim.every(a=>a=='none')&&N.r.toastAnim.every(a=>a!='none'),'reduced motion: toasts appear without the slide-in ('+R.r.toastAnim+' vs '+N.r.toastAnim+')');
 t(R.r.btnTr=='0s'&&N.r.btnTr!='0s','reduced motion: button transitions are off ('+R.r.btnTr+' vs '+N.r.btnTr+')');
 t(R.r.xp.every(a=>a=='none'),'reduced motion: the XP-gain pop does not animate');
 t(R.r.anims===0,'reduced motion: document.getAnimations() is empty during the solve ('+R.r.anims+')');
 t(R.dr.tr=='0s'&&R.dr.open=='visible'&&N.dr.tr!='0s','reduced motion: the phone drawer opens without sliding ('+R.dr.tr+' vs '+N.dr.tr+')');
 t(R.errs.length==0&&N.errs.length==0,'no console/page errors');
})();
