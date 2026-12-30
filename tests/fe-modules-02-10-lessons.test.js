// Frontend Modules 2-10 lessons: all 135 topics have the approved lesson, no lesson (or /learn/ page) contains the
// "same learning approach" intro line, every [Topic](concept-id) link resolves, every /learn/fsd-XX-YY/ page renders the lesson with its
// Contents entries, the 15 renamed frontend topics show their neutral titles in the app and on /learn/, and no rendered /learn/ frontend page
// names a brand. SYSDRAW_LESSONS has 215 lessons in all (every backend and frontend topic).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function lessons(){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/lessons.js'),ctx);return ctx.window.SYSDRAW_LESSONS}
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const text=h=>decode(h.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
const MODULES={
  '02':'Web Performance &amp; Optimization','03':'Frontend Architecture &amp; Scalability','04':'State Management &amp; Data Flow',
  '05':'API Design &amp; Data Fetching','06':'Frontend Security','07':'Browser &amp; UI Architecture','08':'Networking &amp; Infrastructure',
  '09':'Testing &amp; Reliability','10':'Real-World Frontend System Design'};
const idsOf=m=>Array.from({length:15},(_,i)=>'fsd-'+m+'-'+String(i+1).padStart(2,'0'));
const ALL=Object.keys(MODULES).flatMap(idsOf);
const NEUTRAL={'fsd-01-08':'Server Components','fsd-03-04':'Runtime Module Sharing','fsd-04-02':'Component Tree Context',
  'fsd-04-03':'Unidirectional Flux Store Architecture','fsd-04-04':'Lightweight Selector Stores',
  'fsd-09-07':'All-in-One JavaScript Test Runners','fsd-09-08':'Bundler-Native Fast Test Runners',
  'fsd-09-09':'Cross-Browser Automation Runners','fsd-09-10':'In-Browser Interactive Test Runners',
  'fsd-10-01':'Design a Web Messaging Client','fsd-10-02':'Design a Visual Media Feed','fsd-10-03':'Design a User-Generated Video Platform',
  'fsd-10-04':'Design a Subscription Streaming Catalog','fsd-10-05':'Design a Collaborative Document Editor',
  'fsd-10-06':'Design a Real-Time Microblogging Feed','fsd-10-07':'Design a Web Search Interface'};
const BRANDS=/\b(React|Redux|Zustand|Jest|Vitest|Playwright|Cypress|Redis|Netflix|Google|Amazon|AWS|Azure|Facebook|Meta|Twitter|WhatsApp|Instagram|YouTube|Chrome|Chromium|Firefox|WebKit|Safari|Vue|Angular|Svelte|Webpack|Vite|Babel|TypeScript|jsdom|Lighthouse|Module Federation|Context API|Kubernetes|Docker|Vercel|Cloudflare)\b/g;

test('all 135 frontend Module 2-10 topics have a lesson, and SYSDRAW_LESSONS has 215 lessons in all',()=>{
  const L=lessons();
  assert.strictEqual(ALL.length,135);
  for(const id of ALL){assert.strictEqual(typeof L[id],'string',id+' has no lesson');assert.ok(L[id].length>1000,id+' lesson too short');
    assert.match(L[id],/^# Frontend System Design — Module (\d+|\d+) [^\n]*, Topic \d+: /,id);}
  assert.strictEqual(Object.keys(L).length,215);
  const fe=require('../data/frontend-concepts.json').concepts.map(c=>c.id),be=require('../data/concepts.json').concepts.map(c=>c.id);
  for(const id of fe.concat(be))assert.ok(Object.prototype.hasOwnProperty.call(L,id),id+' has no lesson');
});
test('no Module 2-10 lesson contains the "same learning approach" intro line, and the lesson starts cleanly after the title',()=>{
  const L=lessons();
  for(const id of ALL){
    assert.doesNotMatch(L[id],/same learning approach/i,id);
    assert.doesNotMatch(L[id],/Let.s understand [^\n]*using the same learning approach/i,id);
    if(id==='fsd-05-09'||id==='fsd-07-03')assert.doesNotMatch(L[id],/\n{5,}/,id+' has too many blank lines');
    else assert.doesNotMatch(L[id],/\n{3,}/,id+' has a double blank line');
    assert.match(L[id],/^# [^\n]+\n\n[^#\n]/,id+' does not start with the title followed by a paragraph');
  }
});
test('every [Topic](concept-id) link in the Module 2-10 lessons resolves to a valid concept with a /learn/ page',()=>{
  const L=lessons();let n=0;
  for(const id of ALL)for(const m of L[id].matchAll(/\[([^\]\n]+)\]\(([^)]*)\)/g)){
    n++;assert.match(m[2],/^[a-z0-9-]+$/,id+': bad link target '+m[2]);
    assert.ok(fs.existsSync(path.join(ROOT,'learn',m[2],'index.html')),id+': link to missing topic '+m[2]);
  }
  assert.strictEqual(n,723);
  assert.match(L['fsd-10-15'],/\[Browser Architecture\]\(fsd-07-01\)/);
});
test('every Module 2-10 /learn/ page shows its lesson, lists its module, its Contents matches the lesson headings, and never shows the # title line',()=>{
  const L=lessons();
  for(const [m,label] of Object.entries(MODULES))for(const id of idsOf(m)){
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
    for(const lm of L[id].matchAll(/\[([^\]\n]+)\]\(([a-z0-9-]+)\)/g))assert.ok(lesson.includes('href="/learn/'+lm[2]+'/"'),id+': link not rendered '+lm[2]);
    assert.ok(!h.includes('Frontend System Design — Module'),'learn/'+id+' shows the lesson # title line');
    assert.match(h,new RegExp('<span class="lptitle">'+label.replace(/&/g,'&amp;').replace(/&amp;amp;/g,'&amp;')+'</span><span class="lpcount">\\d+/15</span>'),id+': phase overview');
    const plist=(h.match(/<ol class="lplist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    for(const p of idsOf(m))assert.ok(plist.includes('data-topic="'+p+'"'),id+': phase list missing '+p);
    const toc=(h.match(/<ol class="ltoclist">([\s\S]*?)<\/ol>/)||[])[1]||'';
    const entries=[...toc.matchAll(/data-toc="([^"]+)">([\s\S]*?)<\/a>/g)].map(x=>[x[1],text(x[2])]);
    assert.deepStrictEqual(entries.slice(0,heads.length).map(e=>e[1]),heads.map(x=>x.replace(/\*\*/g,'')),id+': Contents entries');
    for(const [tid] of entries)assert.ok(h.includes('id="'+tid+'"'),id+': Contents target missing '+tid);
    assert.ok(!h.includes('href="/learn/'+id+'/story/"'),id+': story link present while the Hinglish Story UI is hidden');
  }
});
test('the 16 renamed frontend topics show their neutral titles on /learn/ (title, h1, phase lists) and in the app',()=>{
  const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/concepts.js').replace(/Concepts\.load\(\);?\s*$/,'')+'\nthis.N=normConcept;',ctx);
  const fe=require('../data/frontend-concepts.json').concepts;
  for(const [id,title] of Object.entries(NEUTRAL)){
    const h=rd('learn/'+id+'/index.html');
    assert.ok(h.includes('<h1>'+title+'</h1>'),'learn/'+id+' h1 is not '+title);
    assert.ok(h.includes('<title>'+title+' · Frontend system design · SysDraw</title>'),'learn/'+id+' <title> is not '+title);
    const raw=fe.find(c=>c.id===id).title;
    assert.strictEqual(ctx.N({id,title:raw}).title,title,id+' app title');
    assert.strictEqual(ctx.N({id,title:raw}).rawTitle,raw,id+' keeps the original title for search');
    assert.ok(L_title_matches(id,title),id+' lesson heading names '+title);
  }
  // Phase overview lists on /learn/ use the neutral titles too.
  const lists=fs.readdirSync(path.join(ROOT,'learn')).filter(d=>d.startsWith('fsd-')).map(d=>rd('learn/'+d+'/index.html')).join('\n');
  for(const raw of fe.map(c=>c.title).filter(t=>Object.values(NEUTRAL).indexOf(t)<0&&/React|Redux|Zustand|Jest|Vitest|Playwright|Cypress|Module Federation|Context API|WhatsApp|Instagram|YouTube|Netflix|Google|Twitter/.test(t)))
    assert.ok(!lists.includes('<span>'+raw+'</span>'),'phase list shows original title '+raw);
});
function L_title_matches(id,title){const L=lessons();return L[id].split('\n')[0].endsWith(': '+title)}
test('no rendered /learn/ frontend page (topic pages, story pages, index) names a brand',()=>{
  const files=fs.readdirSync(path.join(ROOT,'learn')).filter(d=>d.startsWith('fsd-')).flatMap(d=>['learn/'+d+'/index.html','learn/'+d+'/story/index.html']).filter(f=>fs.existsSync(path.join(ROOT,f)));
  files.push('learn/index.html');
  const hits=[];
  for(const f of files){const h=rd(f);
    const attrs=[...h.matchAll(/(?:title|content|aria-label|alt)="([^"]*)"/g)].map(x=>x[1]).join(' ');
    const found=[...new Set((text(h)+' '+decode(attrs)).match(BRANDS)||[])];
    if(found.length)hits.push(f+': '+found.join(', '));
  }
  assert.deepStrictEqual(hits,[]);
  assert.ok(files.length>=280, 'scanned '+files.length); // 150 topic pages + 135 story pages + index
});
test('the app shows generic wording for frontend concept text that named a brand',()=>{
  const ctx={window:{}};vm.createContext(ctx);vm.runInContext(rd('js/concepts.js').replace(/Concepts\.load\(\);?\s*$/,'')+'\nthis.N=normConcept;',ctx);
  const fe=require('../data/frontend-concepts.json').concepts;
  const hits=[];
  for(const c of fe){const n=ctx.N(c);
    for(const s of [n.title,n.summary,n.whenToUse,n.angle,n.angleLabel].concat(n.pros,n.cons,n.other)){const f=String(s||'').match(BRANDS);if(f)hits.push(c.id+': '+f.join(', '))}
  }
  assert.deepStrictEqual(hits,[]);
  assert.match(ctx.N(fe.find(c=>c.id==='fsd-01-08')).summary,/^Server Components render on the server/);
});
