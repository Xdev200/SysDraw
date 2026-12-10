// W2-2b + W2-3: self-hosted fonts are served same-origin with the real vercel.json headers (font/woff2, immutable cache, CSP),
// exactly two fonts are preloaded and reused by @font-face (no second fetch), no CSP violation or failed font request on the
// landing page and the app, the body/display stacks resolve to the new families, the OFL licences ship next to the fonts,
// and the wood grain (--grain) is used by #pal only, with the scenario brief upright.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'../..');
const FONTS=['bricolage-grotesque-700.v1.woff2','ibm-plex-sans-400-700.v1.woff2','ibm-plex-mono-400.v1.woff2'];
const PRELOAD=['fonts/bricolage-grotesque-700.v1.woff2','fonts/ibm-plex-sans-400-700.v1.woff2'];
const OFL=['OFL-BricolageGrotesque.txt','OFL-IBMPlexSans.txt','OFL-IBMPlexMono.txt'];
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const head=async u=>{const r=await fetch(BASE+u);const buf=Buffer.from(await r.arrayBuffer());return{status:r.status,h:Object.fromEntries(r.headers),buf}};
 // 1. files on disk and on the wire
 for(const f of FONTS){const r=await head('fonts/'+f);
  t(r.status==200&&r.h['content-type']=='font/woff2'&&r.buf.slice(0,4).toString('latin1')=='wOF2','fonts/'+f+' is served 200 as font/woff2 ('+r.buf.length+' bytes, wOF2 signature)');
  t(/max-age=31536000/.test(r.h['cache-control']||'')&&/immutable/.test(r.h['cache-control']||''),'fonts/'+f+' carries the long immutable cache rule ('+r.h['cache-control']+')');
  t(/font-src 'self'/.test(r.h['content-security-policy']||'')&&!r.h['content-encoding'],'fonts/'+f+' gets the site CSP (font-src \'self\') and is not re-compressed')}
 const pre=PRELOAD.reduce((s,f)=>s+fs.statSync(path.join(ROOT,f)).size,0);
 t(pre<60000,'the two preloaded files together are '+pre+' bytes (< 60 KB, R8)');
 for(const f of OFL){const ok=fs.existsSync(path.join(ROOT,'fonts',f))&&/SIL OPEN FONT LICENSE Version 1\.1/.test(fs.readFileSync(path.join(ROOT,'fonts',f),'utf8'));const r=await head('fonts/'+f);
  t(ok&&r.status==200,'fonts/'+f+' exists, is the SIL OFL 1.1 text and is served (200)')}
 // 2. the landing page: preloads, no CSP violation, no failed or doubled font request, the faces load
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 const reqs={},failed=[],bad=[];p.on('request',r=>{if(/\/fonts\//.test(r.url())){const k=r.url().replace(BASE,'');reqs[k]=(reqs[k]||0)+1}});
 p.on('requestfailed',r=>{if(/\/fonts\//.test(r.url()))failed.push(r.url())});p.on('response',r=>{if(/\/fonts\//.test(r.url())&&r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());
 // fresh context for the counting run: reload with the cache disabled
 await p.setCacheEnabled(false);for(const k in reqs)delete reqs[k];
 await p.goto(BASE);await p.waitForFunction(()=>typeof Landing=='object'&&Landing.visible);await A.ev(()=>document.fonts.ready);await sleep(400);
 const pl=await A.ev(()=>[...document.querySelectorAll('link[rel=preload][as=font]')].map(l=>({href:l.getAttribute('href'),type:l.type,co:l.crossOrigin,idx:[...document.head.children].indexOf(l)})));
 const firstCss=await A.ev(()=>[...document.head.children].findIndex(e=>e.matches('link[rel=stylesheet]')));
 t(pl.length==2&&JSON.stringify(pl.map(x=>x.href).sort())==JSON.stringify([...PRELOAD].sort()),'exactly 2 font preloads: '+pl.map(x=>x.href).join(', '));
 t(pl.every(x=>x.type=='font/woff2'&&x.co=='anonymous'&&x.idx<firstCss),'both preloads have type=font/woff2 and crossorigin, and come before the stylesheets in <head>');
 const faces=await A.ev(()=>{const o=[];for(const s of document.styleSheets)for(const r of s.cssRules)if(r instanceof CSSFontFaceRule)o.push({fam:r.style.getPropertyValue('font-family'),src:r.style.getPropertyValue('src'),disp:r.style.getPropertyValue('font-display'),ur:r.style.getPropertyValue('unicode-range')});return o});
 const web=faces.filter(f=>/url\(/.test(f.src));
 t(web.length==3&&web.every(f=>f.disp=='swap'&&f.ur),'3 web @font-face rules, all font-display:swap with a unicode-range');
 t(PRELOAD.every(u=>web.some(f=>f.src.includes(u.split('/')[1]))),'each preloaded file is the src of an @font-face rule');
 t(web.every(f=>!/data:|https?:/.test(f.src)),'no data: or off-site font URL in any @font-face');
 t(faces.filter(f=>/Fallback/.test(f.fam)).length>=3&&faces.filter(f=>/Fallback/.test(f.fam)).every(f=>/local\(/.test(f.src)&&!/url\(/.test(f.src)),'metric-adjusted fallback faces use local() only');
 t(PRELOAD.every(u=>reqs[u]==1),'each preloaded font is fetched once (preload reused by @font-face): '+JSON.stringify(reqs));
 t(failed.length==0&&bad.length==0,'no failed or 4xx/5xx font request '+failed.concat(bad).join(' '));
 const st=await A.ev(()=>({b:document.fonts.check('700 20px "Bricolage Grotesque"'),s:document.fonts.check('400 16px "IBM Plex Sans"')&&document.fonts.check('700 16px "IBM Plex Sans"'),
  body:getComputedStyle(document.body).fontFamily,h1:getComputedStyle(document.querySelector('#landing h1')).fontFamily,csp:window.__csp}));
 t(st.b&&st.s,'Bricolage Grotesque 700 and IBM Plex Sans 400 and 700 (one variable file) are loaded on the landing page');
 t(/^"IBM Plex Sans"/.test(st.body)&&/^"Bricolage Grotesque"/.test(st.h1),'body uses the Plex Sans stack, the landing h1 the Bricolage stack ('+st.body+' | '+st.h1+')');
 t(st.csp.length==0,'no CSP violation on the landing page '+st.csp.join(' '));
 // 3. the app: no CSP violation, grain only on #pal, brief upright, mono on the licence input
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await A.ev(()=>document.fonts.ready);await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 const g=await A.ev(()=>{const sel=[];for(const s of document.styleSheets)for(const r of s.cssRules){const walk=r=>{if(r.cssRules)[...r.cssRules].forEach(walk);if(r.style&&/var\(--grain\)/.test(r.style.cssText))sel.push(r.selectorText)};walk(r)}return sel});
 t(g.length==1&&g[0]=='#pal','var(--grain) is used by #pal only (W2-3): '+JSON.stringify(g));
 const ui=await A.ev(()=>{const probe=c=>{const e=document.createElement('div');e.className=c;document.body.append(e);const cs=getComputedStyle(e),o={fs:cs.fontStyle,bg:cs.backgroundImage,col:cs.backgroundColor};e.remove();return o};
  const i=document.createElement('div');i.className='lic';i.innerHTML='<input>';document.body.append(i);const mono=getComputedStyle(i.firstChild).fontFamily;i.remove();
  return{brief:probe('brief'),mn:probe('mn'),pal:getComputedStyle(document.querySelector('#pal')).backgroundImage,mono,logo:getComputedStyle(document.querySelector('.logo')).fontFamily,csp:window.__csp}});
 t(ui.brief.fs=='normal'&&ui.brief.bg=='none'&&ui.brief.col!='rgba(0, 0, 0, 0)','the scenario brief is upright on a flat colour ('+ui.brief.col+')');
 t(ui.mn.bg=='none'&&ui.mn.col!='rgba(0, 0, 0, 0)','campaign tiles keep their flat colour without grain ('+ui.mn.col+')');
 t(/^url\("data:image\/svg\+xml/.test(ui.pal),'#pal keeps the wood grain');
 t(/^"IBM Plex Mono"/.test(ui.mono)&&/^"Bricolage Grotesque"/.test(ui.logo),'licence input uses the mono stack, the logo the display stack');
 t(ui.csp.length==0,'no CSP violation in the app '+ui.csp.join(' '));
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();
