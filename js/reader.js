// Full-screen reader: one topic at a time, with a Standard | Hinglish Story switch.
// Uses globals from guide.js/app.js at call time ($, esc, Concepts, STORE, groupOf, linksHTML, Viewed, backToGuide, closeModal, showConcept).
// A duplicate topic (concept.canonical set, see data/topic-overlap.json) shows its canonical topic's story.
const Stories={
 get(id){const d=window.SYSDRAW_STORIES;if(!d||!d.stories)return null;if(d.stories[id])return d.stories[id];const c=typeof Concepts!=='undefined'&&Concepts.get(id);return c&&c.canonical&&d.stories[c.canonical]||null},
 // has/count read the small eager index, so the landing count and the ☕ marks do not need the 800 KB story file
 has(id){const x=window.SYSDRAW_STORY_INDEX;if(!x)return!!this.get(id);const S=this._s||(this._s=new Set(x.ids));if(S.has(id))return true;const c=typeof Concepts!=='undefined'&&Concepts.get(id);return!!(c&&c.canonical&&S.has(c.canonical))},
 count(){const x=window.SYSDRAW_STORY_INDEX;if(x)return x.count;const d=window.SYSDRAW_STORIES;return d?Object.keys(d.stories||{}).length:0},
 // The story text and the code snippets load on the first reader open. A failed load resolves anyway (the Reader falls back to Standard) and the next open retries.
 loaded:false,_p:null,
 load(){if(window.SYSDRAW_STORIES&&window.SYSDRAW_SNIPPETS){this.loaded=true;return Promise.resolve()}if(this._p)return this._p;
  const ix=document.querySelector('script[src$="story-index.js"]'),base=ix?ix.getAttribute('src').replace(/story-index\.js$/,''):'data/';
  const add=f=>new Promise(res=>{const s=document.createElement('script');s.src=base+f;s.onload=s.onerror=()=>res();document.head.append(s)});
  this._p=Promise.all([add('stories.js'),add('snippets.js')]).then(()=>{this.loaded=true;if(!window.SYSDRAW_STORIES)this._p=null});return this._p}};
const Reader={open:false,id:null,mode:'standard',
  // Default: Story when one exists and the learner hasn't picked yet (see STORY-GUIDE.md, "Default tab decision").
  pref(){const p=STORE.get('readMode');return p==='story'||p==='standard'?p:null},
  modeFor(id){const p=this.pref();if(!Stories.get(id))return 'standard';return p||'story'},
  show(id,mode){const c=Concepts.get(id);if(!c)return false;
    if(!Stories.loaded&&!(window.SYSDRAW_STORIES&&window.SYSDRAW_SNIPPETS)){if(!this.open&&!this._po)this._po=document.activeElement;document.body.classList.add('rdload');Stories.load().then(()=>{document.body.classList.remove('rdload');this.show(id,mode)});return true}
    this.id=id;this.mode=mode||this.modeFor(id);if(!storiesUI())this.mode='standard';if(!this.open){const x=this._po||document.activeElement;this._po=null;this.opener=x&&x!==document.body?x:null}this.open=true;if(typeof setInert=='function')setInert(true);Viewed.add(id);
    let r=$('#reader');if(!r){r=document.createElement('div');r.id='reader';r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.tabIndex=-1;document.body.append(r)}
    r.innerHTML=this.html(c);r.classList.add('on');r.setAttribute('aria-label',c.title);document.body.classList.add('reading');
    if(this.mode==='story'&&Stories.get(id)&&typeof touchStreak=='function')touchStreak('story');// W4-5: only a story read in Story mode counts (a Standard open does not; switching to Story re-runs show and counts then)
    const b=$('#readerBody');b.scrollTop=0;b.onscroll=()=>{this.progress();this.spy()};this.progress();this.buildToc();r.focus({preventScroll:true});return true},
  close(){const r=$('#reader'),was=this.open;this.fromScenario=false;if(r)r.classList.remove('on');this.open=false;document.body.classList.remove('reading');if(was&&typeof setInert=='function'){if(!$('#modal').classList.contains('on'))setInert(false);const o=this.opener;this.opener=null;if(typeof restoreFocus=='function')restoreFocus(o)}},
  setMode(m){if(m!=='story'&&m!=='standard')return;STORE.set('readMode',m);this.show(this.id,m)},
  go(id){if(Concepts.get(id)){if(typeof inspectC!=='undefined'){inspectC=id;if(typeof renderSide==='function'&&tab==='inspect')renderSide()}this.show(id)}},
  back(){const id=this.id,from=this.fromScenario;this.close();if(!from)backToGuide(id)},
  progress(){const b=$('#readerBody'),bar=$('#rdBar');if(!b||!bar)return;const max=b.scrollHeight-b.clientHeight,p=max>0?Math.min(1,b.scrollTop/max):1;bar.style.width=Math.round(p*100)+'%';bar.parentNode.setAttribute('aria-valuenow',Math.round(p*100))},
  answer(i){const s=Stories.get(this.id);if(!s)return;const box=$('#rdCheck');if(!box||box.dataset.done)return;box.dataset.done='1';
    box.querySelectorAll('.rdopt').forEach((b,j)=>{b.disabled=true;b.classList.toggle('right',j===s.check.answer);b.classList.toggle('wrong',j===i&&i!==s.check.answer)});
    const wn=s.check.whyNot||[],L=k=>String.fromCharCode(65+k);
    const w=$('#rdWhy');w.hidden=false;w.innerHTML=`<b>${i===s.check.answer?ui('checkcircle')+'Sahi jawab!':ui('xcircle')+'Nahi, sahi jawab '+L(s.check.answer)+' hai.'}</b> ${esc(s.check.why)}${wn.some(Boolean)?`<span class=rdwhynot>${wn.map((t,k)=>t?`<span><b>${L(k)} kyun nahi:</b> ${esc(t)}</span>`:'').join('')}</span>`:''}`},
  reveal(){const f=$('#rdFix'),b=$('#rdReveal');if(!f||!f.hidden)return;f.hidden=false;this.buildToc();if(b){b.disabled=true;b.textContent='Fix neeche hai ↓'}f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},
  key(e){if(e.key==='Escape'){e.preventDefault();const st=$('#rdStage');if(st&&st.dataset.panel){this.panel('');return}this.close();return}
    if(e.target&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const g=groupOf(this.id);if(!g)return;const i=g.ids.indexOf(this.id),j=i+(e.key==='ArrowRight'?1:-1);if(j>=0&&j<g.ids.length){e.preventDefault();this.go(g.ids[j])}}},
// ← Phase overview: close the reader and show this topic's part/module in the study guide.
  // Sidebar topic click: open that topic in the mode the learner is reading in.
  pick(id){if(Concepts.get(id)){if(typeof inspectC!=='undefined'){inspectC=id;if(typeof renderSide==='function'&&tab==='inspect')renderSide()}this.show(id,this.mode)}},
  phase(){const id=this.id;this.close();backToGuide(id)},
  // Left sidebar: the current part/module, its read count and progress bar, and its topics in order.
  // A topic counts as read once it has been opened (the study guide's "read" marks, STORE 'viewed').
  phaseHTML(c){const g=groupOf(c.id);
    const back='<a class=rdphback href="#" data-act="readerPhase">← Phase overview</a>';
    if(!g)return '<aside class=rdphase id=rdPhase aria-label="Phase overview">'+back+'</aside>';
    const done=g.ids.filter(id=>Viewed.has(id)).length,n=g.ids.length;
    const items=g.ids.map(id=>{const t=Concepts.get(id),on=id===c.id,seen=Viewed.has(id);
      return '<li><a class="rdph-item'+(on?' on':'')+(seen?' done':'')+'" data-act="readerPick" data-id="'+esc(id)+'"'+' href="#"'+(on?' aria-current="page"':'')+'><i class=rdph-dot aria-hidden="true"></i><span>'+esc(t.title)+'</span><span class=sr>'+(seen?', read':', not read yet')+'</span></a></li>'}).join('');
    return '<aside class=rdphase id=rdPhase aria-label="Phase overview">'+back+
      '<div class=rdphhead><span class=rdphtitle><span class=sr>'+esc(g.badge)+' · </span>'+esc(g.title)+'</span><span class=rdphcount>'+done+'/'+n+'</span></div>'+
      '<progress class=rdphbar max="'+n+'" value="'+done+'" aria-label="'+done+' of '+n+' topics read"></progress>'+
      '<ol class=rdphlist>'+items+'</ol></aside>'},
  tocShell(){return '<nav class=rdtoc id=rdToc aria-label="Contents"><p class=rdtoclab id=rdTocLab>Contents</p><div class=rdtocrail><ol class=rdtoclist id=rdTocList aria-labelledby=rdTocLab></ol></div></nav>'},
  // Right sidebar: rebuilt from the headings of the current article (topic switch, Standard/Story switch, story reveal).
  toc:[],
  buildToc(){const art=document.querySelector('#readerBody .rdcol'),list=$('#rdTocList'),nav=$('#rdToc');if(!art||!list)return;
    const secs=ReaderNav.assignIds(ReaderNav.sections(art),document);
    this.toc=secs.map(x=>({id:x.el.id,el:x.el}));
    list.innerHTML=ReaderNav.tocHTML(ReaderNav.tree(secs),esc,'readerToc');
    nav.classList.toggle('empty',!secs.length);this.spy();
    const act=$('#rdPhase .rdph-item.on');if(act&&act.scrollIntoView)act.scrollIntoView({block:'nearest'})},
  spy(){const b=$('#readerBody'),list=$('#rdTocList');if(!b||!list||!this.toc.length)return;
    const base=b.getBoundingClientRect().top,tops=this.toc.map(t=>t.el.getBoundingClientRect().top-base);
    const atBottom=b.scrollTop+b.clientHeight>=b.scrollHeight-4&&b.scrollHeight>b.clientHeight;
    const i=ReaderNav.activeIndex(tops,Math.min(96,b.clientHeight*0.25),atBottom),id=this.toc[i]&&this.toc[i].id;
    list.querySelectorAll('a[data-toc]').forEach(a=>{const on=a.dataset.toc===id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})},
  // Contents click: scroll the reading column so the section sits near the top.
  jump(id){const b=$('#readerBody'),el=document.getElementById(id);if(!b||!el||!b.contains(el))return;
    const top=b.scrollTop+el.getBoundingClientRect().top-b.getBoundingClientRect().top-16;
    b.scrollTo({top:Math.max(0,top),behavior:ReaderNav.reduceMotion()?'auto':'smooth'});
    const list=$('#rdTocList');if(list)list.querySelectorAll('a[data-toc]').forEach(a=>{const on=a.dataset.toc===id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    this.panel('')},
  // Narrow screens: the sidebars are drawers opened from the dock under the top bar.
  panel(which){const st=$('#rdStage');if(!st)return;const open=which&&st.dataset.panel!==which?which:'';
    if(open)st.dataset.panel=open;else delete st.dataset.panel;
    document.querySelectorAll('.rddockbtn').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.panel===open)));
    if(open){const f=$('#'+(open==='phase'?'rdPhase':'rdToc')+' button, #'+(open==='phase'?'rdPhase':'rdToc')+' a');if(f)f.focus({preventScroll:true})}
    else if(which===''){const d=document.querySelector('.rddockbtn[aria-expanded=false]');}},
  html(c){const g=groupOf(c.id),i=g?g.ids.indexOf(c.id):-1,prev=i>0?Concepts.get(g.ids[i-1]):null,next=g&&i<g.ids.length-1?Concepts.get(g.ids[i+1]):null,s=Stories.get(c.id),m=this.mode;
    const tabBtn=(k,label)=>`<button role=tab data-mode="${k}" aria-selected="${m===k}" class="ghost${m===k?' on':''}" data-act="readerMode">${label}</button>`;
    const pager=`<nav class=rdpager aria-label="Topic navigation">${prev?`<button class=rdprev data-act="readerGo" data-id="${esc(prev.id)}"><small>← Previous</small><b>${esc(prev.title)}</b></button>`:'<span></span>'}${next?`<button class=rdnext data-act="readerGo" data-id="${esc(next.id)}"><small>Next →</small><b>${esc(next.title)}</b></button>`:''}</nav>`;
    return`<div class=rdtop><button class="gback rdback" data-act="readerBack">${this.fromScenario?'← Back to scenario':'← Back to guide'}</button>
      <div class=rdcrumb>${g?`<span class="chip chip-caps chip-ok chip-lead">${esc(g.badge)}</span><span class=rdmod>${esc(g.title)}</span><span class=rdpos>${i+1} / ${g.ids.length}</span>`:''}</div>
      ${storiesUI()?`<div class=rdtabs id=rdTabs role=tablist aria-label="How do you want to learn?">${tabBtn('standard',ui('doc')+'Standard')}${tabBtn('story',ui('cup')+'Hinglish Story'+(s?'':' <em class="chip chip-sunk">soon</em>'))}</div>`:''}
      <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme"><svg class="ui th-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-moon"/></svg><svg class="ui th-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-sun"/></svg></button>
      <button class="x rdx" data-act="readerClose" aria-label="Close reader (Esc)">${ui('close')}</button></div>
     <div class=rdprog role=progressbar aria-label="Reading progress" aria-valuemin=0 aria-valuemax=100><i id=rdBar></i></div>
     <div class=rddock><button type="button" class=rddockbtn data-act="readerPanel" data-panel="phase" aria-controls=rdPhase aria-expanded=false>← Phase overview</button><button type="button" class=rddockbtn data-act="readerPanel" data-panel="toc" aria-controls=rdToc aria-expanded=false>Contents</button></div>
     <div class=rdstage id=rdStage>${this.phaseHTML(c)}<div id=readerBody><article class="rdcol ${m}"${m==='story'?' lang=hi-Latn':''}>${m==='story'?this.storyHTML(c,s):this.standardHTML(c)}${pager}</article></div>${this.tocShell()}<button type=button class=rdscrim data-act="readerPanel" data-panel="" aria-label="Close sidebar" tabindex=-1></button></div>`},
  standardHTML(c){const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join(''),rel=c.related.filter(r=>Concepts.get(r)&&r!==c.id),s=Stories.get(c.id);
    const canon=c.canonical&&Concepts.get(c.canonical),dups=Object.values(Concepts.byId).filter(x=>x.canonical===c.id);
    const angle=canon?`<div class=rdangle><b>${esc(c.angleLabel||'Frontend angle')}</b><p>${esc(c.angle)}</p><button class=rel data-act="readerGo" data-id="${esc(canon.id)}">Full card: ${esc(canon.title)} →</button></div>`:'';
    const also=dups.length?`<p class=rdalso>Also: ${dups.map(d=>`<button class=rel data-act="readerGo" data-id="${esc(d.id)}">${esc(d.title)} (${esc(d.angleLabel.toLowerCase())})</button>`).join(' ')}</p>`:'';
    return`<div class=chead><div class=ckicker>${ui('book')}Standard definition</div><h1 class=rdh>${esc(c.title)}</h1></div>${hasLesson(c.id)?lessonHTML(c.id):`<p class=clead>${esc(c.summary)}</p>`}${angle}
     ${hasLesson(c.id)?'':`${c.whenToUse?`<h3>When to use</h3><p>${esc(c.whenToUse)}</p>`:''}${c.pros.length?`<h3>Pros</h3><ul class="pc pro">${li(c.pros)}</ul>`:''}${c.cons.length?`<h3>Cons</h3><ul class="pc con">${li(c.cons)}</ul>`:''}${c.other.length?`<h3>Trade-offs</h3><ul class=pc>${li(c.other)}</ul>`:''}`}
     ${rel.length?`<h3>Related</h3><div class=chips>${rel.map(r=>`<button class=rel data-act="readerGo" data-id="${esc(r)}">${esc(Concepts.get(r).title)}${storiesUI()&&Stories.has(r)?' '+ui('cup',null,'Hinglish story available'):''}</button>`).join('')}</div>`:''}${also}${this.snippetHTML(c.id)}${linksHTML(c.links)}
     ${s&&storiesUI()?`<div class=rdnudge lang=hi-Latn>${ui('cup')}Is topic ki ek ${s.readMinutes}-minute Hinglish kahani bhi hai. <button data-act="readerMode" data-mode="story">Kahani padho →</button></div>`:''}`},
  snippetHTML(id){const d=window.SYSDRAW_SNIPPETS,sn=d&&d.snippets&&d.snippets[id];if(!sn)return'';
    return`<div class=rdsnip lang=hi-Latn><h3>Code mein dekho: ${esc(sn.title)}</h3><pre><code>${esc(sn.code)}</code></pre>${sn.note?`<p>${esc(sn.note)}</p>`:''}</div>`},
  storyHTML(c,s){const md=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    if(!s){const d=window.SYSDRAW_STORIES,mini=d&&d.mini&&d.mini[c.id];
      if(mini)return`<div class=rdmini><span class=gkick>${ui('cup')}Chhoti si kahani</span><h1 class=rdh>${esc(c.title)}</h1>${mini.map((l,k)=>`<p class=rdml${k}>${md(l)}</p>`).join('')}<p class=rdminisoon>Full story coming soon. Tab tak <button class=rel data-act="readerMode" data-mode="standard">${ui('doc')}Standard padho</button></p></div>`;
      return`<div class=rdsoon><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 86V40a40 40 0 0 1 80 0v46z" fill="var(--surface-sunk)" stroke="var(--line)" stroke-width="3"/><rect x="42" y="44" width="36" height="30" rx="4" fill="var(--surface-card)" stroke="var(--line)" stroke-width="3"/><path d="M78 50h6a7 7 0 0 1 0 14h-6" fill="none" stroke="var(--line)" stroke-width="3"/><path d="M52 36c0-6 6-6 6-12M64 36c0-6 6-6 6-12" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/></svg>
      <h2>Story coming soon ${ui('cup')}</h2><p>Is topic ki Hinglish kahani abhi likhi ja rahi hai. Tab tak Standard definition padho, wahan sab kuch hai.</p><button class=pri data-act="readerMode" data-mode="standard">${ui('doc')}Standard padho</button></div>`}
    // Format v3 (STORY-GUIDE.md §2): Problem, Symptom, Measure, then the Pause. Everything that explains or solves the
    // problem (Cause, Analogy / Idea, Fix, Trade-off, scoreboard, diagram, Kya seekha, takeaway, quick check) sits behind "Fix dikhao".
    const v3=s.format===3,b=s.beats||{},beat=(k,l)=>`<section class="rdbeat b-${k}"><span class="chip chip-caps chip-ink">${l}</span><p>${md(b[k])}</p></section>`;
    // Kya seekha, the takeaway and the quick check name the concept too, so they also wait behind the Pause.
    const tail=`<h3>Kya seekha?</h3><div class=rdmap role=table aria-label="Story to concept mapping"><div class=rdmr role=row><span role=columnheader>Kahani mein</span><span role=columnheader>Tech term</span><span role=columnheader>Matlab</span></div>${s.kyaSeekha.map(([a,b,d])=>`<div class=rdmr role=row><span role=cell>${esc(a)}</span><b role=cell>${esc(b)}</b><span role=cell>${esc(d)}</span></div>`).join('')}</div>
     <p class=rdlimit><b>Analogy kahan tootti hai:</b> ${esc(s.limits)}</p>
     <div class=rdtake><b>Takeaway</b><p>${esc(s.takeaway)}</p></div>
     <h3>Quick check</h3><div class=rdcheck id=rdCheck><p class=rdq>${esc(s.check.q)}</p>${s.check.options.map((o,i)=>`<button class=rdopt data-act="readerAnswer" data-i="${i}">${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('')}<p class=rdwhy id=rdWhy hidden></p></div>
     ${this.snippetHTML(s.id)}
     ${Concepts.get(s.teaser.next)?`<div class=rdteaser><span class="chip chip-caps chip-ok chip-float">Agla episode</span><p>${esc(s.teaser.text)}</p><button data-act="readerGo" data-id="${esc(s.teaser.next)}">Agli kahani: ${esc(Concepts.get(s.teaser.next).title)} →</button></div>`:''}`;
    const body=v3?`<div class=rdstory>${beat('symptom','Symptom')}${beat('measure','Measure')}</div>
     <div class=rdpause id=rdPause><span class="chip chip-caps chip-acc chip-float">Pause: aap kya karoge?</span><p>${md(s.pause)}</p><button class=pri id=rdReveal data-act="readerReveal">Fix dikhao</button></div>
     <div id=rdFix hidden><div class=rdstory>${beat('cause','Cause')}${beat('analogy','Analogy / Idea')}${beat('fix','Fix')}${beat('tradeoff','Trade-off')}</div>
     <h3>Scoreboard</h3><table class=rdscore><thead><tr><th>Metric</th><th>Pehle</th><th>Baad mein</th></tr></thead><tbody>${s.scoreboard.map(([m,a,z])=>`<tr><td>${esc(m)}</td><td class=bef>${esc(a)}</td><td class=aft>${esc(z)}</td></tr>`).join('')}</tbody></table>
     ${s.diagram&&typeof storyDiagramSVG==='function'?`<figure class=rddiag>${storyDiagramSVG(s.diagram,{uid:'rd',label:'Before and after: '+c.title})}<figcaption>Pehle → baad mein</figcaption></figure>`:''}
     ${tail}</div>`
     :`<div class=rdstory>${s.paras.map(p=>`<p>${md(p)}</p>`).join('')}</div>${tail}`;
    return`<div class=rdmeta><span class=gkick>${ui('cup')}Hinglish Story</span><span>${ui('clock')}${s.readMinutes} min read</span><span>${s.words} words</span></div>
     <h1 class=rdh>${esc(s.title)}</h1><p class=rdsub>${esc(c.title)}${s.id!==c.id&&Concepts.get(s.id)?` · kahani <b>${esc(Concepts.get(s.id).title)}</b> wali hai, idea same hai`:''}</p>
     ${v3?`<p class=rdframe><b>Problem:</b> ${md(s.frame.problem)}</p>`:''}
     <div class=rdhook><span class="chip chip-caps chip-acc chip-float">Kahani shuru</span><p>${md(s.hook)}</p></div>
     ${body}`}};
function openReader(id,mode){return Reader.show(id,mode)}
// A topic opened from the guide or a Learn-first card: keep the reading panel in sync, then go full screen.
function openTopic(id){if(typeof closeModal==='function')closeModal();showConcept(id);openReader(id)}
