// W2-4: hard-coded colours became tokens, and nothing moved. Served through serve.js (real vercel.json headers and CSP).
// Day 3 values are the oracle: every colour below is what the app drew before W2-4 (or the snap listed in audit/pass2/w2day4/DESIGN.md section 3).
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const {loadSupport}=require('./support-config');
const HEX=/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const get=async u=>(await fetch(BASE+u)).text();
 const ap=strip(await get('css/app.css')),ld=strip(await get('css/landing.css'));
 const nApp=(ap.match(HEX)||[]).length,nLd=(ld.match(HEX)||[]).length;
 t(nApp<=10,'app.css serves '+nApp+' hex literals (gate <= 10)');
 t(nLd==0,'landing.css serves '+nLd+' hex literals');
 for(const f of ['js/guide.js','js/landing.js','js/reader.js','js/game.js']){const n=((await get(f)).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/mg,'').match(HEX)||[]).length;t(n==0,f+' serves '+n+' hex literals')}
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('console',m=>{if(m.type()=='error')errs.push('console: '+m.text())});
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(600);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 // every var(--x) in the parsed stylesheets resolves on :root (--p is set per element by the level ring)
 const unres=await A.ev(()=>{const cs=getComputedStyle(document.documentElement),names=new Set(),total={n:0};
  const walk=r=>{if(r.cssRules)[...r.cssRules].forEach(walk);if(r.style){for(const m of r.cssText.matchAll(/var\(\s*--([\w-]+)\s*([,)])/g))if(m[2]==')'){names.add(m[1]);total.n++}}};
  for(const s of document.styleSheets)for(const r of s.cssRules)walk(r);
  return{total:total.n,distinct:names.size,missing:[...names].filter(n=>n!='p'&&!cs.getPropertyValue('--'+n).trim())}});
 t(unres.missing.length==0&&unres.distinct>30,unres.total+' var() uses ('+unres.distinct+' names) all resolve on :root'+(unres.missing.length?' — missing: '+unres.missing.join(','):''));
 // computed colours equal the Day 3 values
 const probe=async(html,css)=>A.ev((html,css)=>{const w=document.createElement('div');w.innerHTML=html;const e=w.firstElementChild;document.body.append(w);const cs=getComputedStyle(e);const r=Object.fromEntries(css.map(k=>[k,cs[k]]));w.remove();return r},html,css);
 const tier=await probe('<span class="chip chip-acc">x</span>',['backgroundColor','color']);
 t(tier.backgroundColor=='rgb(168, 67, 31)'&&tier.color=='rgb(255, 255, 255)','tier chip: accent fill, white text '+JSON.stringify(tier));
 const lab={};for(const [k,v] of Object.entries({'b-measure':'rgb(62, 92, 99)','b-cause':'rgb(122, 59, 82)','b-analogy':'rgb(138, 106, 18)','b-fix':'rgb(36, 97, 61)','b-tradeoff':'rgb(168, 67, 31)'})){lab[k]=(await probe('<div class="'+k+'"><span class="chip chip-caps chip-ink">x</span></div>',[]),await A.ev(k=>{const w=document.createElement('div');w.innerHTML='<div class="'+k+'"><span class="chip chip-caps chip-ink">x</span></div>';document.body.append(w);const c=getComputedStyle(w.querySelector('.chip')).backgroundColor;w.remove();return c},k))==v}
 t(Object.values(lab).every(Boolean),'reader label colours (measure, cause, analogy, fix, trade-off) are unchanged '+JSON.stringify(lab));
 const no=await probe('<span class="chip chip-no">x</span>',['color','backgroundColor']);
 t(no.color=='rgb(179, 38, 30)','struck-through chip text uses --bad (snap from #8A2A0C): '+no.color);
 const ring=await probe('<div id="coachRing"></div>',['boxShadow']);
 t(/\/ 0\.25\)/.test(ring.boxShadow)&&/rgba\(58, 47, 36, 0\.35\)/.test(ring.boxShadow),'coach ring: 25% accent glow and 35% scrim from tokens ('+ring.boxShadow.slice(0,120)+')');
 const ph=await probe('<svg><rect class="porthit" width="5" height="5"/></svg>',[]);
 const portFill=await A.ev(()=>{const w=document.createElement('div');w.innerHTML='<svg><rect class="porthit" width="5" height="5"/></svg>';document.body.append(w);const f=getComputedStyle(w.querySelector('rect')).fill;w.remove();return f});
 t(portFill=='rgba(0, 0, 0, 0)','port hit area is still a transparent fill: '+portFill);
 // hover colours and token overrides (the CSS follows the token, not a copy)
 await A.ev(()=>{const d=document.createElement('div');d.id='__probe';d.style.cssText='position:fixed;left:200px;top:300px;z-index:9999';d.innerHTML='<button class="pri" id="__pri">P</button> <button id="__gold">G</button>';document.body.append(d)});
 const bg=id=>A.ev(id=>getComputedStyle(document.querySelector(id)).backgroundColor,id);
 await p.hover('#__pri');await sleep(450);const priH=await bg('#__pri');
 await A.ev(()=>document.documentElement.style.setProperty('--accent-hover','rgb(1, 2, 3)'));await sleep(450);const priO=await bg('#__pri');await A.ev(()=>document.documentElement.style.removeProperty('--accent-hover'));
 await p.hover('#__gold');await sleep(450);const goldH=await bg('#__gold');
 t(priH=='rgb(143, 56, 24)'&&goldH=='rgb(234, 223, 196)','button hover colours: primary keeps #8F3818, secondary goes to the sunk surface #EADFC4 (W2-5 retired the gold button): '+priH+' / '+goldH);
 t(priO=='rgb(1, 2, 3)','button.pri:hover follows --accent-hover (override gave '+priO+')');
 await A.ev(()=>document.querySelector('#__probe').remove());
 // canvas node: white fill, ink shadow (snap from #111)
 await A.ev(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]])});await sleep(300);
 const node=await A.ev(()=>{const r=document.querySelector('.node>rect'),cs=getComputedStyle(r);return{fill:cs.fill,filter:cs.filter}});
 t(node.fill=='rgb(255, 255, 255)'&&/rgb\(31, 26, 23\)/.test(node.filter),'node rect: white fill, ink drop shadow '+JSON.stringify(node));
 const dots=await A.ev(()=>getComputedStyle(document.querySelector('#wrap')).backgroundImage);
 t(/rgba\(17, 17, 31, 0\.18\)/.test(dots),'canvas dot grid comes from --dot: '+dots.slice(0,70));
 // modal scrim and its override
 await A.ev(()=>showProfile());await sleep(300);
 const scrim=await bg('#modal');
 await A.ev(()=>document.documentElement.style.setProperty('--scrim-strong','rgb(9, 9, 9)'));const scrimO=await bg('#modal');await A.ev(()=>document.documentElement.style.removeProperty('--scrim-strong'));
 t(/^rgba\(58, 47, 36, 0\.7(02)?\)$/.test(scrim)&&scrimO=='rgb(9, 9, 9)','modal scrim is --scrim-strong and follows it: '+scrim+' / '+scrimO);
 await p.setViewport({width:700,height:900});await sleep(300);const drawerScrim=await bg('#scrim');await p.setViewport({width:1440,height:900});
 t(/^rgba\(58, 47, 36, 0\.3[45]\d*\)$/.test(drawerScrim),'drawer scrim (<= 768 px) is --scrim: '+drawerScrim);
 // guide tiles and the landing demo: var() inside SVG attributes resolves to the token colour (not the black default)
 const svgCheck=sc=>A.ev(sc=>{const probe=document.createElement('i');document.body.append(probe);const bad=[],ex=[];let n=0,lit=0;
  document.querySelectorAll(sc+' svg *, svg'+sc+' *').forEach(e=>{for(const a of ['fill','stroke']){const v=e.getAttribute(a);if(!v)continue;if(/^#/.test(v)&&!e.closest(sc)){lit++;if(ex.length<3)ex.push(e.tagName+'.'+(e.getAttribute('class')||'')+' '+a+'='+v)}if(/^var\(/.test(v)){n++;probe.style.color=v;const want=getComputedStyle(probe).color,got=getComputedStyle(e)[a];if(want!=got||!want)bad.push(a+'='+v+' want '+want+' got '+got)}}});probe.remove();return{n,bad:bad.slice(0,4),lit,ex}},sc);
 await A.ev(()=>showLearn());await sleep(500);
 const g1=await svgCheck('.gtart');t(g1.n>20&&g1.bad.length==0&&g1.lit==0,'guide tiles: '+g1.n+' SVG attributes use var(), all resolve to the token colour, none left as hex '+JSON.stringify(g1.bad)+JSON.stringify(g1.ex));
 await A.ev(()=>localStorage.clear());await p.goto(BASE);await sleep(1800);
 const lc=await A.ev(()=>{const l=document.getElementById('landing'),a=document.getElementById('lGuru'),svg=a&&a.querySelector('svg');
  return{vis:Landing.visible,bg:getComputedStyle(l).backgroundColor,button:getComputedStyle(document.querySelector('#landing .lguide')).backgroundColor,
   icon:svg&&getComputedStyle(svg).stroke}});
 t(lc.vis&&lc.bg=='rgb(244, 236, 216)'&&lc.button=='rgb(255, 253, 247)','landing: page and learning buttons use theme tokens '+JSON.stringify(lc));
 t(!lc.icon,'landing: no Guru Dakshina icon when no support link is set');
 {const L=await launch(BASE,{landing:true});await loadSupport(L.p);
  const icon=await L.p.evaluate(()=>{const svg=document.querySelector('#lGuru svg');return svg&&getComputedStyle(svg).stroke});
  t(icon=='rgb(168, 67, 31)','landing configured: Guru Dakshina icon uses the accent token ('+icon+')');await L.b.close();}
 const g2=await svgCheck('#landing');
 const hex=await A.ev(()=>[...document.querySelectorAll('#landing svg, #landing svg *')].filter(e=>[...e.attributes].some(a=>/#[0-9a-f]{3,8}\b/i.test(a.value))).length);
 t(g2.bad.length==0&&g2.lit==0&&hex==0,'landing SVG icons have no hardcoded colours '+JSON.stringify(g2.bad));
 // confetti colours come from the tokens
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);
 const conf=await A.ev(()=>{const probe=document.createElement('i');document.body.append(probe);const norm=c=>{probe.style.color=c;return getComputedStyle(probe).color};const got=confettiColors().map(norm);probe.remove();return got});
 t(JSON.stringify(conf)==JSON.stringify(['rgb(168, 67, 31)','rgb(148, 205, 165)','rgb(233, 168, 32)','rgb(196, 86, 47)','rgb(234, 223, 196)','rgb(31, 26, 23)']),'confetti palette is read from tokens and equals the old six colours '+JSON.stringify(conf));
 t(await A.ev(()=>window.__csp.length)==0,'no CSP violation');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();
