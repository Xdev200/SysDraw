// Reader sidebars: left Phase overview and right Contents, in the in-app reader and on the static /learn/ pages.
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const path=require('path');
const ROOT=path.join(__dirname,'..');const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const ReaderNav=require('../js/reader-nav.js');

test('scrollspy: the current section is the last one above the line, and the last one at the bottom',()=>{
  const tops=[0,400,900,1500];
  assert.equal(ReaderNav.activeIndex(tops,10,false),0);
  assert.equal(ReaderNav.activeIndex(tops,450,false),1);
  assert.equal(ReaderNav.activeIndex(tops,1499,false),2);
  assert.equal(ReaderNav.activeIndex(tops,1500,false),3);
  assert.equal(ReaderNav.activeIndex(tops,10,true),3,'at the bottom the last section is current');
  assert.equal(ReaderNav.activeIndex([],10,false),-1);
  assert.equal(ReaderNav.activeIndex([-300,-20,600],0,false),1,'sections scrolled past stay candidates');
});

test('contents tree: h3 headings nest under the h2 before them; h3 before any h2 stays top level',()=>{
  const mk=(id,label,level)=>({el:{id},label,level});
  const t=ReaderNav.tree([mk('a','Intro',3),mk('b','Trade-offs',2),mk('c','Pros',3),mk('d','Cons',3),mk('e','Related',2)]);
  assert.deepEqual(t.map(x=>x.label),['Intro','Trade-offs','Related']);
  assert.deepEqual(t[1].children.map(x=>x.label),['Pros','Cons']);
  const html=ReaderNav.tocHTML(t,s=>s,'readerToc');
  assert.match(html,/<li><a href="#b" data-toc="b" data-act="readerToc">Trade-offs<\/a><ol><li><a href="#c"/);
  assert.ok(!ReaderNav.tocHTML(t,s=>s).includes('data-act'),'learn pages get no app action');
});

test('slug makes short, safe ids',()=>{
  assert.equal(ReaderNav.slug('1. What is scalability?'),'1-what-is-scalability');
  assert.equal(ReaderNav.slug('Pause: aap kya karoge?'),'pause-aap-kya-karoge');
  assert.equal(ReaderNav.slug('???'),'section');
});

test('app reader: Phase overview and Contents sidebars are wired through delegated actions and an external script',()=>{
  const r=rd('js/reader.js'),app=rd('js/app.js'),html=rd('index.html');
  assert.match(html,/<script defer src="js\/reader-nav\.js"><\/script><script defer src="js\/reader\.js"><\/script>/);
  assert.match(r,/class=rdphase id=rdPhase/);
  assert.match(r,/← Phase overview/);
  assert.match(r,/<progress class=rdphbar/);
  assert.match(r,/class=rdtoc id=rdToc/);
  assert.match(r,/data-act="readerPick"/,'sidebar topics use their own action');
  for(const a of ['readerPick','readerPhase','readerPanel','readerToc'])assert.match(app,new RegExp('\\b'+a+':'),a+' action');
  assert.match(r,/pick\(id\)\{[\s\S]*?this\.show\(id,this\.mode\)/,'sidebar topic keeps the current reading mode');
  assert.match(r,/Viewed\.has\(id\)/,'read marks come from the existing viewed store');
  assert.doesNotMatch(r,/STORE\.set\('viewed'/,'the sidebar never writes read marks itself');
  assert.doesNotMatch(r,/\son[a-z]+=/,'no inline handlers');
});

test('app reader CSS: three columns on desktop, drawers below 1100 px, token colours only',()=>{
  const css=rd('css/app.css');
  assert.match(css,/\.rdstage\{[^}]*grid-template-columns:280px minmax\(0,1fr\) 250px/);
  assert.match(css,/@media \(max-width:1099px\)\{[\s\S]*\.rdphase\{left:0;transform:translateX\(-105%\)/);
  const block=css.slice(css.indexOf('/* Reader sidebars'));
  assert.ok(!/#[0-9a-f]{3,8}\b/i.test(block.replace(/\/\*[\s\S]*?\*\//g,'')),'sidebar CSS uses tokens');
});

test('learn pages: every topic and story page has both sidebars, heading ids and the sidebar scripts in <head>',()=>{
  let n=0;
  for(const d of fs.readdirSync(path.join(ROOT,'learn'))){
    for(const f of ['learn/'+d+'/index.html','learn/'+d+'/story/index.html']){
      if(!fs.existsSync(path.join(ROOT,f)))continue;n++;
      const s=rd(f);
      assert.ok(s.includes('<aside class="lphase" aria-label="Phase overview"><a class="lpback" href="/learn/#'),'phase sidebar in '+f);
      assert.ok(s.includes('<nav class="ltoc" aria-label="Contents">'),'contents in '+f);
      assert.ok(s.indexOf('js/learn-nav.js')<s.indexOf('</head>'),'scripts in head of '+f);
      const ph=s.slice(s.indexOf('<aside class="lphase"'),s.indexOf('</aside>'));
      assert.equal((ph.match(/ aria-current="page"/g)||[]).length,1,'one current topic in '+f);
      const ids=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
      assert.equal(new Set(ids).size,ids.length,'unique ids in '+f);
      const toc=[...s.matchAll(/data-toc="([^"]+)"/g)].map(m=>m[1]);
      assert.ok(toc.length>0&&toc.every(id=>ids.includes(id)),'contents links resolve in '+f);
    }
  }
  assert.equal(n,415);
  const sc=rd('learn/scalability/index.html');
  assert.match(sc,/<span class="lptitle">Foundations<\/span><span class="lpcount">0\/8<\/span>/);
  assert.match(sc,/<h2 class=lsh id="sec-1-what-is-scalability">1\. What is scalability\?<\/h2>/);
  const sql=rd('learn/sql-vs-nosql/index.html');
  // The approved Part 3 lesson for SQL vs NoSQL uses ## sections only, so its Contents lists "9. Pros and cons" and "10. Trade-offs" as siblings.
  assert.match(sql,/data-toc="sec-9-pros-and-cons">9\. Pros and cons<\/a><\/li><li><a href="#sec-10-trade-offs" data-toc="sec-10-trade-offs">10\. Trade-offs<\/a>/,'lesson sections listed in Contents');
  assert.ok(!rd('learn/index.html').includes('lphase'),'the /learn/ index has no sidebars');
});

test('learn sidebar script reads the viewed marks and never writes storage',()=>{
  const s=rd('js/learn-nav.js');
  assert.match(s,/localStorage\.getItem\('sysdraw\.viewed'\)/);
  assert.doesNotMatch(s,/setItem|removeItem|localStorage\.clear/);
});
