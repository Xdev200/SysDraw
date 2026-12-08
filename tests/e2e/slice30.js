// W5-4: target sizes. Every visible control is at least 24 px in both directions; header, track switch, toolbar and menu rows are 32 px.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);const K=p.keyboard;
 const scan=()=>A.ev(()=>{const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!='hidden'&&cs.display!='none'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight&&!e.closest('[inert]')};
  return[...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[tabindex="0"],.porthit')].filter(vis).map(e=>{const r=e.getBoundingClientRect();return{lab:(e.id?'#'+e.id:(typeof e.className=='string'&&e.className?'.'+e.className.split(' ')[0]:e.tagName))+' '+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,18),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,hdr:!!e.closest('header'),seg:!!e.closest('#trackSw'),tb:!!e.closest('#cvbar'),ddm:!!e.closest('.ddm'),port:e.classList.contains('porthit')}})});
 const fresh=async()=>{await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx');openScenario('b1',{quiet:true});build([['client',40,120],['server',40,300]],[[1,2]]);{const n=SysDraw.graph.nodes[1];inspect(n.t,n.id);const c=document.querySelector('.cx');if(c)c.scrollIntoView({block:'center'})}});await sleep(250)};
 for(const [name,w,h,touch] of [['1440',1440,900,false],['768',768,900,true],['375',375,812,true]]){
  await p.setViewport({width:w,height:h,hasTouch:touch,isMobile:w<500});await fresh();let all=await scan();
  await A.ev(()=>document.querySelector('.dd>button').click());await sleep(80);all=all.concat(await scan());await A.ev(()=>document.querySelector('.dd').classList.remove('open'));
  if(w<=768){for(const d of ['pal','side']){await A.ev(d=>setDrawer(d),d);await sleep(350);all=all.concat(await scan())}await A.ev(()=>setDrawer(''))}
  await A.ev(()=>showCampaign());await sleep(250);all=all.concat((await scan()).filter(x=>/^\.x/.test(x.lab)));await A.ev(()=>closeModal());
  const bad=all.filter(x=>Math.min(x.w,x.h)<24);t(bad.length==0,w+' px: no visible control is under 24 px ('+all.length+' scanned'+(bad.length?'; under: '+bad.map(x=>x.lab+' '+x.w+'×'+x.h).join(', '):'')+')');
  const hb=all.filter(x=>(x.hdr||x.ddm)&&!x.seg&&x.lab.indexOf('#brand')!=0);const hs=hb.filter(x=>x.h<31.5);t(hs.length==0,w+' px: header buttons and File-menu rows are ≥32 px tall'+(hs.length?' (short: '+hs.map(x=>x.lab+' '+x.h).join(', ')+')':''));
  const sg=all.filter(x=>x.seg);t(sg.length>=2&&sg.every(x=>x.h>=31.5&&x.w>=31.5),w+' px: track switch buttons are ≥32 px ('+sg.map(x=>x.w+'×'+x.h).join(', ')+')');
  const tb=all.filter(x=>x.tb);t(tb.length>=2&&tb.every(x=>x.h>=31.5),w+' px: canvas toolbar buttons are ≥32 px ('+tb.map(x=>x.h).join(', ')+')');
  const pr=all.filter(x=>x.port);t(pr.length>=2&&pr.every(x=>x.w>=24&&x.h>=24),w+' px: port hit area is ≥24 px ('+(pr[0]?pr[0].w:'none')+' px)');
  if(w<=768){const dc=all.filter(x=>/^\.dclose/.test(x.lab));t(dc.length>=2&&dc.every(x=>x.h>=31.5),w+' px: drawer ✕ Close buttons are ≥32 px')}
  const cx=all.filter(x=>/^\.cx/.test(x.lab));t(cx.length>=1&&cx.every(x=>x.w>=31.5&&x.h>=31.5),w+' px: the Connections ✕ buttons are ≥32 px ('+cx.map(x=>x.w+'×'+x.h).join(', ')+')')}
 // tour (coach) controls
 await p.setViewport({width:1440,height:900});await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(900);
 const co=(await scan()).filter(x=>/^#coach|^\.coach/.test(x.lab)||x.lab.includes('Skip')||x.lab.includes('Next'));t(co.length==0||co.every(x=>x.h>=24),'tutorial buttons are ≥24 px ('+co.map(x=>x.lab+' '+x.h).join(', ')+')');
 // profile chip reachable by keyboard
 await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});await p.focus('#chip');t(await A.ev(()=>document.activeElement.id)=='chip'&&await A.ev(()=>document.querySelector('#chip').getAttribute('role'))=='button','the profile chip is a focusable button');
 await K.press('Enter');await sleep(200);t(await A.ev(()=>document.querySelector('#modal').classList.contains('on')&&/profile/i.test(document.querySelector('#mbox').textContent)),'Enter on the profile chip opens the profile dialog');
 await K.press('Escape');await sleep(100);t(await A.ev(()=>document.activeElement.id)=='chip','focus returns to the profile chip');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})();
