// W5-7: cache headers. A repeat visit through serve.js (which applies vercel.json) makes no request for /js, /css or /data; the HTML still revalidates.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const hits=[];srv.on('request',(q,r)=>r.on('finish',()=>hits.push({u:q.url.split('?')[0],s:r.statusCode})));
 const {b}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const p=await b.newPage();const heads={};p.on('response',r=>{heads[r.url().replace(BASE,'/')]=r.headers()});
 await p.goto(BASE+'?app=1');await sleep(1500);
 const h=u=>heads[u]||{};
 t(h('/js/app.js')['cache-control']=='public, max-age=3600, stale-while-revalidate=86400','/js/app.js: Cache-Control is max-age=3600, stale-while-revalidate=86400');
 t(h('/css/app.css')['cache-control']==h('/js/app.js')['cache-control']&&h('/data/concepts.js')['cache-control']==h('/js/app.js')['cache-control'],'/css and /data carry the same header');
 t(/must-revalidate/.test(h('/')['cache-control']||h('/?app=1')['cache-control']||heads[Object.keys(heads).find(k=>/^\/\?app=1/.test(k))||'']['cache-control']||''),'the HTML document still revalidates (max-age=0, must-revalidate)');
 t(h('/js/app.js')['content-security-policy']&&h('/js/app.js')['x-frame-options']=='DENY','the security headers are still sent with them');
 const first=hits.filter(x=>/^\/(js|css|data)\//.test(x.u)).length;t(first>20,'first visit fetched the files ('+first+')');
 hits.length=0;await p.goto(BASE+'?app=1');await sleep(1500);
 const again=hits.filter(x=>/^\/(js|css|data)\//.test(x.u));t(again.length==0,'repeat visit: 0 requests (no revalidation) for /js, /css, /data (got '+again.length+')');
 t(hits.filter(x=>/^\/(index\.html)?$/.test(x.u)).every(x=>x.s==304)&&hits.length>=1,'repeat visit: the HTML is revalidated with a 304');
 t(await p.evaluate(()=>typeof SysDraw=='object')&&await p.evaluate(()=>document.querySelector('#chk')!=null),'the app works from cache');
 await b.close();srv.close()})();
