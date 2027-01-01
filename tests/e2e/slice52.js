// Landing copy: no unmeasured performance numbers, and text stays inside its container.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await p.evaluate(()=>document.fonts.ready);await sleep(300);
  const r=await p.evaluate(()=>[...document.querySelectorAll('#landing h1,#landing p,#landing button,#landing a')].map(el=>{
    const c=el.getBoundingClientRect();return{text:(el.textContent||el.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim(),over:el.scrollWidth>el.clientWidth+1||c.left<0||c.right>innerWidth+1};
  }));
  const tag='landing '+w;
  t(r.length>=7,tag+': heading, description, controls and footer are shown ('+r.length+')');
  t(r.every(x=>x.text.length>0),tag+': every text element has text');
  t(r.every(x=>!x.over),tag+': text stays inside its container '+JSON.stringify(r.filter(x=>x.over)));
  // The decorative blueprint is an illustrative example; the landing copy itself makes no performance claims.
  const {all,example}=await p.evaluate(()=>{
   const l=document.getElementById('landing'),scene=l.querySelector('.lh-blueprint');
   const example=scene?scene.innerText:'';
   const hidden=scene&&scene.hidden;
   scene.hidden=true;const style=scene.getAttribute('style');scene.style.display='none';
   const all=l.innerText;
   if(style===null)scene.removeAttribute('style');else scene.setAttribute('style',style);
   scene.hidden=hidden;
   return{all,example};
  });
  t(!/p99|\d+\s*ms|\d+K?\s*RPS/i.test(all),tag+': no numeric latency or throughput claim in the landing copy');
  const live=await p.evaluate(()=>{
   const count=tr=>guideGroups(tr).reduce((n,g)=>n+g.ids.length,0);
   return{total:String(count('backend')+count('frontend')),backend:String(count('backend')),frontend:String(count('frontend'))};
  });
  const nums=all.match(/\d+/g)||[];
  const expected=['01','02','03',live.total,live.backend,live.frontend];
  t(JSON.stringify(nums)===JSON.stringify(expected),tag+': landing copy numbers are only the three steps and live lesson counts ('+nums.join(', ')+')');
  t(await p.evaluate(()=>document.querySelector('#landing .lh-blueprint').getAttribute('aria-hidden')==='true')&&/URL SHORTENER/.test(example),tag+': example metrics appear only in the decorative blueprint');
  t(errs.length===0,tag+': no page errors '+errs.join('|'));
  await b.close()}
 srv.close();})().catch(e=>{console.log('FAIL slice52 crashed '+e.stack);process.exit(1)});
