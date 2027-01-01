// Preview hero variants (?hero=metro|blueprint|board): renders, no horizontal overflow on desktop/mobile,
// 0 console errors, reduced-motion static, and board row opens its scenario.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{
  const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';
  const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
  for(const v of ['metro','blueprint','board']){
    const url=BASE+'?hero='+v;
    const {b,p,errs}=await launch(url,{landing:true});
    for(const [w,h] of [[1440,900],[375,812]]){
      await p.setViewport({width:w,height:h});
      await p.goto(url,{waitUntil:'networkidle0'});
      await p.evaluate(()=>document.fonts.ready);
      await sleep(200);
      const r=await p.evaluate(v=>{
        const l=document.getElementById('landing');
        const hero=l&&l.querySelector('.lhero[data-hero="'+v+'"]');
        const stage=hero&&hero.querySelector('.lh-stage.lh-'+v);
        const h1=hero&&hero.querySelector('h1');
        return{
          ok:!!(hero&&stage&&h1&&h1.textContent.trim()==='Learn system design by building it.'),
          sw:l?l.scrollWidth:0,cw:l?l.clientWidth:0,
          dsw:document.documentElement.scrollWidth,iw:innerWidth
        };
      },v);
      t(r.ok,'hero='+v+' '+w+'x'+h+': renders variant stage and headline');
      t(r.sw<=r.cw+1&&r.dsw<=r.iw+1,'hero='+v+' '+w+'x'+h+': no horizontal overflow ('+r.sw+'/'+r.cw+', '+r.dsw+'/'+r.iw+')');
    }
    // Reduced-motion static check
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await p.setViewport({width:1440,height:900});
    await p.goto(url,{waitUntil:'networkidle0'});
    await sleep(150);
    const stat=await p.evaluate(()=>{
      const st=document.querySelector('#landing .lh-stage');
      const anims=[...st.querySelectorAll('*')].filter(el=>getComputedStyle(el).animationName!=='none').length;
      return{isStatic:!!(st&&st.classList.contains('is-static')),anims};
    });
    t(stat.isStatic&&stat.anims===0,'hero='+v+': prefers-reduced-motion is static (anims='+stat.anims+')');
    // Board row click opens scenario
    if(v==='board'){
      await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      await p.click('#landing .lbd-row[data-id="b5"]');
      await sleep(250);
      const opened=await p.evaluate(()=>({
        landHidden:document.getElementById('landing').hidden,
        title:(document.getElementById('scTitle')||{}).textContent||''
      }));
      t(opened.landHidden&&/URL Shortener/i.test(opened.title),'hero=board: clicking row opens URL Shortener scenario ('+opened.title+')');
    }
    t(errs.length===0,'hero='+v+': 0 console/page errors ('+errs.join('; ')+')');
    await b.close();
  }
  srv.close();
})();
