// Frontend Module 1 Rendering Architecture lessons: all 15 topics have the approved lesson, no lesson (or /learn/ page) contains the
// "same learning approach" intro line, every [Topic](concept-id) link resolves, every /learn/fsd-01-xx/ page renders the lesson with its
// Contents entries, and fsd-01-08 shows the display title "Server Components" (the /learn/ generator's rename, mirrored in js/concepts.js).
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
const M1=Array.from({length:15},(_,i)=>'fsd-01-'+String(i+1).padStart(2,'0'));
test('all 15 frontend Module 1 topics have a lesson',()=>{
  const L=lessons();
  for(const id of M1){assert.strictEqual(typeof L[id],'string',id+' has no lesson');assert.ok(L[id].length>1000,id+' lesson too short');
    assert.match(L[id],/^# Frontend System Design — Module 1 Rendering Architecture, Topic \d+: /,id);}
  assert.match(L['fsd-01-08'],/^# Frontend System Design — Module 1 Rendering Architecture, Topic 8: Server Components\n/);
});
test('no Module 1 lesson contains the "same learning approach" intro line, and the lesson starts cleanly after the title',()=>{
  const L=lessons();
  for(const id of M1){
    assert.doesNotMatch(L[id],/same learning approach/i,id);
    assert.doesNotMatch(L[id],/\n{3,}/,id+' has a double blank line');
    assert.match(L[id],/^# [^\n]+\n\n[^#\n]/,id+' does not start with the title followed by a paragraph');
  }
});
test('every [Topic](concept-id) link in the Module 1 lessons resolves to a valid concept with a /learn/ page',()=>{
  const L=lessons();
  assert.strictEqual(checkLinks(M1,L),92);
});
test('every Module 1 /learn/ page shows its lesson, lists the Rendering Architecture module, and its Contents matches the lesson headings',()=>{
  checkPages(M1,lessons(),'Rendering Architecture',15);
});
test('fsd-01-12 Virtual DOM duplicate keeps its Rendering angle box under the lesson, and fsd-01-08 is titled Server Components',()=>{
  const v=rd('learn/fsd-01-12/index.html');
  assert.match(v,/<div class=lesson>/);
  assert.match(v,/<\/div>\s*<aside class="angle"><p class="angle-h">Rendering angle<\/p>/,'angle box follows the lesson');
  assert.ok(v.includes('href="/learn/fsd-07-10/"'),'angle box links the canonical topic');
  const s=rd('learn/fsd-01-08/index.html');
  assert.match(s,/<h1>Server Components<\/h1>/);
  assert.doesNotMatch(s,/React Server Components/);
  const plist=(rd('learn/fsd-01-01/index.html').match(/<ol class="lplist">([\s\S]*?)<\/ol>/)||[])[1]||'';
  assert.ok(plist.includes("<span>Server Components</span>"),"phase list shows Server Components");
  // The app applies the same rename when it loads concepts.
  const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/concepts.js').replace(/Concepts\.load\(\);?\s*$/,'')+'\nthis.N=normConcept;',ctx);
  assert.strictEqual(ctx.N({id:'fsd-01-08',title:'React Server Components'}).title,'Server Components');
  assert.strictEqual(ctx.N({id:'fsd-01-01',title:'CSR vs SSR'}).title,'CSR vs SSR');
});
