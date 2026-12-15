// W2-1: css/tokens.css loads first, every legacy variable name resolves to today's exact value through the alias chain,
// the semantic tokens exist, and the tokens really drive the app (override one raw colour, the header follows).
// Served through serve.js, so the real vercel.json headers and CSP apply.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const crypto=require('crypto');
const sha=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,12);
// W2-2a: the old variable names now resolve to the Blueprint values (audit/09 + DESIGN.md deviations D1-D3). Was: the frozen Pass 1 values (3c9931d).
const LEGACY={cream:'#F4ECD8',paper:'#FFFDF7',wood:'#EADFC4',wood2:'#E2D4AE',salmon:'#E9A820','salmon-t':'#FBEFD0',terra:'#C4562F','terra-d':'#A8431F',cobalt:'#A8431F','cobalt-t':'#F6E0D5',mint:'#94CDA5','mint-t':'#DCEBDD',ink:'#1F1A17',brown:'#6B4226',txt:'#1F1A17',mut:'#5A5146',rule:'#D9CDB0',bg:'#F4ECD8',panel:'#F4ECD8',card:'#ffffff',line:'#1F1A17',acc:'#A8431F',gold:'#E9A820',ok:'#24613D',bad:'#B3261E',hint:'#6B4226'};
const SEMANTIC=['surface','surface-raised','surface-sunk','surface-sunk-2','surface-card','text','text-mut','text-on-accent','text-hint','accent','accent-fill','accent-tint','accent-warm','accent-warm-ink','highlight','highlight-tint','header-bg','ok','ok-fill','ok-tint','bad','line','rule','node-bg','node-stroke','node-sel','port','edge','edge-sel','bw','bw-strong','r-sm','r-md','r-lg','r-pill','sh-1','sh-2','sh-3','s-1','s-2','s-3','s-4','s-5','s-6','font-display','font-body','font-mono','fs-xs','fs-sm','fs-md','fs-lg','fs-xl','fs-2xl','lh-tight','lh-body','dur-fast','dur-med'];
const RAW=['c-paper','c-paper-2','c-ink','c-chai','c-terra','c-terra-ink','c-turmeric','c-pass','c-pass-ink','c-pass-fill','c-fail','c-mut','c-rule'];
// sha1 (12 hex) of the three texture strings in tokens.css (W2-2a: recoloured from cobalt/tan to ink/rule; shapes unchanged)
const TEX={grain:'3ec158aa30e5',waves:'d2a1dd0d336b',grid:'18edf2e104c2'};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const get=async u=>{const r=await fetch(BASE+u);return{status:r.status,h:Object.fromEntries(r.headers),text:await r.text()}};
 const tk=await get('css/tokens.css'),ap=await get('css/app.css'),ld=await get('css/landing.css');
 t(tk.status==200&&/text\/css/.test(tk.h['content-type']),'css/tokens.css is served (200, text/css)');
 t(tk.h['cache-control']==ap.h['cache-control']&&/max-age=3600/.test(tk.h['cache-control']),'tokens.css carries the same /css cache rule as app.css ('+tk.h['cache-control']+')');
 t(!/@import/.test(tk.text)&&tk.text.length<12000,'tokens.css is a plain file (no @import) of '+tk.text.length+' bytes (limit 12000: W2-4 added 12 tokens; was 8000)');
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 const order=await A.ev(()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute('href')));
 t(JSON.stringify(order)==JSON.stringify(['css/tokens.css','css/app.css','css/landing.css']),'index.html links tokens.css first, then app.css and landing.css ('+order.join(', ')+')');
 t(await A.ev(()=>[...document.styleSheets].every(s=>{try{return s.cssRules.length>0}catch(e){return false}})&&/tokens\.css$/.test(document.styleSheets[0].href)),'tokens.css is the first parsed stylesheet and has rules');
 t(await A.ev(()=>window.__csp.length)==0&&errs.length==0,'no CSP violation and no console errors with the extra stylesheet');
 // legacy names resolve to the Blueprint values (compare the computed colour of a probe against the literal)
 const bad=[];for(const [n,hex] of Object.entries(LEGACY)){const r=await A.ev((n,hex)=>{const a=document.createElement('i'),c=document.createElement('i');document.body.append(a,c);a.style.color=`var(--${n})`;c.style.color=hex;const x=getComputedStyle(a).color,y=getComputedStyle(c).color;a.remove();c.remove();return[x,y]},n,hex);if(r[0]!=r[1])bad.push(`${n}: ${r[0]} != ${r[1]}`)}
 t(bad.length==0,`all ${Object.keys(LEGACY).length} legacy colour names resolve to their Blueprint values`+(bad.length?' — '+bad.join('; '):''));
 const nc=await A.ev(()=>{const cs=getComputedStyle(document.documentElement);return{bw:cs.getPropertyValue('--bw').trim(),sh:cs.getPropertyValue('--sh').trim().replace(/\s+/g,' ')}});
 t(nc.bw=='2px'&&/^3px 3px 0 (#111|#1F1A17|var\(--c-ink\))$/.test(nc.sh)||nc.sh=='3px 3px 0 var(--c-ink)','--bw is 2px and --sh is 3px 3px 0 ink ('+nc.bw+' / '+nc.sh+')');
 const tex=await A.ev(()=>{const cs=getComputedStyle(document.documentElement);return['grain','waves','grid'].map(k=>cs.getPropertyValue('--'+k).trim())});
 t(['grain','waves','grid'].every((k,i)=>sha(tex[i])==TEX[k]),'the three textures (--grain, --waves, --grid) match the recoloured textures in tokens.css (hash)');
 const miss=await A.ev(l=>l.filter(n=>!getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim()),[...SEMANTIC,...RAW]);
 t(miss.length==0,`all ${SEMANTIC.length} semantic and ${RAW.length} raw tokens are defined`+(miss.length?' — missing: '+miss.join(','):''));
 // single source of truth: app.css and landing.css declare none of the legacy names
 const decl=n=>new RegExp('(^|[;{\\s])--'+n+'\\s*:').test(ap.text+ld.text);
 const dup=[...Object.keys(LEGACY),'sh','grain','waves','grid','bw'].filter(decl);
 t(dup.length==0,'app.css and landing.css no longer declare any legacy colour variable (single source): '+(dup.join(',')||'none')+'; layout vars stay: '+(/--side-w\s*:/.test(ap.text)&&/--pal-w\s*:/.test(ap.text)));
 // computed styles in the real app equal today's values
 const cs=await A.ev(()=>({head:getComputedStyle(document.querySelector('header')).backgroundColor,body:getComputedStyle(document.body).backgroundColor,chk:getComputedStyle(document.querySelector('#chk')).backgroundColor}));
 t(cs.head=='rgb(107, 66, 38)'&&cs.body=='rgb(244, 236, 216)'&&cs.chk=='rgb(168, 67, 31)','header, page and Check button colours are the Blueprint ones (#6B4226, #F4ECD8, #A8431F): '+JSON.stringify(cs));
 // the tokens drive the app: change one raw colour and the header follows
 const live=await A.ev(()=>{document.documentElement.style.setProperty('--c-chai','rgb(255, 0, 0)');const x=getComputedStyle(document.querySelector('header')).backgroundColor;document.documentElement.style.removeProperty('--c-chai');return x});
 t(live=='rgb(255, 0, 0)','overriding --c-chai recolours the header: the alias chain --brown → --header-bg → --c-chai is live');
 const live2=await A.ev(()=>{document.documentElement.style.setProperty('--accent','rgb(0, 128, 0)');const x=document.createElement('button');x.className='pri';document.body.append(x);const c=getComputedStyle(x).backgroundColor;x.remove();document.documentElement.style.removeProperty('--accent');return c});
 t(live2=='rgb(0, 128, 0)','overriding --accent recolours a primary button (button.pri uses --cobalt → --accent, the ink variant; D1)');
 // landing page also resolves tokens
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE);await p.waitForFunction(()=>typeof Landing=='object');await sleep(500);
 t(await A.ev(()=>Landing.visible&&getComputedStyle(document.documentElement).getPropertyValue('--c-ink').trim()=='#1F1A17'&&window.__csp.length==0),'the landing page loads the same tokens with no CSP violation');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();
