// Lesson topic links: [Topic name](concept-id) in js/lessons.js renders as a link to /learn/<concept-id>/.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function load(){const ctx={window:{}};vm.createContext(ctx);vm.runInContext('const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]));\n'+rd('js/lessons.js')+'\n'+rd('js/lesson.js')+'\nthis.inline=lessonInline;this.html=lessonHTML;this.L=window.SYSDRAW_LESSONS;',ctx);return ctx}
test('a [topic](id) reference renders as a link, and the label stays escaped',()=>{
  const c=load();
  assert.strictEqual(c.inline('See [Latency](latency) next.'),'See <a class=lstopic href="/learn/latency/" data-topic="latency">Latency</a> next.');
  assert.strictEqual(c.inline('[<b>x</b>](latency)'),'<a class=lstopic href="/learn/latency/" data-topic="latency">&lt;b&gt;x&lt;/b&gt;</a>');
  assert.strictEqual(c.inline('[Bad](javascript:alert)'),'[Bad](javascript:alert)');
  assert.strictEqual(c.inline('**bold** and [A](caching)'),'<b>bold</b> and <a class=lstopic href="/learn/caching/" data-topic="caching">A</a>');
});
test('every lesson topic link points to an existing /learn/ page, and the Scalability line links to Vertical vs Horizontal Scaling',()=>{
  const c=load();let n=0;
  for(const [id,src] of Object.entries(c.L))for(const m of src.matchAll(/\[([^\]\n]+)\]\(([^)]*)\)/g)){
    n++;assert.match(m[2],/^[a-z0-9-]+$/,id+': bad link target '+m[2]);
    assert.ok(fs.existsSync(path.join(ROOT,'learn',m[2],'index.html')),id+': link to missing topic '+m[2]);
  }
  assert.ok(n>=1);
  assert.match(c.html('scalability'),/The next topic, <a class=lstopic href="\/learn\/vertical-vs-horizontal-scaling\/" data-topic="vertical-vs-horizontal-scaling">Vertical vs Horizontal Scaling<\/a>, compares these two in detail\./);
  assert.match(rd('learn/scalability/index.html'),/<a class=lstopic href="\/learn\/vertical-vs-horizontal-scaling\/"/);
});
