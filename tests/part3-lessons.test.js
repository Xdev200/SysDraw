// Part 3 Data Storage lessons: all 15 topics have the approved lesson, no lesson (or /learn/ page) contains the removed
// "Let's understand <Topic> using the same learning approach: ..." intro line, every [Topic](concept-id) link resolves,
// and every Part 3 /learn/<id>/ page renders the lesson with its Contents entries.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function lessons(){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/lessons.js'),ctx);return ctx.window.SYSDRAW_LESSONS}
const P1=['scalability','vertical-vs-horizontal-scaling','latency','throughput','availability','reliability','observability','distributed-tracing'];
const P2=['client-server-model','http-https','dns','load-balancer','reverse-proxy','cdn','api-gateway','rest-vs-graphql','websockets','long-polling-vs-sse','grpc','service-discovery','service-mesh','authentication-authorization'];
const P3=['sql-vs-nosql','acid-vs-base','database-indexing','replication','sharding','caching','blob-storage','denormalization','bloom-filter','write-ahead-log','lsm-tree-vs-b-tree','connection-pooling','geohashing','change-data-capture','search-indexing'];
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const text=h=>decode(h.replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();

test('all 15 Part 3 Data Storage topics have a lesson, as do the 8 Part 1 and 14 Part 2 topics (37 in all)',()=>{
  const L=lessons();
  for(const id of P3){assert.strictEqual(typeof L[id],'string',id+' has no lesson');assert.ok(L[id].length>1000,id+' lesson too short');
    assert.match(L[id],/^# Backend System Design — Part 3 Data Storage, Topic \d+: /);}
  // Later parts add their own lessons (checked in their own test files), so only require these keys to be present.
  for(const id of P1.concat(P2,P3))assert.ok(Object.prototype.hasOwnProperty.call(L,id),id+' missing from SYSDRAW_LESSONS');
  assert.ok(Object.keys(L).length>=37);
});
test('no Part 3 lesson contains the "same learning approach" intro line, and the lesson starts cleanly after the title',()=>{
  const L=lessons();
  for(const id of P3){
    assert.doesNotMatch(L[id],/same learning approach/i,id);
    assert.doesNotMatch(L[id],/Let.s understand [^\n]*using the same learning approach/i,id);
    assert.match(L[id],/^# [^\n]+\n\n[^#\n]/,id+' does not start with the title followed by a paragraph');
  }
});
test('every [Topic](concept-id) link in the Part 3 lessons resolves to a valid concept with a /learn/ page',()=>{
  const L=lessons();let n=0;
  for(const id of P3)for(const m of L[id].matchAll(/\[([^\]\n]+)\]\(([^)]*)\)/g)){
    n++;assert.match(m[2],/^[a-z0-9-]+$/,id+': bad link target '+m[2]);
    assert.ok(fs.existsSync(path.join(ROOT,'learn',m[2],'index.html')),id+': link to missing topic '+m[2]);
  }
  assert.strictEqual(n,43);
  assert.match(L['sql-vs-nosql'],/\[ACID vs BASE\]\(acid-vs-base\)/);
  assert.match(L['search-indexing'],/\[Stateless vs Stateful\]\(stateless-vs-stateful\)/);
});
test('every Part 3 /learn/ page shows its lesson, lists the Data Storage phase, and its Contents matches the lesson headings',()=>{
  const L=lessons();
  for(const id of P3){
    const h=rd('learn/'+id+'/index.html');
    assert.doesNotMatch(h,/same learning approach/i,'learn/'+id);
    const lesson=(h.match(/<div class=lesson>([\s\S]*?)<\/article>/)||[])[1];
    assert.ok(lesson,'learn/'+id+' has no lesson');
    // Every lesson heading and every paragraph line of the approved source appears in the rendered lesson.
    const body=text(lesson);
    const heads=L[id].split('\n').filter(l=>/^## /.test(l)).map(l=>l.slice(3).trim());
    assert.ok(heads.length>=10,id+' has few headings');
    for(const hd of heads)assert.ok(body.includes(hd.replace(/\*\*/g,'')),id+': heading missing on page: '+hd);
    for(const line of L[id].split('\n').map(l=>l.trim()).filter(l=>l&&!/^#/.test(l)&&!l.startsWith('|'))){
      const plain=line.replace(/^- /,'').replace(/^\d+\. /,'').replace(/\[([^\]\n]+)\]\([a-z0-9-]+\)/g,'$1').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
      assert.ok(body.includes(plain),id+': line missing on page: '+plain.slice(0,80));
    }
    assert.doesNotMatch(lesson,/\*\*|\]\([a-z0-9-]+\)/,id+': unrendered markdown');
    // Topic links render as links.
    for(const m of L[id].matchAll(/\[([^\]\n]+)\]\(([a-z0-9-]+)\)/g))assert.ok(lesson.includes('href="/learn/'+m[2]+'/"'),id+': link not rendered '+m[2]);
    // Left phase overview: Data Storage with its 15 topics.
    assert.match(h,/<span class="lptitle">Data storage<\/span><span class="lpcount">\d+\/15<\/span>/i,id+': phase overview');
    const plist=(h.match(/<ol class="lplist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    for(const p of P3)assert.ok(plist.includes('data-topic="'+p+'"'),id+': phase list missing '+p);
    // Right Contents: one entry per lesson h2 (plus the page's own sections such as Related topics), each pointing at an id on the page.
    const toc=(h.match(/<ol class="ltoclist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    const entries=[...toc.matchAll(/data-toc="([^"]+)">([\s\S]*?)<\/a>/g)].map(m=>[m[1],text(m[2])]);
    assert.deepStrictEqual(entries.slice(0,heads.length).map(e=>e[1]),heads.map(x=>x.replace(/\*\*/g,'')),id+': Contents entries');
    for(const [tid] of entries)assert.ok(h.includes('id="'+tid+'"'),id+': Contents target missing '+tid);
    assert.ok(!h.includes('href="/learn/'+id+'/story/"'),id+': story link present while the Hinglish Story UI is hidden');
  }
});
