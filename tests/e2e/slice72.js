// Open-source label and GitHub links on the landing page, /learn pages and in the app's help dialog.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{
 const srv=await start(0),BASE='http://localhost:'+srv.address().port+'/';
 const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const URL_='https://github.com/Xdev200/SysDraw';
 const {b,p,errs}=await launch(BASE,{landing:true});const A=api(p);
 const link=sel=>{const a=document.querySelector(sel);if(!a)return null;const r=a.getBoundingClientRect();return{href:a.getAttribute('href'),target:a.getAttribute('target'),rel:a.getAttribute('rel'),name:a.getAttribute('aria-label'),text:a.textContent.replace(/\s+/g,' ').trim(),w:r.width,h:r.height,l:r.left,r:r.right}};
 const safe=a=>!!a&&a.href===URL_&&a.target==='_blank'&&a.rel==='noopener noreferrer';
 for(const [w,h] of [[1440,900],[375,812]]){
  await p.evaluate(()=>localStorage.clear());
  await p.setViewport({width:w,height:h});await p.goto(BASE);await sleep(250);
  for(const theme of ['light','dark']){
   await p.evaluate(theme=>document.documentElement.setAttribute('data-theme',theme),theme);
   const r=await p.evaluate(src=>{
    const get=eval('('+src+')'),l=document.getElementById('landing');
    return{promises:[...l.querySelectorAll('.lpromise')].map(e=>e.textContent.trim()),count:l.querySelectorAll('a.lrepo').length,a:get('#landing .lhead a.lrepo'),
     overflow:l.scrollWidth>l.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1};
   },link.toString());
   const tag='open source '+w+' '+theme+': ';
   t(r.promises.length===1&&r.promises[0]==='Free · Open source · Works offline · No ads',tag+'promise includes Open source');
   t(r.count===1&&safe(r.a)&&r.a.name==='View source on GitHub (opens in a new tab)',tag+'GitHub link has the right URL, target, rel and accessible name '+JSON.stringify(r.a));
   t(!!r.a&&r.a.w>=44&&r.a.h>=44&&r.a.l>=0&&r.a.r<=w+1,tag+'GitHub link is at least 44x44 and inside the viewport');
   t(!r.overflow,tag+'no horizontal overflow');
  }
  for(const route of ['learn/','learn/scalability/']){
   await p.goto(BASE+route);await sleep(150);
   const r=await p.evaluate(src=>({a:eval('('+src+')')('footer.foot a[href="https://github.com/Xdev200/SysDraw"]'),overflow:document.documentElement.scrollWidth>innerWidth+1}),link.toString());
   t(safe(r.a)&&r.a.text==='Open source · GitHub'&&!r.overflow,'open source '+w+': /'+route+' footer links to GitHub without horizontal overflow '+JSON.stringify(r));
  }
  await p.goto(BASE+'?app=1');await sleep(250);
  const help=await p.evaluate(src=>{showKbHelp();return eval('('+src+')')('#modal a[href="https://github.com/Xdev200/SysDraw"]')},link.toString());
  t(safe(help)&&help.name==='View source on GitHub (opens in a new tab)','open source '+w+': keyboard help links to GitHub '+JSON.stringify(help));
 }
 t(errs.length===0,'open source: no console/page errors '+errs.join(' | '));
 await b.close();srv.close();
})().catch(e=>{console.log('FAIL slice72 crashed '+e.stack);process.exit(1)});
