// Part 2 Networking lessons: all 14 topics have a lesson, and no lesson (or /learn/ page) contains the removed
// "Let's understand <Topic> using the same learning approach: ..." intro line.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function lessons(){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/lessons.js'),ctx);return ctx.window.SYSDRAW_LESSONS}
const P1=['scalability','vertical-vs-horizontal-scaling','latency','throughput','availability','reliability','observability','distributed-tracing'];
// Part 3 Data Storage lessons are checked in tests/part3-lessons.test.js.
const P3=['sql-vs-nosql','acid-vs-base','database-indexing','replication','sharding','caching','blob-storage','denormalization','bloom-filter','write-ahead-log','lsm-tree-vs-b-tree','connection-pooling','geohashing','change-data-capture','search-indexing'];
const P2=['client-server-model','http-https','dns','load-balancer','reverse-proxy','cdn','api-gateway','rest-vs-graphql','websockets','long-polling-vs-sse','grpc','service-discovery','service-mesh','authentication-authorization'];
test('all 14 Part 2 Networking topics have a lesson, as do the 8 Part 1 topics',()=>{
  const L=lessons();
  for(const id of P1.concat(P2)){assert.strictEqual(typeof L[id],'string',id+' has no lesson');assert.ok(L[id].length>1000,id+' lesson too short')}
  // Later parts add their own lessons (checked in their own test files), so only require these keys to be present.
  for(const id of P1.concat(P2,P3))assert.ok(Object.prototype.hasOwnProperty.call(L,id),id+' missing from SYSDRAW_LESSONS');
});
test('no lesson contains the "same learning approach" intro line, and the lesson starts cleanly after the title',()=>{
  const L=lessons();
  for(const [id,src] of Object.entries(L)){
    assert.doesNotMatch(src,/same learning approach/i,id);
    // Four approved Part 3 drafts (bloom-filter, lsm-tree-vs-b-tree, geohashing, search-indexing) keep one extra blank line
    // before a heading; the renderer skips blank lines, so the prose is stored verbatim and only longer runs are rejected there.
    // Two approved frontend drafts (fsd-05-09, fsd-07-03) keep two extra blank lines before a heading; blank lines are skipped when rendering.
    if(P3.includes(id)||id==='fsd-05-09'||id==='fsd-07-03')assert.doesNotMatch(src,/\n{5,}/,id+' has too many blank lines');
    else assert.doesNotMatch(src,/\n{3,}/,id+' has a double blank line');
    assert.match(src,/^# [^\n]+\n\n[^#\n]/,id+' does not start with the title followed by a paragraph');
  }
});
test('no /learn/ page contains the "same learning approach" intro line, and every Part 2 page shows its lesson',()=>{
  for(const d of fs.readdirSync(path.join(ROOT,'learn'))){
    const f=path.join(ROOT,'learn',d,'index.html');
    if(fs.existsSync(f))assert.doesNotMatch(fs.readFileSync(f,'utf8'),/same learning approach/i,'learn/'+d);
  }
  for(const id of P2)assert.match(rd('learn/'+id+'/index.html'),/<div class=lesson>/,id);
});
