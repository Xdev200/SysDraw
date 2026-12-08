// SEO files: robots.txt, sitemap.xml, og.png and the OG/Twitter tags are served (and .vercelignore still hides dev files).
const {launch,sleep}=require('./lib');const {start}=require('./serve');const http=require('http');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port;const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const get=u=>new Promise(res=>http.get(BASE+u,r=>{const c=[];r.on('data',d=>c.push(d));r.on('end',()=>res({s:r.statusCode,type:r.headers['content-type'],cc:r.headers['cache-control'],body:Buffer.concat(c)}))}));
 const rb=await get('/robots.txt');t(rb.s==200&&/text\/plain/.test(rb.type)&&/Sitemap: https:\/\/sysdraw-pink\.vercel\.app\/sitemap\.xml/.test(rb.body.toString()),'/robots.txt: 200 text/plain with the Sitemap line');
 const sm=await get('/sitemap.xml');t(sm.s==200&&/xml/.test(sm.type),'/sitemap.xml: 200 '+sm.type);
 const og=await get('/og.png');t(og.s==200&&og.type=='image/png'&&og.body.readUInt32BE(16)==1200&&og.body.readUInt32BE(20)==630,'/og.png: 200 image/png 1200×630 ('+og.body.length+' bytes)');
 t(/must-revalidate/.test(rb.cc)&&/must-revalidate/.test(sm.cc),'robots.txt and sitemap.xml revalidate (no long cache)');
 for(const u of ['/tests/e2e/lib.js','/audit/10-roadmap.md','/icons.png','/onboarding.png','/data/stories.json','/scripts/og.html'])t((await get(u)).s==404,u+' is still excluded (404)');
 const {b}=await launch();const p=await b.newPage();await p.goto(BASE+'/?app=1');await sleep(600);
 const m=await p.evaluate(()=>{const g=k=>(document.querySelector(`meta[property="${k}"],meta[name="${k}"]`)||{}).content;return{canonical:document.querySelector('link[rel=canonical]').href,og:{title:g('og:title'),image:g('og:image'),type:g('og:type'),url:g('og:url'),alt:g('og:image:alt')},tw:{card:g('twitter:card'),image:g('twitter:image'),title:g('twitter:title')},title:document.title}});
 t(m.canonical=='https://sysdraw-pink.vercel.app/'&&m.og.url==m.canonical,'canonical and og:url are the canonical host');
 t(m.og.title==m.title&&m.tw.title==m.title&&m.og.type=='website'&&m.tw.card=='summary_large_image','og:title, twitter:title and <title> agree; twitter:card is summary_large_image');
 t(m.og.image=='https://sysdraw-pink.vercel.app/og.png'&&m.tw.image==m.og.image&&m.og.alt.length>20,'og:image and twitter:image are the absolute og.png URL, with alt text');
 t((await get(new URL(m.og.image).pathname)).s==200,'the og:image path resolves on this server');
 t(await p.evaluate(()=>typeof SysDraw=='object'),'the app still boots with the new head tags');
 await b.close();srv.close()})();
