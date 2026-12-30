// Backend Parts 4-6 lessons (Scaling & Reliability, Distributed Systems, Architecture Patterns): all 28 topics have the approved lesson,
// no lesson (or /learn/ page) contains the "same learning approach" intro line, every [Topic](concept-id) link resolves,
// and every /learn/<id>/ page renders the lesson with its Contents entries. SYSDRAW_LESSONS has 215 lessons in all.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function lessons(){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/lessons.js'),ctx);return ctx.window.SYSDRAW_LESSONS}
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const text=h=>decode(h.replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
function checkPages(ids,L,phase,count){
  for(const id of ids){
    const h=rd('learn/'+id+'/index.html');
    assert.doesNotMatch(h,/same learning approach/i,'learn/'+id);
    const lesson=(h.match(/<div class=lesson>([\s\S]*?)<\/article>/)||[])[1];
    assert.ok(lesson,'learn/'+id+' has no lesson');
    const body=text(lesson);
    const heads=L[id].split('\n').filter(l=>/^## /.test(l)).map(l=>l.slice(3).trim());
    assert.ok(heads.length>=10,id+' has few headings');
    for(const hd of heads)assert.ok(body.includes(hd.replace(/\*\*/g,'')),id+': heading missing on page: '+hd);
    for(const line of L[id].split('\n').map(l=>l.trim()).filter(l=>l&&!/^#/.test(l)&&!l.startsWith('|'))){
      const plain=line.replace(/^- /,'').replace(/^\d+\. /,'').replace(/\[([^\]\n]+)\]\([a-z0-9-]+\)/g,'$1').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
      assert.ok(body.includes(plain),id+': line missing on page: '+plain.slice(0,80));
    }
    assert.doesNotMatch(lesson,/\*\*|\]\([a-z0-9-]+\)/,id+': unrendered markdown');
    for(const m of L[id].matchAll(/\[([^\]\n]+)\]\(([a-z0-9-]+)\)/g))assert.ok(lesson.includes('href="/learn/'+m[2]+'/"'),id+': link not rendered '+m[2]);
    assert.match(h,new RegExp('<span class="lptitle">'+phase+'</span><span class="lpcount">\\d+/'+count+'</span>','i'),id+': phase overview');
    const plist=(h.match(/<ol class="lplist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    for(const p of ids)assert.ok(plist.includes('data-topic="'+p+'"'),id+': phase list missing '+p);
    const toc=(h.match(/<ol class="ltoclist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    const entries=[...toc.matchAll(/data-toc="([^"]+)">([\s\S]*?)<\/a>/g)].map(m=>[m[1],text(m[2])]);
    assert.deepStrictEqual(entries.slice(0,heads.length).map(e=>e[1]),heads.map(x=>x.replace(/\*\*/g,'')),id+': Contents entries');
    for(const [tid] of entries)assert.ok(h.includes('id="'+tid+'"'),id+': Contents target missing '+tid);
    assert.ok(!h.includes('href="/learn/'+id+'/story/"'),id+': story link present while the Hinglish Story UI is hidden');
  }
}
function checkLinks(ids,L){let n=0;
  for(const id of ids)for(const m of L[id].matchAll(/\[([^\]\n]+)\]\(([^)]*)\)/g)){
    n++;assert.match(m[2],/^[a-z0-9-]+$/,id+': bad link target '+m[2]);
    assert.ok(fs.existsSync(path.join(ROOT,'learn',m[2],'index.html')),id+': link to missing topic '+m[2]);
  }
  return n}
const P4=['stateless-vs-stateful','auto-scaling','health-checks','rate-limiting','circuit-breaker','idempotency','backpressure','retries-exponential-backoff','bulkhead'];
const P5=['cap-theorem','eventual-consistency','consistent-hashing','consensus','leader-election','gossip-protocol','quorum','vector-clocks','two-phase-commit','strong-vs-weak-consistency'];
const P6=['message-queue','pub-sub','event-driven-architecture','monolith-vs-microservices','cqrs','saga-pattern','event-sourcing','serverless','batch-vs-stream-processing'];
const ALL=P4.concat(P5,P6);
test('all 28 backend Part 4-6 topics have a lesson, and SYSDRAW_LESSONS has 215 lessons in all',()=>{
  const L=lessons();
  for(const id of ALL){assert.strictEqual(typeof L[id],'string',id+' has no lesson');assert.ok(L[id].length>1000,id+' lesson too short')}
  for(const id of P4)assert.match(L[id],/^# Backend System Design — Part 4 Scaling & Reliability, Topic \d+: /);
  for(const id of P5)assert.match(L[id],/^# Backend System Design — Part 5 Distributed Systems, Topic \d+: /);
  for(const id of P6)assert.match(L[id],/^# Backend System Design — Part 6 Architecture Patterns, Topic \d+: /);
  assert.strictEqual(Object.keys(L).length,215);
});
test('no Part 4-6 lesson contains the "same learning approach" intro line, and the lesson starts cleanly after the title',()=>{
  const L=lessons();
  for(const id of ALL){
    assert.doesNotMatch(L[id],/same learning approach/i,id);
    assert.doesNotMatch(L[id],/\n{3,}/,id+' has a double blank line');
    assert.match(L[id],/^# [^\n]+\n\n[^#\n]/,id+' does not start with the title followed by a paragraph');
  }
});
test('every [Topic](concept-id) link in the Part 4-6 lessons resolves to a valid concept with a /learn/ page',()=>{
  const L=lessons();
  assert.strictEqual(checkLinks(ALL,L),126);
  assert.match(L['batch-vs-stream-processing'],/\[Browser Architecture\]\(fsd-07-01\)/);
});
test('every Part 4-6 /learn/ page shows its lesson, lists its phase, and its Contents matches the lesson headings',()=>{
  const L=lessons();
  checkPages(P4,L,'Scaling &amp; reliability',9);
  checkPages(P5,L,'Distributed systems',10);
  checkPages(P6,L,'Architecture patterns',9);
});
