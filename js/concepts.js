// ---- Concept library loader ----
// Source of truth: data/concepts.json  {source, generated, count, concepts:[{id,title,category,aliases[],summary,
//   whenToUse, tradeoffs[] ('Pro: …' / 'Con: …'), related[ids], references[], dictionaryPath}]}
// file:// blocks fetch(), so scripts/build-concepts.js also emits data/concepts.js (window.SYSDRAW_CONCEPTS = …),
// which index.html loads before this file. Over http(s) without that file, we fall back to fetching the JSON.

// Component type → concept id. See the build script report for how each mapping was matched.
const COMPONENT_CONCEPTS={
  client:'client-server-model',   // alias "client server"
  mobile:'client-server-model',   // indirect: no mobile-specific concept
  dns:'dns', cdn:'cdn', lb:'load-balancer', gw:'api-gateway',
  server:'stateless-vs-stateful', // indirect: no "web/app server" concept; statelessness is the key lesson
  micro:'monolith-vs-microservices', cache:'caching', sql:'sql-vs-nosql', nosql:'sql-vs-nosql',
  replica:'replication', queue:'message-queue', s3:'blob-storage',
  worker:'message-queue',         // indirect: aliases "job queue"/"task queue" cover queue consumers
  rl:'rate-limiting', mon:'observability',
  search:'search-indexing', auth:'authentication-authorization'
};
const FRONTEND_COMPONENT_CONCEPTS={
  'browser-client':'fsd-07-01','service-worker':'fsd-07-14','state-store':'fsd-04-01',
  'client-cache':'fsd-08-10','web-worker':'fsd-02-14','design-system':'fsd-03-05',
  'image-cdn':'fsd-02-08','edge-functions':'fsd-08-06',
  'reverse-proxy':'fsd-08-07','load-balancer':'fsd-08-08','api-gateway':'api-gateway',
  bff:'fsd-05-03','rest-api':'fsd-05-01','graphql-layer':'fsd-05-01',
  'websocket-server':'fsd-05-13','sse-endpoint':'fsd-05-14','presence-service':'fsd-04-13',
  'origin-cache':'fsd-08-09','auth-service':'fsd-06-07','identity-provider':'fsd-06-10',
  'feature-flags':'fsd-03-14',analytics:'fsd-02-15','error-tracking':'fsd-09-13',
  'object-storage':'blob-storage'
};
Object.assign(COMPONENT_CONCEPTS,FRONTEND_COMPONENT_CONCEPTS);
function safeLinks(arr){return(Array.isArray(arr)?arr:[]).map(x=>typeof x=='string'?{label:x,url:x}:x&&{label:x.label||x.title||x.url,url:x.url})
  .filter(x=>x&&typeof x.url=='string'&&/^https?:\/\//i.test(x.url))}
// Display titles: the same whole-title renames the /learn/ generator applies (TITLES in scripts/build-pages.js), so the app
// never shows a product name in a topic title. The source JSON keeps its original title; search still matches it (see guide.js).
const DISPLAY_TITLES={'React Server Components':'Server Components',
  'Module Federation':'Runtime Module Sharing','Context API':'Component Tree Context',
  'Redux Architecture':'Unidirectional Flux Store Architecture','Zustand':'Lightweight Selector Stores',
  'Jest':'All-in-One JavaScript Test Runners','Vitest':'Bundler-Native Fast Test Runners',
  'Playwright':'Cross-Browser Automation Runners','Cypress':'In-Browser Interactive Test Runners',
  'Design WhatsApp Web':'Design a Web Messaging Client','Design Instagram Feed':'Design a Visual Media Feed',
  'Design YouTube':'Design a User-Generated Video Platform','Design Netflix':'Design a Subscription Streaming Catalog',
  'Design Google Docs':'Design a Collaborative Document Editor','Design Twitter/X':'Design a Real-Time Microblogging Feed',
  'Design Google Search':'Design a Web Search Interface'};
function displayTitle(t){return Object.prototype.hasOwnProperty.call(DISPLAY_TITLES,t)?DISPLAY_TITLES[t]:t}
// Display text: generic wording for frontend concept text that names a product, library, tool or company. Mirrors the phrase
// replacements the /learn/ generator applies (PHRASES in scripts/build-pages.js). The source JSON keeps its original text.
const DISPLAY_PHRASES=[
  [/\bReact Server Components\b/g,'Server Components'],
  [/\bshared by React, Vue and plain pages\b/g,'shared by different frameworks and plain pages'],
  [/\(commonly via webpack or similar\)/g,'(through a bundler that supports it)'],
  [/\bModule Federation\b/g,'Runtime Module Sharing'],
  [/\bContext API\b/g,'Component Tree Context'],
  [/\bRedux uses\b/g,'The single-store model uses'],
  [/\bChoose Redux\b/g,'Choose a single-store library'],
  [/\bRedux's ceremony\b/g,"a single-store library's ceremony"],
  [/\bthan Redux\b/g,'than a single-store library'],
  [/\bwith Redux and Context\b/g,'with a single-store library and Context'],
  [/\bRedux\b/g,'a single-store library'],
  [/\bZustand is a smaller store model\b/g,'A lightweight store is a smaller store model'],
  [/\blike Zustand\b/g,'with selectors'],
  [/\bZustand\b/g,'a lightweight store'],
  [/\bJest is a widely used\b/g,'A batteries-included test runner is a widely used'],
  [/\bJest suits\b/g,'A batteries-included test runner suits'],
  [/\bstill common in React codebases\b/g,'still common in component-framework codebases'],
  [/\bVitest is a Vite-native test runner with a Jest-compatible API\b/g,'A build-tool-native test runner shares its configuration with the build tool and offers a familiar test API'],
  [/\bbuilds with Vite\b/g,'builds with a modern build tool'],
  [/\bVitest suits projects built with Vite or\b/g,'A build-tool-native test runner suits projects built with a modern build tool or'],
  [/\ba fast, Jest-compatible runner\b/g,'a fast runner with a familiar API'],
  [/\bJest-like API\b/g,'Familiar API'],
  [/\bthan Jest\b/g,'than older test runners'],
  [/\bSome Jest plugins\b/g,'Some plugins for older runners'],
  [/\bJest\b/g,'a batteries-included test runner'],
  [/\bVitest\b/g,'a build-tool-native test runner'],
  [/\bVite\b/g,'a modern build tool'],
  [/\bPlaywright is a cross-browser end-to-end and component-testing tool\b/g,'This cross-browser tool handles end-to-end and component testing'],
  [/\bPlaywright suits\b/g,'A cross-browser end-to-end tool suits'],
  [/\bversus Playwright\b/g,'versus a cross-browser end-to-end tool'],
  [/\bPlaywright\b/g,'a cross-browser end-to-end tool'],
  [/\(Chromium, Firefox, WebKit\)/g,'(the main browser engines)'],
  [/\bCypress is\b/g,'An in-browser end-to-end runner is'],
  [/\bCypress suits\b/g,'An in-browser end-to-end runner suits'],
  [/\bCypress\b/g,'an in-browser end-to-end runner'],
  [/\ba jsdom\b/g,'a simulated DOM'],
  [/\bjsdom\b/g,'a simulated DOM'],
  [/\bESM\/TypeScript\b/g,'ESM or typed JavaScript'],
  [/\bTypeScript\b/g,'typed JavaScript'],
  [/\bLighthouse\b/g,'performance audits'],
  [/\bReact\b/g,'the component framework']];
function displayText(t){if(typeof t!=='string')return t;for(const [re,to] of DISPLAY_PHRASES)t=t.replace(re,to);
  // a replacement that starts a sentence keeps a capital letter
  return t.replace(/(^|[.!?]\s+)(a|an|lab audit tools)(?=\s)/g,(m,p,w)=>p+w[0].toUpperCase()+w.slice(1))}
function normConcept(c){const pros=[],cons=[],other=[];
  (c.tradeoffs||[]).forEach(t=>{if(typeof t!='string')return;const m=t.match(/^\s*(pro|con)\s*:\s*(.*)$/i);if(!m)other.push(t);else(m[1].toLowerCase()=='pro'?pros:cons).push(m[2])});
  return{id:String(c.id),title:displayTitle(c.title||c.id),rawTitle:c.title||c.id,category:c.category||'',aliases:c.aliases||[],summary:displayText(c.summary||''),rawSummary:c.summary||'',whenToUse:displayText(c.whenToUse||''),
    pros:pros.map(displayText),cons:cons.map(displayText),other:other.map(displayText),related:(c.related||[]).map(String),links:safeLinks(c.links||c.references),dictionaryPath:c.dictionaryPath||'',
    canonical:c.canonical||'',angleLabel:displayText(c.angleLabel||''),angle:displayText(c.angle||'')}}
const Concepts={byId:{},source:null,ready:null,
  ingest(d,src){const arr=Array.isArray(d)?d:(d&&d.concepts)||[];arr.forEach(c=>{if(c&&c.id){const n=normConcept(c);this.byId[n.id]=n}});this.source=src;return this},
  load(){const jobs=[];
    if(window.SYSDRAW_CONCEPTS)this.ingest(window.SYSDRAW_CONCEPTS,'data/concepts.js');
    else if(location.protocol!='file:')jobs.push(fetch('data/concepts.json').then(r=>r.ok?r.json():Promise.reject(new Error(r.status))).then(d=>this.ingest(d,'data/concepts.json')));
    if(window.SYSDRAW_FRONTEND_CONCEPTS)this.ingest(window.SYSDRAW_FRONTEND_CONCEPTS,'data/frontend-concepts.js');
    else if(location.protocol!='file:')jobs.push(fetch('data/frontend-concepts.json').then(r=>r.ok?r.json():Promise.reject(new Error(r.status))).then(d=>this.ingest(d,'data/frontend-concepts.json')));
    this.ready=jobs.length?Promise.all(jobs).then(()=>this).catch(()=>this):Promise.resolve(this);return this.ready},
  get(id){return id&&this.byId[id]||null},
  forComponent(t){return this.get(COMPONENT_CONCEPTS[t])},
  count(){return Object.keys(this.byId).length},
  frontendModules(){const d=window.SYSDRAW_FRONTEND_CONCEPTS;return d&&d.modules||[]}};
Concepts.load();
