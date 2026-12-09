// W2-1: css/tokens.css loads first, every legacy variable name resolves to today's exact value through the alias chain,
// the semantic tokens exist, and the tokens really drive the app (override one raw colour, the header follows).
// Served through serve.js, so the real vercel.json headers and CSP apply.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const crypto=require('crypto');
const sha=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,12);
// frozen: the Pass 1 / Week 1 theme block of css/app.css (3c9931d), colours as hex
const LEGACY={cream:'#EEEBE3',paper:'#F7F4EE',wood:'#F1DBB5',wood2:'#E8CC9C',salmon:'#E9A08A','salmon-t':'#FBE3DA',terra:'#D9663E','terra-d':'#A8431F',cobalt:'#2343D8','cobalt-t':'#DDE3FB',mint:'#44D98A','mint-t':'#D9F6E6',ink:'#111111',brown:'#7A6650',txt:'#1d1a16',mut:'#5a5146',rule:'#d9d3c4',bg:'#EEEBE3',panel:'#EEEBE3',card:'#ffffff',line:'#111111',acc:'#2343D8',gold:'#E9A08A',ok:'#1b8a4f',bad:'#C2410C',hint:'#7a4a00'};
const SEMANTIC=['surface','surface-raised','surface-sunk','surface-sunk-2','surface-card','text','text-mut','text-on-accent','text-hint','accent','accent-fill','accent-tint','accent-warm','accent-warm-ink','highlight','highlight-tint','header-bg','ok','ok-fill','ok-tint','bad','line','rule','node-bg','node-stroke','node-sel','port','edge','edge-sel','bw','bw-strong','r-sm','r-md','r-lg','r-pill','sh-1','sh-2','sh-3','s-1','s-2','s-3','s-4','s-5','s-6','font-display','font-body','font-mono','fs-xs','fs-sm','fs-md','fs-lg','fs-xl','fs-2xl','lh-tight','lh-body','dur-fast','dur-med'];
const RAW=['c-paper','c-paper-2','c-ink','c-chai','c-terra','c-terra-ink','c-turmeric','c-pass','c-pass-ink','c-fail','c-mut','c-rule'];
// sha1 (12 hex) of the texture strings as they were in app.css before the move
const TEX={grain:'1227cea6ba5e',waves:'f7ec60e550a4',grid:'fcb917401e9e'};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const get=async u=>{const r=await fetch(BASE+u);return{status:r.status,h:Object.fromEntries(r.headers),text:await r.text()}};
 const tk=await get('css/tokens.css'),ap=await get('css/app.css'),ld=await get('css/landing.css');
 t(tk.status==200&&/text\/css/.test(tk.h['content-type']),'css/tokens.css is served (200, text/css)');
 t(tk.h['cache-control']==ap.h['cache-control']&&/max-age=3600/.test(tk.h['cache-control']),'tokens.css carries the same /css cache rule as app.css ('+tk.h['cache-control']+')');
 t(!/@import/.test(tk.text)&&tk.text.length<8000,'tokens.css is a plain file (no @import) of '+tk.text.length+' bytes');
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 const order=await A.ev(()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute('href')));
 t(JSON.stringify(order)==JSON.stringify(['css/tokens.css','css/app.css','css/landing.css']),'index.html links tokens.css first, then app.css and landing.css ('+order.join(', ')+')');
 t(await A.ev(()=>[...document.styleSheets].every(s=>{try{return s.cssRules.length>0}catch(e){return false}})&&/tokens\.css$/.test(document.styleSheets[0].href)),'tokens.css is the first parsed stylesheet and has rules');
 t(await A.ev(()=>window.__csp.length)==0&&errs.length==0,'no CSP violation and no console errors with the extra stylesheet');
 // legacy names resolve to today's values (compare the computed colour of a probe against the literal)
 const bad=[];for(const [n,hex] of Object.entries(LEGACY)){const r=await A.ev((n,hex)=>{const a=document.createElement('i'),c=document.createElement('i');document.body.append(a,c);a.style.color=`var(--${n})`;c.style.color=hex;const x=getComputedStyle(a).color,y=getComputedStyle(c).color;a.remove();c.remove();return[x,y]},n,hex);if(r[0]!=r[1])bad.push(`${n}: ${r[0]} != ${r[1]}`)}
 t(bad.length==0,`all ${Object.keys(LEGACY).length} legacy colour names resolve to their Pass 1 values`+(bad.length?' — '+bad.join('; '):''));
 const nc=await A.ev(()=>{const cs=getComputedStyle(document.documentElement);return{bw:cs.getPropertyValue('--bw').trim(),sh:cs.getPropertyValue('--sh').trim().replace(/\s+/g,' ')}});
 t(nc.bw=='2px'&&/^3px 3px 0 (#111|var\(--c-ink\))$/.test(nc.sh)||nc.sh=='3px 3px 0 var(--c-ink)','--bw is 2px and --sh is 3px 3px 0 ink ('+nc.bw+' / '+nc.sh+')');
 const tex=await A.ev(()=>{const cs=getComputedStyle(document.documentElement);return['grain','waves','grid'].map(k=>cs.getPropertyValue('--'+k).trim())});
 t(['grain','waves','grid'].every((k,i)=>sha(tex[i])==TEX[k]),'the three textures (--grain, --waves, --grid) are byte-identical to the ones that were in app.css');
 const miss=await A.ev(l=>l.filter(n=>!getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim()),[...SEMANTIC,...RAW]);
 t(miss.length==0,`all ${SEMANTIC.length} semantic and ${RAW.length} raw tokens are defined`+(miss.length?' — missing: '+miss.join(','):''));
 // single source of truth: app.css and landing.css declare none of the legacy names
 const decl=n=>new RegExp('(^|[;{\\s])--'+n+'\\s*:').test(ap.text+ld.text);
 const dup=[...Object.keys(LEGACY),'sh','grain','waves','grid','bw'].filter(decl);
 t(dup.length==0,'app.css and landing.css no longer declare any legacy colour variable (single source): '+(dup.join(',')||'none')+'; layout vars stay: '+(/--side-w\s*:/.test(ap.text)&&/--pal-w\s*:/.test(ap.text)));
 // computed styles in the real app equal today's values
 const cs=await A.ev(()=>({head:getComputedStyle(document.querySelector('header')).backgroundColor,body:getComputedStyle(document.body).backgroundColor,chk:getComputedStyle(document.querySelector('#chk')).backgroundColor}));
 t(cs.head=='rgb(122, 102, 80)'&&cs.body=='rgb(238, 235, 227)'&&cs.chk=='rgb(35, 67, 216)','header, page and Check button colours are today\'s (#7A6650, #EEEBE3, #2343D8): '+JSON.stringify(cs));
 // the tokens drive the app: change one raw colour and the header follows
 const live=await A.ev(()=>{document.documentElement.style.setProperty('--c-chai','rgb(255, 0, 0)');const x=getComputedStyle(document.querySelector('header')).backgroundColor;document.documentElement.style.removeProperty('--c-chai');return x});
 t(live=='rgb(255, 0, 0)','overriding --c-chai recolours the header: the alias chain --brown → --header-bg → --c-chai is live');
 const live2=await A.ev(()=>{document.documentElement.style.setProperty('--accent-fill','rgb(0, 128, 0)');const x=document.createElement('button');x.className='pri';document.body.append(x);const c=getComputedStyle(x).backgroundColor;x.remove();document.documentElement.style.removeProperty('--accent-fill');return c});
 t(live2=='rgb(0, 128, 0)','overriding --accent-fill recolours a primary button (button.pri uses --cobalt → --accent-fill)');
 // landing page also resolves tokens
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE);await p.waitForFunction(()=>typeof Landing=='object');await sleep(500);
 t(await A.ev(()=>Landing.visible&&getComputedStyle(document.documentElement).getPropertyValue('--c-ink').trim()=='#111'&&window.__csp.length==0),'the landing page loads the same tokens with no CSP violation');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();
