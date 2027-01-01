// Landing page content, promise and Guru Dakshina support link.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const L=rd('js/landing.js'),CSS=rd('css/landing.css'),APP=rd('js/app.js');
const C7=/\b(twitter|tweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|facebook|amazon|aws|gumroad|github|taqnik|founder|paypal|stripe|patreon|ko-fi|buy me a coffee|upi)\b/i;
const EMOJI=/\p{Extended_Pictographic}|\uFE0F/u;

function render(override){
  const classes=new Set();
  const root={innerHTML:'',hidden:true,scrollTop:0,listeners:{},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
    addEventListener(k,f){this.listeners[k]=f},querySelector(){return null},querySelectorAll(){return []}};
  const store={'ui.view':'home','design.test':'keep'};
  const ctx={URL,URLSearchParams,location:{search:'',hash:'',pathname:'/'},
    document:{getElementById:id=>id==='landing'?root:null,body:{classList:{add(){},remove(){}}}},
    addEventListener(){},track(){},ui:()=>'',
    guideGroups:tr=>[{ids:Array.from({length:tr==='backend'?65:150},(_,i)=>tr+i)}],
    STORE:{get:k=>store[k],set:(k,v)=>{store[k]=v}}};
  ctx.window=ctx;vm.createContext(ctx);
  vm.runInContext(rd('js/config.js'),ctx);
  if(override!==undefined)vm.runInContext('CONFIG.GURU_DAKSHINA_URL='+JSON.stringify(override),ctx);
  vm.runInContext(L,ctx);
  const click=target=>root.listeners.click({target:{closest:sel=>target.matches.includes(sel)?target.el:null},preventDefault(){target.prevented=true}});
  return{html:root.innerHTML,root,ctx,store,click};
}
const text=h=>h.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();

test('landing explains practice and lessons and offers both paths',()=>{
  const {html}=render();
  assert.equal((html.match(/<h1>[^]*?<\/h1>/)||[''])[0].replace(/<[^>]*>/g,''),'Learn system design by building it.');
  assert.match(text(html),/Build architectures on a canvas, catch weak spots, and fix them/);
  assert.match(text(html),/215 lessons/);
  assert.equal(html.split('data-act="enter">')[1].split('</button>')[0].replace(/<[^>]*>/g,''),'Start practising');
  for(const tr of ['backend','frontend'])assert.match(html,new RegExp('data-act="learn" data-track="'+tr+'"'));
  assert.equal((html.match(/<section\b/g)||[]).length,1,'one landing section');
  for(const removed of ['lstats','ldemo','lhow','lguides','lchips','lChangelog','Read Hinglish Stories'])assert.ok(!html.includes(removed),removed+' is not on the landing page');
});
test('landing shows one Free, Works offline, No ads promise',()=>{
  const {html}=render();
  assert.equal((html.match(/class="lpromise"/g)||[]).length,1);
  assert.equal(text(html.split('<p class="lpromise">')[1].split('</p>')[0]),'Free Open source Works offline No ads');
});
test('Guru Dakshina uses the configured link and opens safely in a new tab',()=>{
  const initial=render().html;
  assert.doesNotMatch(text(initial),/Guru Dakshina|Preview:/);
  assert.ok(!initial.includes('id="lGuru"'));
  assert.ok(initial.includes('<footer class="lfoot"></footer>'));
  const url='https://support.test/offer?ref=a&b=1';
  const {html}=render(url);
  assert.ok(html.includes('href="https://support.test/offer?ref=a&amp;b=1"'));
  const a=html.match(/<a class="lguru"[^>]*>/)[0];
  assert.match(a,/target="_blank"/);
  assert.match(a,/rel="noopener noreferrer"/);
  assert.match(text(html),/If SysDraw helped you, offer a Guru Dakshina\./);
  assert.match(text(html),/Guru Dakshina/);
  assert.ok(!html.includes('lguru-note'),'configured link has no placeholder note');
  assert.ok(!html.includes('href="#"'));
});
test('Guru Dakshina placeholder does not navigate away; missing or unsafe links hide the button',()=>{
  const r=render('https://example.invalid/guru-dakshina');
  assert.match(r.html,/Preview: the support link is not set yet\./);
  const t={matches:['#lGuru'],el:{href:'https://example.invalid/guru-dakshina'},prevented:false};
  r.click(t);assert.equal(t.prevented,true);
  const real=render('https://support.test/offer');
  const t2={matches:['#lGuru'],el:{href:'https://support.test/offer'},prevented:false};
  real.click(t2);assert.equal(t2.prevented,false);
  for(const u of ['', '#','javascript:alert(1)','http://support.test/offer']){
    assert.ok(!render(u).html.includes('id="lGuru"'),'hidden for '+u);
  }
});
test('no ebook link anywhere in the landing or index.html',()=>{
  for(const s of [L,rd('index.html')])assert.ok(!/ebook/i.test(s.replace(/\/\/[^\n]*/g,'')),'ebook mentioned in markup');
  assert.ok(!/\.pdf/i.test(render().html));
});
test('landing keeps saved designs and progress local with no account and analytics off',()=>{
  const r=render();
  assert.deepStrictEqual({...r.store},{'ui.view':'home','design.test':'keep'});
  r.root.querySelector=()=>null;
  r.ctx.Landing.hide();r.ctx.Landing.enter();
  assert.equal(r.store['design.test'],'keep');
  assert.equal(r.store['ui.view'],'app');
  assert.ok(rd('js/game.js').includes('localStorage'));
  assert.match(rd('js/config.js'),/ANALYTICS:\{handler:null,endpoint:null\}/);
});
test('landing has no third-party or real-person names and no emoji',()=>{
  // The user explicitly requested this GitHub link; it is the only brand-name exception.
  const html=render().html;
  const repoLinks=html.match(/<a class="lrepo"[^]*?<\/a>/g)||[];
  assert.equal(repoLinks.length,1);
  const txt=text(html.replace(repoLinks[0],''));
  assert.ok(!C7.test(txt),'name found: '+(txt.match(C7)||[])[0]);
  assert.ok(!EMOJI.test(txt));
});
test('support link is a 44 px tap target, styled with tokens, and keyboard focus is visible',()=>{
  const rule=(CSS.match(/#landing \.lguru,#landing \.lguru:visited\{[^}]*\}/)||[''])[0];
  assert.match(rule,/min-height:44px/);
  assert.match(rule,/color:var\(--txt\)/);
  assert.match(CSS,/#landing a:focus-visible\{outline:3px solid var\(--(?:accent|highlight)\)/);
  assert.ok(!/#[0-9a-f]{3,8}\b/i.test(CSS));
});
test('modal makes the landing inert while open, so focus stays in the dialog',()=>{
  assert.ok(APP.includes("document.querySelectorAll('header,main,#landing')"));
});

test('landing links to the configured public source repository',()=>{
  const {html,ctx}=render();
  const links=html.match(/<a class="lrepo"[^]*?<\/a>/g)||[];
  assert.equal(links.length,1);
  const a=links[0];
  assert.equal(vm.runInContext('CONFIG.REPO_URL',ctx),'https://github.com/Xdev200/SysDraw');
  assert.match(a,/href="https:\/\/github\.com\/Xdev200\/SysDraw"/);
  assert.match(a,/target="_blank"/);
  assert.match(a,/rel="noopener noreferrer"/);
  assert.match(a,/aria-label="View source on GitHub \(opens in a new tab\)"/);
  assert.equal(text(a.replace('&nbsp;',' ')),'View source on GitHub');
  assert.match(a,/<svg[^>]*aria-hidden="true"/);
  assert.doesNotMatch(a,/<img\b/);
  const rule=(CSS.match(/#landing \.lrepo,#landing \.lrepo:visited\{[^}]*\}/)||[''])[0];
  assert.match(rule,/min-height:44px/);
  assert.match(rule,/color:var\(--(?:txt|text-on-header)\)/);
});
