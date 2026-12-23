// ---- Rule engine + campaign scenarios ----
const SRV=['server','micro'],CLI=['client','mobile'],DBS=['sql','nosql'];
const A=x=>Array.isArray(x)?x:[x];
const tp=(g,id)=>(g.nodes.find(n=>n.id==id)||{}).t;
const Gx={
  has:(g,t)=>g.nodes.some(n=>A(t).includes(n.t)),
  cnt:(g,t)=>g.nodes.filter(n=>A(t).includes(n.t)).length,
  edge:(g,a,b)=>g.edges.some(e=>A(a).includes(tp(g,e.a))&&A(b).includes(tp(g,e.b))),
  edges:(g,a,b)=>g.edges.filter(e=>A(a).includes(tp(g,e.a))&&A(b).includes(tp(g,e.b))).length,
  reach(g,a,b){const st=g.nodes.filter(n=>A(a).includes(n.t)).map(n=>n.id),seen=new Set(st),q=[...st];
    while(q.length){const id=q.shift();for(const e of g.edges)if(e.a==id&&!seen.has(e.b)){if(A(b).includes(tp(g,e.b)))return true;seen.add(e.b);q.push(e.b)}}return false},
  // ids of nodes reachable (≥1 hop) from any node of type a
  reachIds(g,a){const st=g.nodes.filter(n=>A(a).includes(n.t)).map(n=>n.id),seen=new Set(),q=[...st];
    while(q.length){const id=q.shift();for(const e of g.edges)if(e.a==id&&!seen.has(e.b)){seen.add(e.b);q.push(e.b)}}return seen},
  touched:(g,t)=>g.edges.some(e=>A(t).includes(tp(g,e.a))||A(t).includes(tp(g,e.b)))
};
const rule=(label,test,hint)=>({label,test,hint});
const cname=t=>{const c=(typeof comp==='function'&&comp(t))||(typeof C!=='undefined'&&C[t])||(typeof BACKEND_C!=='undefined'&&BACKEND_C[t])||(typeof FRONTEND_C!=='undefined'&&FRONTEND_C[t]);return (c?c[1]:t).replace(/ \(.+\)/,'')};
const RL={
  entry:rule('Clients reach your app servers',g=>Gx.reach(g,CLI,SRV),'Draw a chain of arrows from the Client / Mobile App all the way to a Web/App Server or Microservice.'),
  db:rule('Durable database behind the servers',g=>Gx.reach(g,SRV,DBS),'Servers must persist data. Add a SQL or NoSQL DB and draw Server → DB.'),
  scale:rule('≥2 app servers behind a Load Balancer',g=>{const r=Gx.reachIds(g,['lb','gw']);return g.nodes.filter(n=>SRV.includes(n.t)&&r.has(n.id)).length>=2},'One server is a single point of failure and a capacity ceiling. Put a Load Balancer in front and connect it to at least two servers.'),
  cache:rule('Cache absorbs hot reads',g=>Gx.edge(g,SRV,'cache'),'Reads dominate. Connect Server → In-memory Cache so most reads never touch the database (cache-aside).'),
  replica:rule('Database has a replica / failover copy',g=>Gx.edge(g,DBS,'replica'),'A single DB is a single point of failure. Connect the primary to a replica (DB → Replica) so you have a second copy. For failover, use a synchronous or semi-sync standby: an async replica can lose the most recent writes.'),
  queue:rule('Async work: Queue → Worker',g=>Gx.edge(g,[...SRV,'gw'],'queue')&&Gx.edge(g,'queue','worker'),'Slow or bursty work should not block the request. Draw Server → Message Queue → Worker.'),
  cdn:rule('CDN serves static / media at the edge',g=>Gx.edge(g,[...CLI,'dns'],'cdn'),'Serve images, JS/CSS and video from a CDN close to the user: connect Client → CDN.'),
  cdnOrigin:rule('CDN pulls from Object Storage (origin)',g=>Gx.edge(g,'cdn','s3'),'The CDN needs an origin to fetch misses from. Connect CDN → Object Storage.'),
  s3:rule('Large blobs live in Object Storage',g=>Gx.reach(g,[...SRV,'worker'],'s3'),'Databases are a terrible place for images/video. Have servers or workers write blobs to Object Storage.'),
  rl:rule('Rate limiter sits on the request path',g=>Gx.reach(g,CLI,'rl')&&Gx.reach(g,'rl',SRV),'Put the Rate Limiter between clients and servers, e.g. Client → LB → Rate Limiter → Servers.'),
  rlstore:rule('Limiter counters shared in a cache',g=>Gx.edge(g,'rl','cache'),'Each limiter instance must see the same counters. Connect Rate Limiter → In-memory Cache for a shared token bucket.'),
  nosql:rule('NoSQL store for heavy write volume',g=>Gx.reach(g,[...SRV,'worker','queue'],'nosql'),'Billions of small writes (messages, posts, locations) fit a horizontally-scaled NoSQL store.'),
  sqlStore:rule('Relational DB for transactional data',g=>Gx.reach(g,[...SRV,'worker'],'sql'),'Money and inventory need ACID transactions. Connect your servers to a SQL DB.'),
  mon:rule('Monitoring & alerting wired in',g=>Gx.touched(g,'mon'),'You can\'t fix what you can\'t see. Add Monitoring and connect it to the components it watches (e.g. Monitoring → Servers / DB).'),
  auth:rule('Users are authenticated',g=>Gx.edge(g,[...SRV,'gw'],'auth'),'Add an Auth Service and connect Server/API Gateway → Auth to validate tokens.'),
  dns:rule('DNS resolves your domain',g=>Gx.edge(g,CLI,'dns'),'Every request starts with a DNS lookup. Connect Client → DNS.'),
  gw:rule('API Gateway is the single front door',g=>Gx.reach(g,CLI,'gw')&&Gx.edges(g,'gw',SRV)>=1,'Route clients through an API Gateway, and connect the Gateway → each service.'),
  micro:rule('Split into ≥3 microservices',g=>Gx.cnt(g,'micro')>=3&&Gx.edges(g,['gw','lb'],'micro')>=3,'Carve the domain into at least three Microservices and route the gateway to each of them.'),
  search:rule('Full-text search index',g=>Gx.reach(g,[...SRV,'worker','queue'],'search'),'LIKE \'%query%\' on SQL won\'t scale. Add a Search Index and feed it from your services.'),
  searchAsync:rule('Search index updated asynchronously',g=>Gx.reach(g,'queue','search'),'Index updates should flow through the queue (Queue → Worker → Search) so writes stay fast.'),
  conn:rule('Every component is wired up',g=>g.nodes.length>1&&g.nodes.every(n=>g.edges.some(e=>e.a==n.id||e.b==n.id)),'Some components are floating unconnected. Connect them or delete them.'),
  noDirectDB:rule('Clients never touch data stores directly',g=>!Gx.edge(g,CLI,[...DBS,'cache','replica']),'Clients must go through your servers. Remove any Client → DB/Cache arrow.'),
  noSyncWorker:rule('No synchronous Server → Worker calls',g=>!Gx.edge(g,SRV,'worker'),'The server is calling the worker directly and waiting. Delete that arrow and put a Message Queue in between.'),
  multiregion:rule('Two regions behind GeoDNS',g=>Gx.cnt(g,['lb','gw'])>=2&&Gx.edges(g,'dns',['lb','gw'])>=2,'Run a full stack in each region: two Load Balancers, each with its own servers, and DNS → both LBs for geo/failover routing.'),
  regionDB:rule('Data replicated across regions',g=>Gx.edge(g,DBS,['replica',...DBS]),'Each region needs a copy of the data. Replicate the primary to a Replica (DB → Replica) that the other region reads from.'),
  authStore:rule('Credentials stored durably by the Auth Service',g=>Gx.edge(g,'auth',DBS),'The Auth Service owns the users table (hashed passwords, OAuth clients, refresh tokens). Connect Auth Service → SQL DB.'),
  sessionCache:rule('Sessions looked up in a fast cache',g=>Gx.edge(g,'auth','cache')||Gx.edge(g,SRV,'cache'),'Checking every request against the database is slow. Store sessions/tokens in the cache with a TTL: connect Auth Service → In-memory Cache.'),
  loginRL:rule('Login attempts throttled before Auth',g=>Gx.reach(g,CLI,'rl')&&Gx.reach(g,'rl','auth'),'Put the Rate Limiter on the path in front of the expensive password check, e.g. Client → LB → Rate Limiter → Servers → Auth Service.'),
  searchRead:rule('Queries served by the search index',g=>Gx.edge(g,SRV,'search'),'Searches should hit the search index, not the database. Connect Server → Search Index.'),
  gwAuth:rule('Gateway validates tokens via the Auth Service',g=>Gx.edge(g,'gw','auth'),'Centralize token validation at the edge: connect API Gateway → Auth Service so services never re-implement login.'),
  tokenCache:rule('Token validation results cached',g=>Gx.edge(g,['gw','auth'],'cache'),'Introspecting every token against the Auth Service adds latency. Cache validation results/JWKS keys in the cache: connect Gateway or Auth Service → Cache.'),
  mobileClient:rule('Mobile clients supported',g=>Gx.reach(g,'mobile',[...SRV,'gw','lb']),'Riders and drivers are on phones: add a Mobile App client and connect it to your entry point.')
};
const needRule=(t,n=1)=>({cap:0,key:'need:'+t,...rule(`Uses ${n>1?n+'× ':''}${cname(t)}`,g=>Gx.cnt(g,t)>=n,`This scenario requires ${n>1?n+' ':'a '}${cname(t)}. ${((typeof comp==='function'&&comp(t))||C[t]||BACKEND_C[t]||FRONTEND_C[t]||[])[3]||''}`)});
const forbidRule=(t,why)=>({key:'forbid:'+t,...rule(`No ${cname(t)}`,g=>!Gx.has(g,t),why||`${cname(t)} is not allowed in this scenario.`)})
// Sanity rules. A failed rule with cap:n limits the result to n stars whatever the pass rate:
// a missing required component caps at 0, unrelated components or backwards arrows cap at 1.
// s.allow = required ∪ reference-solution types ∪ starting-design types; ANY_OK is never "unrelated".
const ANY_OK={backend:['dns','mon'],frontend:['dns','cdn','error-tracking']};
const ALL_CLI=[...CLI,'browser-client'],IN_BROWSER=['service-worker','state-store','client-cache','web-worker','design-system'],STORES=['sql','nosql','replica','s3','object-storage'];
function allowSet(s){const a=new Set([...(s.allow||[]),...(s.required||[]),...ANY_OK[s.track=='frontend'?'frontend':'backend']]);if(CLI.some(t=>a.has(t)))CLI.forEach(t=>a.add(t));return a}
function allowRule(s){const a=allowSet(s),extra=g=>[...new Set(g.nodes.map(n=>n.t).filter(t=>!a.has(t)))];
  return{cap:1,key:'allow',...rule('Only components this brief needs',g=>!extra(g).length,'Some components on the canvas are not needed for this brief. Remove anything the requirements do not call for.'),
    why:g=>{const x=extra(g);return'Not needed here: '+x.map(cname).join(', ')+(x.length>1?'. Remove them.':'. Remove it.')}}}
// arrows run caller → callee: nothing calls into a client (except in-browser pieces), and data stores only replicate to other stores or report to monitoring
const backwards=g=>g.edges.filter(e=>{const a=tp(g,e.a),b=tp(g,e.b);return(ALL_CLI.includes(b)&&!IN_BROWSER.includes(a))||(STORES.includes(a)&&!STORES.includes(b)&&b!='mon')});
const flowRule={cap:1,key:'flow',...rule('Arrows point downstream (caller → callee)',g=>!backwards(g).length,'Arrows show who calls whom: clients start requests and data stores answer them. Reverse any arrow that points into a client or out of a database / object store.'),
  why:g=>'Reverse: '+backwards(g).slice(0,3).map(e=>cname(tp(g,e.a))+' → '+cname(tp(g,e.b))).join(', ')+(backwards(g).length>3?' …':'')+'.'};
// layout helper for incident starting designs: [type,x,y] nodes, [i,j] edges (1-based)
const layout=(ns,es)=>({nodes:ns.map(([t,x,y],i)=>({id:i+1,t,x,y})),edges:es.map(([a,b])=>({a,b}))});
const TIERS=['Beginner','Intermediate','Advanced','Expert'];
const TIER_XP={Beginner:100,Intermediate:200,Advanced:350,Expert:500};
const BACKEND_SCENARIOS=[
// alias: existing tests and selftest still read SCENARIOS as the backend list

// ---------- BEGINNER ----------
{id:'b1',storyId:'client-server-model',castIntro:"Riya just shipped Kulhad Labs' first recipe blog, and her mother is the first visitor.",tips:["At 10 QPS one app server and one SQL database are plenty; every extra box is cost and failure surface.","The browser should never talk to the database directly: put the server in between to own validation and queries.","Posts must survive a restart, so they live in the database, not in server memory."],learn:{concepts:['client-server-model','http-https','sql-vs-nosql'],links:[]},tier:'Beginner',title:'Hello, Production',type:'build',
 brief:'You just shipped a side project — a recipe blog — and your mom is the first visitor. Before worrying about scale, get the fundamentals right: browsers talk to a server, and the server stores posts somewhere that survives a reboot.',
 brief_hi:"Aapne ek side project ship kiya hai — ek recipe blog — aur pehli visitor aapki mom hain. Scale ki chinta baad mein; pehle fundamentals sahi karo: browser server se baat karta hai, aur server posts ko aisi jagah rakhta hai jo reboot ke baad bhi bachi rahe.",
 stats:{QPS:'10',Latency:'< 500 ms',ReadWrite:'10 : 1',Availability:'99%'},
 reqs:['Readers load pages from a browser','Posts survive server restarts','Keep it simple — no over-engineering'],
 allow:['client','server','sql'],required:['client','server','sql'],forbidden:[['queue','A queue at 10 QPS is over-engineering. Remove it.'],['micro','Microservices for a blog? Keep one server.']],
 rules:['entry','db','noDirectDB','conn'],
 model:'Client → Web/App Server → SQL DB. One stateless server and one relational database comfortably handle 10 QPS. The real lesson: start simple and add components only when a requirement demands it.'},
{id:'b2',storyId:'load-balancer',castIntro:"A celebrity posted about Kulhad Labs, and Riya's single server is stuck at 100% CPU.",tips:["Traffic is 10x in an hour: adding servers is faster than buying a bigger one, but only if a load balancer sits in front.","Servers must be stateless: keep sessions in the shared DB or a cache so any server can serve any user.","With two or more servers behind health checks, one crash just drops out of rotation."],learn:{concepts:['vertical-vs-horizontal-scaling','load-balancer','stateless-vs-stateful'],links:[]},tier:'Beginner',title:'The Viral Post',type:'build',
 brief:'You\'re the first engineer at a startup. A celebrity just posted about your app and traffic went 10x in an hour. The single server is pegged at 100% CPU and users see timeouts. Scale out — fast.',
 brief_hi:"Aap ek startup ke pehle engineer ho. Ek celebrity ne aapke app ke baare mein post kiya aur ek ghante mein traffic 10x ho gaya. Akela server 100% CPU par atka hai aur users ko timeouts dikh rahe hain. Jaldi scale out karo.",
 stats:{QPS:'2,000 (was 200)',Latency:'< 300 ms',ReadWrite:'5 : 1',Availability:'99.9%'},
 reqs:['Handle 10x traffic','Survive one server crashing','Keep data in one database for now'],
 allow:['client','lb','server','sql'],required:['lb'],forbidden:[],rules:['entry','scale','db','conn'],
 model:'Client → Load Balancer → 2+ stateless app servers → shared SQL DB. Horizontal scaling only works if servers are stateless (sessions in the DB or a cache), and the LB health-checks instances so a crashed one stops receiving traffic.'},
{id:'b3',storyId:'caching',castIntro:"Naina di opens the Kulhad Labs homepage, and the same 50 stories are read from the database thousands of times a second.",tips:["The same 50 articles are read thousands of times a second: that is a cache problem, not a database problem.","Use cache-aside: read the cache first, fall back to the DB on a miss, then fill the cache with a TTL.","Invalidate (or refresh) the cached homepage when an article is published, and coalesce misses so a cold cache does not stampede the DB."],learn:{concepts:['caching','latency'],links:[]},tier:'Beginner',title:'The Slow Homepage',type:'build',
 brief:'Your news site\'s homepage takes 2 seconds to load. Profiling shows the same 50 articles are queried from the database thousands of times per second. The DB CPU is melting while the data barely changes.',
 brief_hi:"Aapki news site ka homepage load hone mein 2 second leta hai. Profiling batati hai ki wahi 50 articles database se har second hazaron baar maange ja rahe hain. Data lagbhag badalta hi nahi, phir bhi DB ka CPU pighal raha hai.",
 stats:{QPS:'5,000',Latency:'< 100 ms p99',ReadWrite:'100 : 1',Availability:'99.9%'},
 reqs:['Cut p99 latency below 100 ms','Reduce DB load by 90%+','Handle traffic with multiple servers'],
 allow:['client','lb','server','cache','sql'],required:['cache'],forbidden:[],rules:['entry','scale','db','cache','conn'],
 model:'LB → servers → in-memory cache (cache-aside) → SQL DB. With a 100:1 read ratio and rarely-changing articles, a 95%+ hit rate is realistic. Use TTLs plus invalidation on publish, and guard against stampedes with request coalescing.'},
{id:'b4',storyId:'blob-storage',castIntro:"Bablu bhaiya's cafe photos are stored inside the Kulhad Labs database, and backups now take 9 hours.",tips:["Image bytes do not belong in SQL: store them in blob storage and keep only the object key in the database.","Put a CDN in front of blob storage so popular photos are served from the edge, not your servers.","For uploads, a pre-signed URL lets the client send bytes straight to storage."],learn:{concepts:['blob-storage','cdn'],links:[]},tier:'Beginner',title:'Photo Sharing MVP',type:'build',
 brief:'Users upload photos and share them with friends worldwide. The intern stored images as BLOBs in a relational DB and backups now take 9 hours. Design proper media storage and delivery.',
 brief_hi:"Users photos upload karke duniya bhar ke friends ke saath share karte hain. Intern ne images ko relational DB mein BLOBs ki tarah rakha, aur ab backups mein 9 ghante lagte hain. Media ke liye sahi storage aur delivery design karo.",
 stats:{QPS:'1,000',Latency:'Images < 200 ms globally',ReadWrite:'50 : 1',Availability:'99.9%'},
 reqs:['Store millions of images cheaply','Serve images fast worldwide','Keep metadata (owner, caption) in a database'],
 allow:['client','dns','cdn','lb','server','sql','s3','dns','cdn'],required:['s3','cdn'],forbidden:[],rules:['entry','db','s3','cdn','cdnOrigin','conn'],
 model:'Client → CDN → object storage for image bytes; Client → Server → SQL for metadata. Uploads go Server → object storage (or directly via pre-signed URLs). The DB stores only the object key. The CDN caches hot images at the edge.'},
{id:'b5',storyId:'caching',castIntro:"Kulhad Labs marketing needs short links that redirect instantly, and Riya knows reads will swamp writes.",tips:["Reads (redirects) massively outnumber writes (new links), so a cache in front of the store does most of the work.","Short codes can come from base62 of a counter or random ids; either way, index the code column.","A redirect is one key lookup: a key-value store or an indexed SQL table both work."],learn:{concepts:['dns','caching','throughput'],links:[]},tier:'Beginner',title:'Classic: URL Shortener',type:'build',
 brief:'Build a URL shortener for Kulhad Labs. Marketing expects 100M new links per month, and every link gets clicked ~100 times. Redirects must be instant or campaigns lose conversions.',
 brief_hi:"Kulhad Labs ke liye ek URL shortener banao. Marketing ko har mahine 100M naye links chahiye, aur har link lagbhag 100 baar click hota hai. Redirects turant hone chahiye, warna campaigns conversions kho dete hain.",
 stats:{QPS:'40 writes / 4,000 reads',Latency:'< 50 ms redirect',ReadWrite:'100 : 1',Availability:'99.99%'},
 reqs:['Short codes resolve via your domain','Highly available redirects','Read-optimized'],
 allow:['client','dns','lb','server','cache','sql','dns'],required:[],forbidden:[],rules:['dns','entry','scale','db','cache','conn'],
 model:'Client → DNS → LB → servers → cache → DB. Generate codes with base62 of a counter or random IDs. Redirect lookups hit the cache almost always. Use a key-value store or SQL with an index on the code.'},
{id:'b6',storyId:'authentication-authorization',castIntro:"Raju wants an account on the Kulhad Labs app, and the login check is still a hard-coded if-statement.",tips:["Never store plaintext passwords: hash with bcrypt or argon2 inside a dedicated auth service.","Keep app servers stateless: sessions live in an in-memory cache with a TTL, or use short-lived JWTs plus a refresh token.","Every request is checked against the session store (or the token signature), not trusted from the client."],learn:{concepts:['authentication-authorization','stateless-vs-stateful','caching'],links:[]},theme:'auth',tier:'Beginner',title:'Sign In, Please',type:'build',
 brief:'Your to-do app has real users now, and they want accounts. Right now passwords are checked by a hard-coded if-statement in the web server. Add proper signup and login: a dedicated Auth Service that stores hashed credentials and issues session tokens, with sessions checked quickly on every request.',
 brief_hi:"Aapke to-do app ke ab asli users hain, aur unhe accounts chahiye. Abhi passwords web server mein ek hard-coded if-statement se check hote hain. Sahi signup aur login jodo: ek alag Auth Service jo hashed credentials rakhe aur session tokens de, aur har request par session jaldi check ho.",
 stats:{QPS:'500 logins/min',Latency:'< 200 ms login',ReadWrite:'50 : 1 (session checks : logins)',Availability:'99.9%'},
 reqs:['Users can sign up and log in','Passwords stored hashed in a durable database','Every request validates its session quickly','App servers stay stateless'],
 allow:['client','server','cache','sql','auth'],required:['auth'],forbidden:[],rules:['entry','auth','authStore','sessionCache','db','conn'],
 model:'Client → Server → Auth Service → SQL (users table with bcrypt/argon2 hashes, never plaintext). On login, Auth issues a session ID stored in an in-memory cache with a TTL (or a short-lived JWT plus a refresh token). Servers validate each request against the cache or verify the JWT signature, so they stay stateless. Add MFA and lockouts next.'},
// ---------- INTERMEDIATE ----------
{id:'i1',storyId:'message-queue',castIntro:"Riya is on call: signups at Kulhad Labs wait on a flaky email provider and take 8 seconds.",tips:["The user should not wait for the welcome email: enqueue a job and return immediately.","Workers retry failed jobs with exponential backoff and park poison messages in a dead-letter queue.","Retries mean a job can run twice, so make sending idempotent (dedupe by user id or job id)."],learn:{concepts:['message-queue','retries-exponential-backoff','idempotency'],links:[]},tier:'Intermediate',title:'Incident: Signup Is Slow',type:'incident',
 brief:'🚨 On-call alert: signup p99 is 8 seconds. Every signup synchronously calls the email worker, which waits on a flaky third-party SMTP provider. When SMTP hiccups, signups fail. Fix the existing design.',
 brief_hi:"On-call alert: signup ka p99 8 second hai. Har signup email worker ko synchronously call karta hai, jo ek flaky third-party SMTP provider ka intezaar karta hai. SMTP atakta hai to signups fail ho jaate hain. Canvas par pehle se maujood design ko theek karo.",
 stats:{QPS:'300 signups',Latency:'< 200 ms',ReadWrite:'1 : 1',Availability:'99.9%'},
 reqs:['Signup returns immediately','Welcome emails are retried, never lost','No direct Server → Worker calls'],
 allow:['client','lb','server','sql','queue','worker'],required:['queue'],forbidden:[],rules:['entry','db','noSyncWorker','queue','conn'],
 start:layout([['client',30,160],['lb',240,160],['server',450,80],['server',450,250],['worker',680,160],['sql',680,320]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6]]),
 model:'Replace Server → Worker with Server → Queue → Worker. The server enqueues a "send welcome email" job and returns. Workers retry with backoff and park poison messages in a dead-letter queue. The jobs must be idempotent so retries never send duplicates.'},
{id:'i2',storyId:'rate-limiting',castIntro:"One customer's buggy script is flooding the Kulhad Labs weather API, and everyone else feels it.",tips:["Put a rate limiter in front of the servers, not inside each one, so limits hold across all instances.","Keep counters in a shared in-memory store with a token bucket or sliding window to avoid bursts at window edges.","Reject with 429 and Retry-After; authenticate API keys so limits apply per client."],learn:{concepts:['rate-limiting','caching'],links:[]},tier:'Intermediate',title:'Public API Under Attack',type:'build',
 brief:'You opened your weather API to developers. One customer\'s buggy script now sends 50k requests per second and degrades everyone else. Enforce 1,000 requests/min per API key across a fleet of servers.',
 brief_hi:"Aapne apna weather API developers ke liye khola. Ek customer ki buggy script ab har second 50k requests bhej rahi hai aur baaki sabki service bigaad rahi hai. Servers ke poore fleet par har API key ke liye 1,000 requests/min ki limit lagao.",
 stats:{QPS:'20,000',Latency:'< 150 ms',ReadWrite:'20 : 1',Availability:'99.95%'},
 reqs:['Per-API-key limits, consistent across servers','Authenticated API keys','Horizontally scalable'],
 allow:['client','lb','server','cache','sql','rl','auth'],required:['rl'],forbidden:[],rules:['entry','rl','rlstore','scale','auth','db','conn'],
 model:'Client → LB → Rate Limiter (token bucket in an in-memory cache) → servers → DB, with Auth validating API keys. Counters live in the cache so every instance shares state. Return 429 with Retry-After. Use a sliding window to avoid burst-at-boundary.'},
{id:'i3',storyId:'pub-sub',castIntro:"Raju opens his Kulhad Feed timeline 20 times a day, and every new post has to reach every follower.",tips:["Home timelines are read far more than posts are written: precompute them (fan-out on write) into a fast store.","A queue decouples posting from fan-out so the write path stays fast.","Accounts with huge followings break fan-out on write: merge their posts at read time instead."],learn:{concepts:['pub-sub','denormalization','caching'],links:[]},tier:'Intermediate',title:'Kulhad Feed: Home Timeline',type:'build',pro:true,
 brief:'300M users open their home timeline 20 times a day, and each post must reach every follower. Users also attach photos and search for posts. Design a timeline that loads in under 200 ms.',
 brief_hi:"300M users apna home timeline din mein 20 baar kholte hain, aur har post har follower tak pahunchni chahiye. Users posts ke saath photos bhi lagate hain aur posts search karte hain. Aisa timeline design karo jo 200 ms se kam mein load ho.",
 stats:{QPS:'300k reads / 6k writes',Latency:'< 200 ms',ReadWrite:'50 : 1',Availability:'99.95%'},
 reqs:['Fan-out posts to followers asynchronously','Pre-computed timelines in cache','Media uploads & search','Authenticated users'],
 allow:['client','cdn','lb','server','cache','nosql','queue','s3','search','worker','auth','cdn'],required:[],forbidden:[],rules:['entry','scale','nosql','cache','queue','s3','cdn','search','auth','conn'],
 model:'Write path: Server → Queue → fan-out Workers push post IDs into each follower\'s timeline list in the cache. Posts live in NoSQL, media in object storage + CDN, and the search index is fed from the queue. Celebrities are the exception: you merge their posts at read time (hybrid fan-out).'},
{id:'i4',storyId:'websockets',castIntro:"Riya wants Kulhad Labs chat messages to arrive in under a second, even when the other person is offline.",tips:["Chat needs a persistent connection: WebSocket servers keep one open per online user.","Track which server holds which user (and presence) in a shared store so messages can be routed.","Messages for offline users go through a queue to push workers; store history partitioned by conversation."],learn:{concepts:['websockets','sql-vs-nosql','message-queue'],links:[]},tier:'Intermediate',title:'Real-time Chat',type:'build',pro:true,
 brief:'Build a chat app for Kulhad Labs: 1:1 and group chats on mobile. Messages must arrive in under a second, history is kept forever, and offline users get push notifications.',
 brief_hi:"Kulhad Labs ke liye ek chat app banao: mobile par 1:1 aur group chats. Messages ek second se kam mein pahunchne chahiye, history hamesha ke liye rakhi jaati hai, aur offline users ko push notifications milti hain.",
 stats:{QPS:'100k msgs/s',Latency:'< 500 ms delivery',ReadWrite:'1 : 1',Availability:'99.99%'},
 reqs:['Mobile clients','Massive write throughput for message history','Online presence cache','Push to offline users asynchronously'],
 allow:['mobile','lb','server','cache','nosql','queue','worker','auth','mon'],required:['mobile'],forbidden:[],rules:['mobileClient','scale','nosql','cache','queue','auth','mon','conn'],
 model:'Mobile → LB → stateful WebSocket servers (connection registry in the cache) → a NoSQL store for messages, partitioned by conversation ID. Undelivered messages go to a Queue → Push Workers (mobile push services). Presence and "which server holds this user" live in the cache.'},
{id:'i5',storyId:'replication',castIntro:"At 3 AM the only Kulhad Labs database lost its disk, and nobody noticed for 40 minutes.",tips:["A single database is a single point of failure: add a replica with automated promotion.","A cache in front of the DB absorbs reads while the primary is recovering.","You cannot fix what you cannot see: add monitoring with alerts on DB health, error rate and replication lag."],learn:{concepts:['replication','health-checks','observability'],links:[]},tier:'Intermediate',title:'Incident: DB Down at 3 AM',type:'incident',pro:true,
 brief:'🚨 It\'s 3:07 AM. The only database instance had a disk failure and the whole site is down. Nobody noticed for 40 minutes because there was no alerting. The CTO wants this to never happen again.',
 brief_hi:"Raat ke 3:07 baj rahe hain. Database ke akela instance ki disk fail ho gayi aur poori site down hai. 40 minute tak kisi ko pata hi nahi chala, kyunki koi alerting nahi thi. CTO chahte hain ki aisa dobara kabhi na ho.",
 stats:{QPS:'3,000',Latency:'< 200 ms',ReadWrite:'20 : 1',Availability:'99.99%'},
 reqs:['Survive a database failure','Get alerted within a minute','Reduce read pressure on the primary'],
 allow:['client','lb','server','cache','sql','replica','mon'],required:['replica','mon'],forbidden:[],rules:['entry','db','replica','mon','cache','conn'],
 start:layout([['client',30,170],['lb',240,170],['server',450,90],['server',450,260],['sql',680,170]],[[1,2],[2,3],[2,4],[3,5],[4,5]]),
 model:'Add a replica (sync or semi-sync for failover, async for reads) with automated promotion, a cache to absorb reads, and Monitoring with alerts on DB health, replication lag and error rates. Then practice failover with game days.'},
{id:'i6',storyId:'search-indexing',castIntro:"Bablu bhaiya types in the Kulhad Labs search box, and every keystroke sends another slow request.",tips:["Debounce keystrokes on the client (~150 ms) so every letter does not hit the backend.","The database cannot serve prefix queries fast enough: use a search index built for completions.","Cache the top completions for hot prefixes; a small set of prefixes covers most traffic."],learn:{concepts:['search-indexing','caching','latency'],links:[]},theme:'search',tier:'Intermediate',title:'Autocomplete as You Type',type:'build',
 brief:'Product wants search-engine-style suggestions in your marketplace search box. Every keystroke fires a request (a 6-letter query is 6 requests), and users notice anything slower than 100 ms. The catalog has 5M listing titles.',
 brief_hi:"Product aapke marketplace search box mein search-engine jaise suggestions chahta hai. Har keystroke ek request bhejta hai (6 akshar ki query matlab 6 requests), aur 100 ms se dheema kuch bhi users ko dikh jaata hai. Catalog mein 5M listing titles hain.",
 stats:{QPS:'25,000 keystrokes/s',Latency:'< 50 ms p99',ReadWrite:'500 : 1',Availability:'99.9%'},
 reqs:['Prefix suggestions come from a search index','Popular prefixes are cached','Suggestion servers scale out','Listings still live in the catalog database'],
 allow:['client','lb','server','cache','sql','search'],required:['search','cache'],forbidden:[],rules:['entry','scale','searchRead','cache','db','conn'],
 model:'Client (debounced ~150 ms) → LB → suggest servers → the cache (top-N completions per hot prefix) → a search index completion suggester or edge n-gram index. Listings live in SQL and are indexed into the search index. Cache the head of the distribution, since a small share of prefixes serves most keystrokes. Rank by popularity first; personalize later.'},
{id:'i7',storyId:'rate-limiting',castIntro:"A botnet is replaying leaked passwords against Kulhad Labs login, and real users can't get in.",tips:["Rate-limit per IP and per account; attackers spread attempts across both.","Escalate after repeated failures (lockout or CAPTCHA) instead of a fixed block.","Alert on login-failure spikes so the next attack is caught in minutes, not hours."],learn:{concepts:['authentication-authorization','rate-limiting','observability'],links:[]},theme:'auth',tier:'Intermediate',title:'Incident: Credential Stuffing',type:'incident',
 brief:'🚨 Security alert: 40,000 login attempts per minute from a botnet replaying leaked passwords. The Auth Service is pegged at 100% CPU (bcrypt is deliberately slow), real users can\'t log in, and a few accounts were taken over. Fix the login path.',
 brief_hi:"Security alert: ek botnet leaked passwords dobara try kar raha hai, har minute 40,000 login attempts. Auth Service 100% CPU par atki hai (bcrypt jaan-boojhkar slow hai), asli users login nahi kar paa rahe, aur kuch accounts hijack ho gaye. Login path theek karo.",
 stats:{QPS:'40k attempts/min',Latency:'< 300 ms login',ReadWrite:'1 : 1',Availability:'99.9%'},
 reqs:['Throttle attempts per IP and per account before they reach Auth','Limiter counters shared across instances','Alert on spikes in failed logins','Login stays horizontally scalable'],
 allow:['client','lb','server','cache','sql','rl','auth','mon'],required:['rl','mon'],forbidden:[],rules:['loginRL','rlstore','auth','scale','mon','conn'],
 start:layout([['client',30,170],['lb',240,170],['server',450,90],['server',450,260],['auth',680,170],['sql',900,170]],[[1,2],[2,3],[2,4],[3,5],[4,5],[5,6]]),
 model:'Client → LB → Rate Limiter (per-IP and per-account sliding windows in the cache) → servers → Auth → SQL. Return 429, and add escalating lockouts or a CAPTCHA after repeated failures. Alert on failure-rate spikes, check passwords against breached-password lists, and push MFA. Limiting before Auth protects the expensive bcrypt step.'},
{id:'i8',storyId:'search-indexing',castIntro:"Support search scans every ticket in the Kulhad Labs database, and saving a ticket now times out.",tips:["Search queries should never scan the primary database: serve them from a search index.","Keep the index in sync with events or change data capture flowing through a queue to indexer workers.","The index is eventually consistent; rebuild it from SQL behind an alias swap when needed."],learn:{concepts:['search-indexing','change-data-capture','message-queue'],links:[]},theme:'search',tier:'Intermediate',title:'Incident: Search Melted the DB',type:'incident',
 brief:'🚨 Your support-ticket tool searches with SQL LIKE \'%term%\' across 30M tickets. Every search is a full table scan, the primary DB is at 95% CPU, and saving a ticket now times out. Move search off the database without slowing writes.',
 brief_hi:"Aapka support-ticket tool 30M tickets mein SQL LIKE '%term%' se search karta hai. Har search poori table scan karti hai, primary DB 95% CPU par hai, aur ticket save karna ab timeout ho jaata hai. Writes dheemi kiye bina search ko database se bahar le jao.",
 stats:{QPS:'2,000 searches/s',Latency:'< 200 ms',ReadWrite:'10 : 1',Availability:'99.9%'},
 reqs:['Full-text search served by a search index','Index updated asynchronously from writes','Ticket writes stay fast','The database stays the source of truth'],
 allow:['client','lb','server','sql','queue','search','worker'],required:['search'],forbidden:[],rules:['entry','scale','db','searchRead','queue','searchAsync','conn'],
 start:layout([['client',30,170],['lb',240,170],['server',450,90],['server',450,260],['sql',680,170]],[[1,2],[2,3],[2,4],[3,5],[4,5]]),
 model:'Servers write tickets to SQL and publish a "ticket changed" event (or use change data capture) → Queue → indexer Workers → the search index. Searches go Server → search index, so the database never scans. Rebuild the index from SQL with an alias swap for zero-downtime reindexing. About 1 s of indexing lag is acceptable.'},
// ---------- ADVANCED ----------
{id:'a1',storyId:'message-queue',castIntro:"At midnight a flash sale opens at Kulhad Labs: 5,000 units and 2 million shoppers hitting refresh.",tips:["Absorb the spike at the edge: CDN for the product page and a rate limiter before the servers.","Decrement stock atomically in a fast store as a gate, so you never oversell.","Accepted orders go to a queue; workers commit them to SQL at a pace the database can handle."],learn:{concepts:['rate-limiting','message-queue','caching'],links:[]},tier:'Advanced',title:'Kulhad Labs Flash Sale',type:'build',pro:true,
 brief:'At 00:00 a new game console drops at 50% off: 5,000 units, and 2 million shoppers hammering refresh. Last year the site crashed and you oversold by 3,000 units. Survive the spike and never oversell.',
 brief_hi:"Raat 00:00 par ek naya game console 50% off mein aata hai: 5,000 units, aur 2 million shoppers refresh dabaye ja rahe hain. Pichhle saal site crash ho gayi thi aur 3,000 units zyada bik gayi thin. Spike jhelo aur kabhi oversell mat karo.",
 stats:{QPS:'200k peak',Latency:'< 300 ms',ReadWrite:'200 : 1',Availability:'99.99% during sale'},
 reqs:['Static pages from the edge','Throttle bots and refresh storms','Orders buffered and processed in order','Inventory in a transactional DB','Real-time dashboards'],
 allow:['client','dns','cdn','lb','server','cache','sql','queue','worker','rl','mon','dns','cdn'],required:['sql'],forbidden:[],rules:['dns','cdn','rl','scale','cache','queue','sqlStore','mon','conn'],
 model:'DNS → CDN for the product page; LB → Rate Limiter → servers. Stock counts are decremented atomically in the cache (atomic decrement or script) as a gate, and accepted orders go to a Queue → Workers that commit to SQL in a transaction. The atomic stock decrement is what prevents overselling; the queue absorbs the spike so the DB commits at a steady rate. Monitor everything.'},
{id:'a2',storyId:'cdn',castIntro:"Creators upload 4K videos to Kulhad Labs, and viewers far away expect playback without buffering.",tips:["Uploads land in blob storage first; transcoding is slow, so trigger it through a queue to workers.","Workers produce several bitrates (HLS/DASH) so players can adapt to the network.","Almost all bytes should come from the CDN, not your origin."],learn:{concepts:['blob-storage','cdn','message-queue'],links:[]},tier:'Advanced',title:'Video Streaming Platform',type:'build',pro:true,
 brief:'Launch a video platform. Creators upload 4K videos that must be transcoded into multiple resolutions; viewers worldwide expect zero buffering. Videos must also be searchable by title.',
 brief_hi:"Ek video platform launch karo. Creators 4K videos upload karte hain jinhe kai resolutions mein transcode karna hai; duniya bhar ke viewers zero buffering chahte hain. Videos title se search bhi ho sakein, yeh bhi zaroori hai.",
 stats:{QPS:'1M views/min',Latency:'Start < 2 s',ReadWrite:'1000 : 1',Availability:'99.99%'},
 reqs:['Async transcoding pipeline','Videos served from edge','Raw and encoded files in object storage','Search by title'],
 allow:['client','cdn','lb','server','sql','queue','s3','search','worker','mon','cdn'],required:['worker','s3','cdn'],forbidden:[],rules:['entry','scale','db','s3','queue','cdn','cdnOrigin','search','mon','conn'],
 model:'Upload → object storage (raw) → Queue → transcode Workers (HLS/DASH renditions) → object storage → CDN. Metadata in a DB, titles indexed in the search index, and adaptive bitrate on the client. 95%+ of bytes are served by the CDN.'},
{id:'a3',storyId:'search-indexing',castIntro:"Search across 50 million Kulhad Labs products takes 6 seconds, and Naina di wants it to tolerate typos.",tips:["SQL stays the source of truth; search reads come from a dedicated index.","Feed the index from change events (CDC or an outbox) through a queue, not from the request path.","Cache popular queries, and accept that results lag writes by a few seconds."],theme:'search',learn:{concepts:['search-indexing','change-data-capture','caching'],links:[]},tier:'Advanced',title:'Search Everything',type:'build',pro:true,
 brief:'Your e-commerce catalog has 50M products. The SQL LIKE query behind the search box takes 6 seconds and locks tables. Product managers want typo-tolerant search and autocomplete.',
 brief_hi:"Aapke e-commerce catalog mein 50M products hain. Search box ke peeche wali SQL LIKE query 6 second leti hai aur tables lock kar deti hai. Product managers typo-tolerant search aur autocomplete chahte hain.",
 stats:{QPS:'15,000 searches',Latency:'< 100 ms',ReadWrite:'30 : 1',Availability:'99.95%'},
 reqs:['Full-text, typo-tolerant search','Index updates do not slow down writes','Hot queries cached'],
 allow:['client','lb','server','cache','sql','queue','search','worker'],required:['search'],forbidden:[],rules:['entry','scale','db','search','searchAsync','queue','cache','conn'],
 model:'Writes go to SQL (source of truth) and emit change events (CDC/outbox) → Queue → indexer Workers → the search index. Search reads go Server → cache (popular queries) → search index. The index is eventually consistent, which is acceptable here.'},
{id:'a4',storyId:'monolith-vs-microservices',castIntro:"The Kulhad Labs monolith deploys once a month, and every team is waiting on every other team.",tips:["Put an API gateway in front for auth, routing and throttling so clients see one entry point.","Each service owns its own database; no shared tables between services.","Prefer events between services over long synchronous call chains, and add tracing from day one."],learn:{concepts:['monolith-vs-microservices','api-gateway','event-driven-architecture'],links:[]},tier:'Advanced',title:'Breaking the Monolith',type:'build',pro:true,
 brief:'Your 2-million-line monolith deploys once a month and every team blocks every other team. Leadership approved a migration to microservices behind a gateway. The old monolith server must go.',
 brief_hi:"Aapke 2-million-line monolith ka deploy mahine mein ek baar hota hai, aur har team doosri team ko roke rakhti hai. Leadership ne gateway ke peeche microservices mein migration approve ki hai. Purana monolith server hatna chahiye.",
 stats:{QPS:'30,000',Latency:'< 250 ms',ReadWrite:'10 : 1',Availability:'99.95%'},
 reqs:['Single API Gateway entry point','At least 3 independently deployable services','Centralized auth','Async events between services'],
 allow:['client','gw','micro','sql','queue','worker','auth','mon'],required:['gw'],forbidden:[['server','The monolith is being retired. Use Microservices instead of a Web/App Server.']],rules:['gw','micro','auth','queue','db','mon','conn'],
 model:'Client → API Gateway (auth, routing, throttling) → Users / Orders / Catalog microservices, each owning its own database. Services communicate through events on an event log instead of synchronous chains. Distributed tracing and monitoring are mandatory.'},
{id:'a5',storyId:'message-queue',castIntro:"A star with 80 million followers posted, and one Kulhad Labs server tried to write every timeline row at once.",tips:["The post itself is one write; the expensive part is fan-out, so move it to queued workers.","Write timeline entries in batches to a fast store.","Above a follower threshold, skip fan-out and merge the celebrity's posts at read time."],learn:{concepts:['pub-sub','denormalization','backpressure'],links:[]},tier:'Advanced',title:'Incident: Celebrity Fan-out',type:'incident',pro:true,
 brief:'🚨 A pop star with 80M followers posted, and your single server tried to INSERT 80M timeline rows into SQL inside the request. The DB locked up and the whole app has been down for 20 minutes.',
 brief_hi:"80M followers wale ek pop star ne post kiya, aur aapke akele server ne request ke andar hi SQL mein 80M timeline rows INSERT karne ki koshish ki. DB lock ho gaya aur poora app 20 minute se down hai.",
 stats:{QPS:'100k',Latency:'< 200 ms',ReadWrite:'50 : 1',Availability:'99.95%'},
 reqs:['Posting returns instantly','Fan-out happens in the background','Timelines served from memory','Write-scalable timeline store'],
 allow:['mobile','lb','server','cache','sql','nosql','queue','worker','mon'],required:[],forbidden:[],rules:['scale','queue','nosql','cache','mon','conn'],
 start:layout([['mobile',30,170],['server',260,170],['sql',500,170]],[[1,2],[2,3]]),
 model:'Scale out behind an LB. Posting writes one row and enqueues a fan-out job. Workers write timeline entries to a NoSQL store or in-memory cache in batches. For accounts above a follower threshold, skip fan-out and merge at read time.'},
{id:'a6',storyId:'api-gateway',castIntro:"Enterprise customers want to sign in with their company login, and three Kulhad Labs services each check it differently.",tips:["Validate tokens once at the API gateway, not separately in every service.","Verify JWT signatures locally with cached keys (JWKS), or cache introspection results, to avoid a call per request.","Keep a rate limiter in front so token checks are not your bottleneck under abuse."],learn:{concepts:['authentication-authorization','api-gateway','caching'],links:[]},theme:'auth',tier:'Advanced',title:'SSO for Your API Platform',type:'build',pro:true,
 brief:'Enterprise customers want to log in with their company identity provider, and partners need OAuth tokens to call your public APIs. Today three microservices each implement login differently. Centralize auth behind the gateway.',
 brief_hi:"Enterprise customers apne company identity provider se login karna chahte hain, aur partners ko aapke public APIs call karne ke liye OAuth tokens chahiye. Aaj teen microservices mein se har ek login alag tarike se karta hai. Auth ko gateway ke peeche ek jagah lao.",
 stats:{QPS:'50,000 API calls/s',Latency:'< 20 ms auth overhead',ReadWrite:'100 : 1',Availability:'99.99%'},
 reqs:['One API Gateway in front of all services','Gateway validates tokens with a central Auth Service','Token validation results cached','Partner APIs protected from abuse','At least 3 microservices'],
 allow:['client','gw','micro','cache','sql','rl','auth','mon'],required:['gw','auth'],forbidden:[],rules:['gw','micro','gwAuth','tokenCache','authStore','rl','mon','conn'],
 model:'Clients → Rate Limiter → API Gateway → Users / Orders / Billing microservices. The gateway validates OAuth 2.0 / OIDC access tokens, either by checking JWT signatures locally with cached JWKS keys or by introspecting against the Auth Service with results cached for the token TTL. The Auth Service federates to enterprise IdPs over SAML/OIDC and stores clients, scopes and refresh tokens in SQL. Services trust identity propagated by the gateway (signed headers or mTLS).'},
// ---------- EXPERT ----------
{id:'e1',storyId:'availability',castIntro:"Half of Kulhad Labs' users are far from the home region, and one lost region must not take the app down.",tips:["Route users to the nearest healthy region with latency- or geo-based DNS plus health checks.","Each region needs its own load balancer, servers and cache.","Decide where writes go: one primary region with cross-region replicas, or a multi-primary database with its trade-offs."],tier:'Expert',title:'Going Global: Second Region',type:'build',pro:true,
 brief:'50% of your users are now in Asia and see 400 ms of latency to the home region. Compliance also wants you to survive the loss of a whole region. Design an active-active, two-region deployment.',
 brief_hi:"Aapke 50% users ab Asia mein hain aur home region tak unhe 400 ms latency dikhti hai. Compliance yeh bhi chahta hai ki poora ek region chala jaaye to bhi system chalta rahe. Active-active, two-region deployment design karo.",
 stats:{QPS:'80,000',Latency:'< 100 ms in-region',ReadWrite:'20 : 1',Availability:'99.99% (region loss)'},
 reqs:['GeoDNS routes users to the nearest region','Full stack in each region','Data replicated between regions','Static assets at the edge'],
 allow:['client','dns','cdn','lb','server','cache','sql','replica','mon','dns','cdn'],required:['dns'],forbidden:[],rules:['dns','multiregion','regionDB','cdn','cache','mon','conn'],
 model:'DNS (latency/geo routing + health checks) → LB in each region → servers → regional cache. The DB primary is in one region with cross-region replicas, or a globally distributed multi-primary store. The CDN serves static assets. Decide per entity: strong consistency (single home region) or eventual.'},
{id:'e2',storyId:'geohashing',castIntro:"Drivers in 20 cities stream their location, and Riya must match each rider to someone nearby within seconds.",tips:["Location pings are a high-volume stream: put them on a log or queue and let workers update a geo-index.","Matching asks 'who is near this point?': use geohash or cell-based indexing, not a table scan.","Trips need transactions; locations do not. Store them differently."],tier:'Expert',title:'Ride Hailing at City Scale',type:'build',pro:true,
 brief:'Build ride hailing for 20 cities. Every 4 seconds, 500k drivers stream GPS locations. Riders must be matched to a nearby driver in under 2 seconds, and surge pricing reacts to demand in real time.',
 brief_hi:"20 cities ke liye ride hailing banao. Har 4 second mein 500k drivers apni GPS location bhejte hain. Riders ko 2 second se kam mein paas ke driver se match karna hai, aur surge pricing demand ke hisaab se turant badalti hai.",
 stats:{QPS:'125k location writes',Latency:'Match < 2 s',ReadWrite:'1 : 5',Availability:'99.99%'},
 reqs:['Mobile riders and drivers','Gateway with auth and rate limiting','Location stream processed asynchronously','Geo-index in memory, history in NoSQL'],
 allow:['mobile','gw','micro','cache','nosql','queue','worker','rl','auth','mon'],required:['mobile','gw'],forbidden:[],rules:['mobileClient','gw','micro','auth','rl','queue','nosql','cache','mon','conn'],
 model:'Mobile → API Gateway → Location, Matching and Trip microservices. Location pings → an event log → workers update a geo-index (in-memory geo index / H3 cells) and archive to a NoSQL store. Matching queries nearby cells in the cache. Trips are stored transactionally. Surge is computed in a stream from the same event log.'},
{id:'e3',storyId:'idempotency',castIntro:"A double charge made the news, and Kulhad Labs checkout must never lose or repeat a payment.",tips:["Every payment request carries an idempotency key so retries never charge twice.","Keep a double-entry ledger in SQL with synchronous replicas.","Calls to card networks go through an outbox and queue with retries, plus reconciliation jobs that catch mismatches."],tier:'Expert',title:'Payments at Scale',type:'build',pro:true,
 brief:'You run checkout for 10k merchants. A double-charge makes the news, and a lost payment loses a customer. Card networks are slow and occasionally time out. Design a correct, auditable payment system.',
 brief_hi:"Aap 10k merchants ka checkout chalate ho. Ek double-charge news ban jaata hai, aur ek khoya hua payment customer kho deta hai. Card networks slow hain aur kabhi-kabhi timeout ho jaate hain. Sahi aur auditable payment system design karo.",
 stats:{QPS:'5,000 TPS',Latency:'< 1 s',ReadWrite:'1 : 1',Availability:'99.999%'},
 reqs:['ACID ledger','Exactly-once effects via idempotency + async processing','Strict auth and abuse protection','Failover DB and alerting'],
 allow:['client','lb','server','sql','replica','queue','worker','rl','auth','mon'],required:['sql','queue'],forbidden:[],rules:['entry','scale','sqlStore','rl','auth','queue','replica','mon','conn'],
 model:'Client → LB → Rate Limiter → payment servers (idempotency keys stored in SQL). A double-entry ledger lives in SQL with synchronous replicas. Calls to card networks go through an outbox → Queue → Workers with retries and reconciliation jobs. Alert on the mismatch rate. Never use eventual consistency for balances.'},
{id:'e4',storyId:'cap-theorem',castIntro:"The main cloud region is down for the third hour, and the board asks Riya why one region can stop Kulhad Labs.",tips:["Run a full copy of the stack in a second region, and let DNS health checks fail over between them.","Replicate the database across regions and automate promotion.","Monitor per region and rehearse evacuation, or failover will not work when you need it."],tier:'Expert',title:'Incident: Region Outage',type:'incident',pro:true,
 brief:'🚨 The main cloud region is down. Your whole stack lived there, and the status page says "investigating" for the 3rd hour. The board asks why a single cloud region can take the company offline. Re-architect the existing design.',
 brief_hi:"Main cloud region down hai. Aapka poora stack wahin tha, aur status page teesre ghante se \"investigating\" dikha raha hai. Board poochta hai ki ek akela cloud region poori company ko offline kaise kar sakta hai. Canvas par pehle se maujood design ko naye sire se design karo.",
 stats:{QPS:'60,000',Latency:'< 150 ms',ReadWrite:'20 : 1',Availability:'99.99%'},
 reqs:['Second region with its own LB and servers','DNS health-check failover','Cross-region data replication','Edge caching & monitoring'],
 allow:['client','dns','cdn','lb','server','cache','sql','replica','mon','dns','cdn'],required:[],forbidden:[],rules:['multiregion','regionDB','cdn','mon','conn'],
 start:layout([['client',30,190],['dns',30,40],['lb',250,190],['server',460,110],['server',460,270],['cache',690,60],['sql',690,250]],[[1,2],[2,3],[1,3],[3,4],[3,5],[4,6],[5,6],[4,7],[5,7]]),
 model:'Clone the stack into a second region (LB + servers + cache), and point DNS → both LBs with health checks. Replicate SQL cross-region and automate promotion. Put a CDN in front, and monitor per region. Run regular region-evacuation drills.'}
];
const SCENARIOS=BACKEND_SCENARIOS;
function scenarioRules(s){for(const k in RL)if(!RL[k].key)RL[k].key=k;return[...(s.required||[]).map(t=>needRule(t)),...(s.forbidden||[]).map(([t,w])=>forbidRule(t,w)),...(s.rules||[]).map(k=>{if(!RL[k])throw new Error('unknown rule '+k+' in '+(s.id||'?'));return RL[k]}),...(s.allow?[allowRule(s)]:[]),flowRule]}
function grade(s,g){const rs=scenarioRules(s).map(r=>{const ok=!!r.test(g);return{...r,ok,hint:!ok&&r.why?r.why(g):r.hint}}),ok=rs.filter(r=>r.ok).length,pct=Math.round(100*ok/rs.length);
  const raw=pct>=100?3:pct>=80?2:pct>=60?1:0,caps=rs.filter(r=>!r.ok&&r.cap!=null),cap=caps.length?Math.min(...caps.map(r=>r.cap)):3;
  return{rs,pct,stars:Math.min(raw,cap),capped:raw>cap?caps.find(r=>r.cap==cap).label:null}}
// ---------- W1-8: canvas feedback after Check ----------
// ruleTargets(rule,g,s) says what a failing graded rule points at on the canvas:
//   nodes: ids to outline, need: ids drawn with a dashed outline (.need-edge), the spot where a missing part or arrow belongs,
//   edges: [{a,b}] to outline, missing: names of component types the rule wants that are not on the canvas.
// A rule that wants a part which is absent outlines the parts it should connect to (dashed); a part that is present but not wired
// is outlined together with the parts it should be wired to.
const RT_STORES=[...STORES];
function ruleTargets(r,g,s){
  const fe=!!(s&&s.track=='frontend'),out={nodes:[],need:[],edges:[],missing:[]};
  const ids=t=>g.nodes.filter(n=>A(t).includes(n.t)).map(n=>n.id);
  const add=(list,xs)=>xs.forEach(x=>{if(!list.includes(x))list.push(x)});
  const names=t=>A(t).map(cname).join(' / ');
  const E=(a,b)=>g.edges.filter(e=>(a==null||A(a).includes(tp(g,e.a)))&&(b==null||A(b).includes(tp(g,e.b)))).map(e=>({a:e.a,b:e.b}));
  const linked=(id,types)=>g.edges.some(e=>(e.a==id&&A(types).includes(tp(g,e.b)))||(e.b==id&&A(types).includes(tp(g,e.a))));
  // want: the canvas needs a part of type t. Present → outline it; absent → dash the anchors it should attach to.
  const want=(t,anchors)=>{const have=ids(t);if(have.length){add(out.nodes,have);return have}out.missing.push(names(t));const an=ids(anchors);add(out.nodes,an);add(out.need,an);return[]};
  // link: an arrow between a and b is needed. Both present → outline them (and dash them if the arrow is missing); one absent → want it.
  const link=(a,b)=>{const ia=ids(a),ib=ids(b);if(!ia.length){want(a,b);if(!ib.length)out.missing.push(names(b));return}
    if(!ib.length){want(b,a);return}add(out.nodes,ia);add(out.nodes,ib);if(!E(a,b).length){add(out.need,ia);add(out.need,ib)}};
  const k=r.key||'';
  const CLIX=fe?['browser-client']:CLI,SRVFE=['rest-api','graphql-layer','bff','api-gateway'];
  if(k.startsWith('need:')){const t=k.slice(5);if(!ids(t).length){out.missing.push(cname(t));const an=g.nodes.filter(n=>!n.t||true).map(n=>n.id);add(out.need,[])}}
  else if(k.startsWith('forbid:')){add(out.nodes,ids(k.slice(7)))}
  else switch(k){
    case 'entry':{const c=ids(CLI);add(out.nodes,c);const sv=want(SRV,CLI);add(out.nodes,sv);if(sv.length&&c.length)add(out.need,[...c,...sv]);break}
    case 'db':link(SRV,DBS);break;
    case 'scale':{want(['lb','gw'],SRV);const sv=ids(SRV);add(out.nodes,sv);break}
    case 'cache':link(SRV,'cache');break;
    case 'replica':link(DBS,'replica');break;
    case 'queue':link([...SRV,'gw'],'queue');link('queue','worker');break;
    case 'cdn':link([...CLI,'dns'],'cdn');break;
    case 'cdnOrigin':link('cdn','s3');break;
    case 's3':{const b=want('s3',[...SRV,'worker']);break}
    case 'rl':{const x=want('rl',[...CLI,...SRV]);break}
    case 'rlstore':link('rl','cache');break;
    case 'nosql':{want('nosql',[...SRV,'worker','queue']);break}
    case 'sqlStore':{want('sql',[...SRV,'worker']);break}
    case 'mon':{const m=ids('mon');if(m.length){add(out.nodes,m);add(out.need,m)}else want('mon',[...SRV,...DBS]);break}
    case 'auth':link([...SRV,'gw'],'auth');break;
    case 'dns':link(CLI,'dns');break;
    case 'gw':{want('gw',[...CLI,...SRV]);add(out.nodes,ids(SRV));break}
    case 'micro':{add(out.nodes,ids('micro'));add(out.nodes,ids(['gw','lb']));if(ids('micro').length<3)out.missing.push('Microservice');break}
    case 'search':{want('search',[...SRV,'worker','queue']);break}
    case 'searchAsync':link('queue','search');break;
    case 'conn':{const lone=g.nodes.filter(n=>!g.edges.some(e=>e.a==n.id||e.b==n.id)).map(n=>n.id);add(out.nodes,lone);add(out.need,lone);if(g.nodes.length<2)add(out.nodes,g.nodes.map(n=>n.id));break}
    case 'noDirectDB':{const es=E(CLI,[...DBS,'cache','replica']);out.edges.push(...es);es.forEach(e=>add(out.nodes,[e.a,e.b]));break}
    case 'noSyncWorker':{const es=E(SRV,'worker');out.edges.push(...es);es.forEach(e=>add(out.nodes,[e.a,e.b]));break}
    case 'multiregion':{add(out.nodes,ids(['lb','gw','dns']));if(ids(['lb','gw']).length<2)out.missing.push('Load Balancer');break}
    case 'regionDB':link(DBS,['replica',...DBS]);break;
    case 'authStore':link('auth',DBS);break;
    case 'sessionCache':{want('cache',['auth',...SRV]);break}
    case 'loginRL':{want('rl',CLI);want('auth','rl');break}
    case 'searchRead':link(SRV,'search');break;
    case 'gwAuth':link('gw','auth');break;
    case 'tokenCache':{want('cache',['gw','auth']);break}
    case 'mobileClient':{want('mobile',[...SRV,'gw','lb']);break}
    case 'allow':{const a=allowSet(s);add(out.nodes,g.nodes.filter(n=>!a.has(n.t)).map(n=>n.id));break}
    case 'flow':{const es=backwards(g).map(e=>({a:e.a,b:e.b}));out.edges.push(...es);es.forEach(e=>add(out.nodes,[e.a,e.b]));break}
    // frontend
    case 'fEntry':{const c=ids('browser-client');add(out.nodes,c);if(!c.length)out.missing.push(cname('browser-client'));break}
    case 'fAssets':{const d=ids(['cdn','image-cdn']);if(d.length){add(out.nodes,d);add(out.nodes,ids(['browser-client','dns','service-worker']));add(out.need,d)}else want(['cdn','image-cdn'],['browser-client','dns','service-worker']);break}
    case 'fCdnOrigin':link(['cdn','image-cdn'],['object-storage','origin-cache','image-cdn','video-streaming']);break;
    case 'fSW':{want('service-worker','browser-client');link('service-worker','client-cache');break}
    case 'fBff':case 'fBffMulti':{want(['bff','api-gateway'],'browser-client');add(out.nodes,ids(FSVC_T));break}
    case 'fState':{want('state-store','browser-client');break}
    case 'fCache':{const c=ids(['client-cache','origin-cache']);if(c.length){add(out.nodes,c);add(out.need,c)}else want(['client-cache','origin-cache'],['browser-client','bff','service-worker']);break}
    case 'fSearch':{want('search-service',['browser-client','bff']);if(!ids(['client-cache','origin-cache']).length)want(['client-cache','origin-cache'],['browser-client','search-service']);break}
    case 'fWS':{want('websocket-server',['browser-client','bff','api-gateway','load-balancer']);break}
    case 'fSSE':{want('sse-endpoint',['browser-client','bff','api-gateway']);break}
    case 'fLive':{if(!ids(['websocket-server','sse-endpoint']).length)want(['websocket-server','sse-endpoint'],['browser-client','bff','api-gateway']);break}
    case 'fPresence':{want('presence-service',['websocket-server','browser-client']);break}
    case 'fAuth':{want('auth-service',['browser-client','bff','api-gateway','edge-functions','websocket-server']);break}
    case 'fIdp':link(['auth-service','browser-client'],'identity-provider');break;
    case 'fUpload':{want('upload-service','browser-client');link('upload-service','object-storage');break}
    case 'fVideo':{want('cdn','browser-client');want('video-streaming','cdn');break}
    case 'fWorker':link('browser-client','web-worker');break;
  }
  // need:<type>: the required part is missing → dash the parts it would connect to is not knowable, so dash nothing and
  // outline every part; if the part exists but too few copies, outline the copies.
  if(k.startsWith('need:')){const t=k.slice(5),have=ids(t);if(have.length)add(out.nodes,have);else{add(out.nodes,g.nodes.map(n=>n.id));add(out.need,g.nodes.filter(n=>CLIX.includes(n.t)||SRV.includes(n.t)||n.t=='browser-client'||n.t=='bff').map(n=>n.id))}}
  out.need=out.need.filter(id=>out.nodes.includes(id));
  return out}
const FSVC_T=['rest-api','graphql-layer','search-service','auth-service','notification-service','upload-service','origin-cache','image-cdn','object-storage','video-streaming','presence-service','identity-provider'];
// union of the targets of every failing rule (drawn right after a Check)
function failingTargets(rs,g,s){const out={nodes:[],need:[],edges:[],missing:[]};rs.filter(r=>!r.ok).forEach(r=>{const t=ruleTargets(r,g,s);
  t.nodes.forEach(x=>{if(!out.nodes.includes(x))out.nodes.push(x)});t.need.forEach(x=>{if(!out.need.includes(x))out.need.push(x)});t.edges.forEach(e=>{if(!out.edges.some(z=>z.a==e.a&&z.b==e.b))out.edges.push(e)})});return out}
