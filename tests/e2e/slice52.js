// W3-7: the landing demo checks must not present unmeasured numbers as results.
// Before: fix state "p99 < 25ms" and "Scale: 100K RPS", problem state "p99 840ms", and the "Get feedback" mini card "p99 < 25ms".
// A number is allowed only when its text says it is illustrative. Also: check text stays inside its chip, and node labels stay inside their nodes.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await p.evaluate(()=>document.fonts.ready);await sleep(800);
  await p.hover('#lDemo');
  for(const st of ['problem','fix','problem','fix']){
   await p.evaluate(st=>Landing.setState(st),st);await sleep(600);
   const r=await p.evaluate(()=>[...document.querySelectorAll('#lChecks .lcheck')].map(li=>{const s=li.querySelector('span'),c=li.getBoundingClientRect(),x=s.getBoundingClientRect();
     // text overflow: the span's content wider than its box, or its box past the chip's inner edge
     return {text:s.textContent.trim(),over:s.scrollWidth>s.clientWidth+1||x.right>c.right-2||x.left<c.left,lines:Math.round(x.height/parseFloat(getComputedStyle(s).lineHeight||'16'))}}));
   const tag='landing demo '+w+' '+st;
   t(r.length===4,tag+': 4 checks shown ('+r.length+')');
   const num=r.filter(c=>/\d/.test(c.text)&&!/illustrative/i.test(c.text));
   t(num.length===0,tag+': no unlabelled numeric claim ('+r.map(c=>c.text).join(' | ')+')'+(num.length?' -- numeric: '+num.map(c=>c.text).join(', '):''));
   const over=r.filter(c=>c.over);
   t(over.length===0,tag+': check text stays inside its chip'+(over.length?' -- overflow: '+over.map(c=>c.text).join(', '):''));
   t(r.every(c=>c.text.length>0),tag+': every check has text');
  }
  const mini=await p.evaluate(()=>[...document.querySelectorAll('.lmini')].map(m=>m.textContent.replace(/\s+/g,' ').trim()));
  t(mini.length>0&&!mini.some(x=>/p99|\d+\s*ms|\d+K?\s*RPS/i.test(x)),'landing '+w+': "how it works" mini cards make no numeric latency or throughput claim ('+mini.join(' || ')+')');
  t(errs.length===0,'landing '+w+': no page errors '+errs.join('|'));
  await b.close()}
 srv.close();})();
