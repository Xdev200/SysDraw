// Landing copy: no unmeasured performance numbers, and text stays inside its container.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await p.evaluate(()=>document.fonts.ready);await sleep(300);
  const r=await p.evaluate(()=>[...document.querySelectorAll('#landing h1,#landing p,#landing button,#landing a')].map(el=>{
    const c=el.getBoundingClientRect();return{text:(el.textContent||el.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim(),over:el.scrollWidth>el.clientWidth+1||c.left<0||c.right>innerWidth+1};
  }));
  const tag='landing '+w;
  t(r.length>=8,tag+': heading, description, controls and footer are shown ('+r.length+')');
  t(r.every(x=>x.text.length>0),tag+': every text element has text');
  t(r.every(x=>!x.over),tag+': text stays inside its container '+JSON.stringify(r.filter(x=>x.over)));
  const all=await p.evaluate(()=>document.getElementById('landing').innerText);
  t(!/p99|\d+\s*ms|\d+K?\s*RPS/i.test(all),tag+': no numeric latency or throughput claim');
  const nums=all.match(/\d+/g)||[];
  t(nums.length===1&&nums[0]==='215',tag+': the only number is the lesson count ('+nums.join(', ')+')');
  t(errs.length===0,tag+': no page errors '+errs.join('|'));
  await b.close()}
 srv.close();})().catch(e=>{console.log('FAIL slice52 crashed '+e.stack);process.exit(1)});
