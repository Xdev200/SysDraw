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
const DISPLAY_TITLES={'React Server Components':'Server Components'};
function displayTitle(t){return Object.prototype.hasOwnProperty.call(DISPLAY_TITLES,t)?DISPLAY_TITLES[t]:t}
function normConcept(c){const pros=[],cons=[],other=[];
  (c.tradeoffs||[]).forEach(t=>{if(typeof t!='string')return;const m=t.match(/^\s*(pro|con)\s*:\s*(.*)$/i);if(!m)other.push(t);else(m[1].toLowerCase()=='pro'?pros:cons).push(m[2])});
  return{id:String(c.id),title:displayTitle(c.title||c.id),rawTitle:c.title||c.id,category:c.category||'',aliases:c.aliases||[],summary:c.summary||'',whenToUse:c.whenToUse||'',
    pros,cons,other,related:(c.related||[]).map(String),links:safeLinks(c.links||c.references),dictionaryPath:c.dictionaryPath||'',
    canonical:c.canonical||'',angleLabel:c.angleLabel||'',angle:c.angle||''}}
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
