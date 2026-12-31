// W2-5: buttons, chips and dialogs are three systems. Computed styles on every screen, focus rings, hover, disabled, 44px touch targets.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 p.on('pageerror',e=>errs.push('pageerror: '+e.message));
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(700);
 const coach=await A.ev(()=>{const c=document.querySelector('#coach');if(!c)return null;const cs=getComputedStyle(c);return{sh:cs.boxShadow,r:cs.borderTopLeftRadius,bw:cs.borderTopWidth}});
 await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 // probes: what each variant is supposed to look like, read from the live cascade
 await A.ev(()=>{const d=document.createElement('div');d.id='__probe';d.style.cssText='position:fixed;left:200px;top:300px;z-index:9999;display:flex;gap:12px;background:#fff';
  d.innerHTML='<button id="p-sec">S</button><button id="p-pri" class="pri">P</button><button id="p-gh" class="ghost">G</button><button id="p-on" class="ghost on">O</button><button id="p-dis" disabled>D</button><button id="p-dpri" class="pri" disabled>DP</button>'
  +'<span id="c-base" class="chip">c</span><span id="c-ok" class="chip chip-ok">c</span><span id="c-acc" class="chip chip-acc">c</span><span id="c-hi" class="chip chip-hi">c</span><span id="c-sunk" class="chip chip-sunk">c</span><span id="c-ink" class="chip chip-ink">c</span><span id="c-no" class="chip chip-no">c</span><span id="c-caps" class="chip chip-caps chip-ink">c</span>'
  +'<i id="tok-sunk" style="background:var(--surface-sunk)">t</i><i id="tok-hover" style="background:var(--accent-hover)">t</i><i id="tok-tint" style="background:var(--accent-tint)">t</i>';document.body.append(d)});
 const sig=id=>A.ev(id=>{const cs=getComputedStyle(document.querySelector(id));return{bg:cs.backgroundColor,co:cs.color,sh:cs.boxShadow,bc:cs.borderTopColor,bw:cs.borderTopWidth,op:cs.opacity,cur:cs.cursor}},id);
 const key=s=>[s.bg,s.co,s.sh,s.bc,s.bw].join('|');
 const P={};for(const k of ['sec','pri','gh','on','dis','dpri'])P[k]=await sig('#p-'+k);
 const tok={};for(const k of ['sunk','hover','tint'])tok[k]=(await sig('#tok-'+k)).bg;
 const allowed=new Set(['sec','pri','gh','on'].map(k=>key(P[k])));
 t(allowed.size==4,'secondary, primary, ghost and selected-ghost are four distinct looks (3 variants + selected state)');
 t(P.sec.sh=='rgba(14, 15, 17, 0.1) 0px 1px 2px 0px'&&(P.sec.bw=='1px'||P.sec.bw=='1.5px')&&P.sec.bg=='rgb(255, 255, 255)','secondary: white, crisp ink border, subtle shadow '+key(P.sec));
 t(P.pri.bg=='rgb(18, 58, 134)'&&P.pri.co=='rgb(255, 255, 255)','primary: accent fill, white text');
 t(P.gh.bg=='rgba(0, 0, 0, 0)'&&P.gh.sh=='none'&&P.gh.bc=='rgba(0, 0, 0, 0)','ghost: no fill, no border, no shadow');
 t(P.on.bg==tok.tint&&/inset/.test(P.on.sh)&&P.on.co=='rgb(22, 24, 28)','selected ghost: accent tint with an accent underline and ink text ('+P.on.bg+')');
 t(P.dis.op=='0.5'&&P.dis.cur=='not-allowed'&&P.dis.sh=='none'&&P.dpri.op=='0.5','disabled: half opacity, not-allowed cursor, no shadow, on secondary and primary');
 const CP={};for(const k of ['base','ok','acc','hi','sunk','ink','no','caps'])CP[k]=await A.ev(k=>{const cs=getComputedStyle(document.querySelector('#c-'+k));return{bg:cs.backgroundColor,co:cs.color,r:cs.borderTopLeftRadius,bw:cs.borderTopWidth,bc:cs.borderTopColor,fs:cs.fontSize,fw:cs.fontWeight,tt:cs.textTransform}},k);
 t(Object.values(CP).every(c=>c.r=='999px'&&(c.bw=='1px'||c.bw=='1.5px')&&c.bc=='rgb(22, 24, 28)'),'every chip tone is a pill with a 1.5px ink border');
 t(new Set(['base','ok','acc','hi','sunk','ink','no'].map(k=>CP[k].bg)).size==7,'seven distinct chip fills (card, ok, accent, highlight, sunk, ink, no)');

 t(CP.caps.tt=='uppercase'&&CP.caps.fs=='11px'&&CP.base.fs=='12px','caps modifier is 11px uppercase, base chip is 12px');
 const lum=c=>{const v=c.match(/\d+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const low=Object.entries(CP).filter(([k,c])=>ratio(c.co,c.bg)<4.5).map(([k,c])=>k+' '+ratio(c.co,c.bg).toFixed(2));
 t(low.length==0,'chip text meets 4.5:1 on every tone'+(low.length?' — low: '+low.join(', '):''));
 // hover
 const hov=async(id)=>{await p.hover(id);await sleep(450);const s=await sig(id);await p.mouse.move(5,5);await sleep(200);return s.bg};
 const hs=await hov('#p-sec'),hp=await hov('#p-pri'),hg=await hov('#p-gh'),ho=await hov('#p-on');
 t(hs==tok.sunk&&hg==tok.sunk,'secondary and ghost hover to the sunk surface ('+hs+' / '+hg+')');
 t(hp==tok.hover,'primary hovers to --accent-hover ('+hp+')');
 t(ho==tok.tint,'selected ghost keeps its tint on hover ('+ho+')');
 await A.ev(()=>document.querySelector('#__probe').remove());
 // every real button on every screen is one of those looks (palette tiles and module tiles are cards, not buttons)
 const CARD=['pi','gtile','mn','lguide'];
 const scan=()=>A.ev(CARD=>{const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!='hidden'&&cs.display!='none'&&!e.closest('#__probe')};
  return[...document.querySelectorAll('button')].filter(e=>vis(e)&&!CARD.some(c=>e.classList.contains(c))).map(e=>{const cs=getComputedStyle(e);return{lab:(e.id?'#'+e.id:'.'+(e.className||'button').toString().split(' ').join('.'))+' "'+e.innerText.slice(0,14)+'"',dis:e.disabled,r:cs.borderTopLeftRadius,k:[cs.backgroundColor,cs.color,cs.boxShadow,cs.borderTopColor,cs.borderTopWidth].join('|'),op:cs.opacity}})},CARD);
 const chipScan=()=>A.ev(()=>[...document.querySelectorAll('.chip')].filter(e=>e.offsetParent&&!e.closest('#__probe')).map(e=>{const cs=getComputedStyle(e);return{lab:e.className+' "'+e.textContent.trim().slice(0,12)+'"',r:cs.borderTopLeftRadius,bw:cs.borderTopWidth,bc:cs.borderTopColor,bg:cs.backgroundColor,fw:cs.fontWeight,fs:cs.fontSize}}));
 const modalSig=()=>A.ev(()=>{const m=document.querySelector('#mbox');if(!m)return null;const cs=getComputedStyle(m);return{sh:cs.boxShadow,r:cs.borderTopLeftRadius,bw:cs.borderTopWidth}});
 const seen={buttons:0,chips:[],bad:[],modals:[],radii:new Set()};
 const visit=async(name,isModal)=>{const bs=await scan();seen.buttons+=bs.length;for(const x of bs){seen.radii.add(x.r);const ok=allowed.has(x.k)||(x.dis&&x.op=='0.5');if(!ok)seen.bad.push(name+': '+x.lab+' '+x.k)}
  seen.chips.push(...(await chipScan()).map(c=>({...c,screen:name})));const m=isModal?await modalSig():null;if(m)seen.modals.push({name,...m})};
 await A.ev(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]])});await sleep(300);await visit('app');
 await A.ev(()=>document.querySelector('.dd>button').click());await sleep(100);await visit('file menu');await A.ev(()=>document.querySelector('.dd').classList.remove('open'));
 await A.ev(()=>{document.body.classList.add('nofx');doCheck()});await sleep(500);await visit('check results');
 for(const [n,f] of [['profile',()=>showProfile()],['pricing',()=>showPricing('t')],['campaign',()=>showCampaign()],['learn',()=>showLearn()],['reader',()=>openTopic('load-balancer')],['custom',()=>showCustom&&showCustom()]]){await A.ev(f).catch(()=>{});await sleep(500);await visit(n,true);await A.ev(()=>{try{closeModal()}catch(e){}});await sleep(120)}
 await A.ev(()=>{const m=document.querySelector('#mbox');if(m)m.remove()});
 await p.goto(BASE+'#learn=frontend');await sleep(1000);await visit('frontend learn');
 await p.goto(BASE);await sleep(1300);await visit('landing');
 t(seen.buttons>150&&seen.bad.length==0,seen.buttons+' buttons over '+11+' screens all use one of the three looks'+(seen.bad.length?' — off-system: '+[...new Set(seen.bad)].slice(0,8).join(' ;; '):''));
 t([...seen.radii].every(r=>['5px','0px','50%'].includes(r)),'button radii are 10px, square (tabs) or round (close): '+[...seen.radii].join(', '));
 // chips
 const sh=seen.chips;const badChip=sh.filter(c=>c.r!='999px'||(c.bw!='1px'&&c.bw!='1.5px')||c.bc!='rgb(22, 24, 28)');
 t(sh.length>=20&&badChip.length==0,sh.length+' chips seen on '+new Set(sh.map(c=>c.screen)).size+' screens, all pills with the shared border'+(badChip.length?' — off: '+badChip.slice(0,4).map(c=>c.screen+' '+c.lab).join(' ;; '):''));
 // modals
 const exp={sh:'rgba(14, 15, 17, 0.24) 0px 14px 36px 0px',r:'12px',bw:'3px'};
 const mods=seen.modals;t(mods.length>=5&&mods.every(m=>m.sh==exp.sh&&m.r==exp.r&&m.bw==exp.bw),mods.length+' modals ('+mods.map(m=>m.name).join(', ')+') share one shadow, radius and border: '+mods.filter(m=>m.sh!=exp.sh||m.r!=exp.r).map(m=>m.name+' '+m.sh+' '+m.r).join(' ;; '));
 t(coach&&coach.sh==exp.sh&&coach.r==exp.r&&coach.bw==exp.bw,'the tutorial coach card uses the same modal shadow '+JSON.stringify(coach));
 // focus rings: tab through the header and canvas toolbar
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.activeElement&&document.activeElement.blur()});
 const rings=[];for(let i=0;i<16;i++){await p.keyboard.press('Tab');rings.push(await A.ev(()=>{const e=document.activeElement,cs=getComputedStyle(e);return{lab:e.tagName+(e.id?'#'+e.id:'.'+e.className),btn:e.tagName=='BUTTON'||e.id=='chip',ow:cs.outlineWidth,os:cs.outlineStyle,oc:cs.outlineColor,fv:e.matches(':focus-visible')}}))}
 const fb=rings.filter(r=>r.btn);t(fb.length>=8&&fb.every(r=>r.fv&&r.os=='solid'&&r.ow=='3px'&&r.oc=='rgb(18, 58, 134)'),fb.length+' keyboard-focused buttons show a 3px solid accent ring'+(fb.some(r=>r.ow!='3px')?' — off: '+fb.filter(r=>r.ow!='3px').map(r=>r.lab+' '+r.ow).join(', '):''));
 // touch targets at 375 with a coarse pointer
 await p.setViewport({width:375,height:812,hasTouch:true,isMobile:true});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx');openScenario('b1',{quiet:true});build([['client',40,120],['server',200,120]],[[1,2]])});await sleep(300);
 const coarse=await A.ev(()=>matchMedia('(pointer:coarse)').matches);t(coarse,'the 375px touch emulation reports a coarse pointer');
 const small=async()=>A.ev(()=>{const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!='hidden'&&cs.display!='none'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight&&!e.closest('[inert]')};
  return[...document.querySelectorAll('button,#chip')].filter(vis).filter(e=>e.getBoundingClientRect().height<43.5).map(e=>(e.id?'#'+e.id:'.'+e.className)+' '+Math.round(e.getBoundingClientRect().height))});
 let sm=await small();await A.ev(()=>document.querySelector('.dd>button').click());await sleep(100);sm=sm.concat(await small());await A.ev(()=>document.querySelector('.dd').classList.remove('open'));
 for(const d of ['pal','side']){await A.ev(d=>setDrawer(d),d);await sleep(350);sm=sm.concat(await small())}await A.ev(()=>setDrawer(''));
 await A.ev(()=>showCampaign());await sleep(250);sm=sm.concat(await small());await A.ev(()=>closeModal());
 t(coarse&&sm.length==0,'with a coarse pointer every visible button is at least 44px tall'+(sm.length?' — short: '+[...new Set(sm)].slice(0,10).join(', '):''));
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();
