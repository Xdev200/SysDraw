// Vercel-style static serving over http: headers, ignored paths, and the app working under the CSP.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const fs=require('fs');
(async()=>{const srv=await start(0),base='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const get=async u=>{const r=await fetch(base+u);return{status:r.status,csp:r.headers.get('content-security-policy')}};
 const home=await get('');t(home.status==200&&/default-src 'self'/.test(home.csp),'GET / → index.html with CSP header');
 for(const u of ['tests/e2e/lib.js','scripts/build-concepts.js','NOTES-MVP.md','screenshot.png'])t((await get(u)).status==404,'excluded by .vercelignore: '+u);
 for(const u of ['js/app.js','css/app.css','data/concepts.js','data/concepts.json','data/frontend-concepts.js','js/frontend-scenarios.js','js/tracks.js'])t((await get(u)).status==200,'served: '+u);
 const {b,p,errs,dl}=await launch(base);const A=api(p);const cspErr=[];p.on('console',m=>{if(/Content Security Policy/i.test(m.text()))cspErr.push(m.text())});
 await sleep(400);t(await A.ev(()=>Concepts.count()==215&&!!document.querySelector('#pal .pi')),'app boots over http with 215 concepts');
 await A.ev(()=>document.querySelector('#clr').click());await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);await A.dragPalette('sql',1000,250);
 const [c,s,d]=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(c,s);await A.connectNodes(s,d);await A.click('#chk');
 t(await A.ev(()=>lastRes.stars)==3,'drag, connect and Check work over http (b1 3★)');
 await A.click('#hint');await A.clickNode(s);t(await A.ev(()=>!!document.querySelector('#sideBody .concept')),'inline onclick handlers + concept card work under CSP');
 await A.ev(()=>exportPNG());await sleep(1500);t(fs.readdirSync(dl).some(f=>f.endsWith('.png')),'Export PNG works under CSP (data: image → canvas → blob download)');
 await p.reload();await sleep(500);t(await A.ev(()=>P.best.b1&&P.best.b1.stars==3),'progress persists across reload on http origin');
 t(!cspErr.length,'no CSP violations '+cspErr.join('|'));t(errs.length==0,'no console/page errors '+errs.join('|'));await b.close();srv.close()})();
