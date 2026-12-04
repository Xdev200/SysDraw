// Frontend campaign: graph rules + 15 practice problems from the syllabus.
(function(){
  const FCLI='browser-client';
  const FGATE=['bff','api-gateway'];
  const FSVC=['rest-api','graphql-layer','search-service','auth-service','notification-service','upload-service','origin-cache','image-cdn','object-storage','video-streaming','presence-service','identity-provider'];
  const down=g=>{
    const ids=new Set();
    for(const t of FGATE){for(const id of Gx.reachIds(g,t)) ids.add(id)}
    return [...ids].map(id=>(g.nodes.find(n=>n.id==id)||{}).t).filter(t=>FSVC.includes(t));
  };
  Object.assign(RL,{
    fEntry:rule('The browser reaches your app',g=>Gx.has(g,FCLI)&&Gx.reach(g,FCLI,['cdn','image-cdn','service-worker','bff','api-gateway','edge-functions','load-balancer','reverse-proxy','websocket-server','sse-endpoint','search-service','upload-service','auth-service']),'Add a Browser / Client and draw a chain from it to a CDN, BFF, gateway, or live server.'),
    fAssets:rule('A CDN sits in front of static or media assets',g=>Gx.reach(g,[FCLI,'dns','service-worker'],['cdn','image-cdn']),'Serve JS, images or video from the edge: connect Browser (or DNS / Service Worker) → CDN or Image CDN.'),
    fCdnOrigin:rule('The CDN has an origin for cache misses',g=>Gx.edge(g,'cdn',['object-storage','origin-cache','image-cdn','video-streaming'])||Gx.edge(g,'image-cdn','object-storage'),'Connect CDN → Object Storage (or Origin Cache / Image CDN / Video Streaming) so misses have a source.'),
    fSW:rule('A Service Worker enables offline or push',g=>Gx.edge(g,FCLI,'service-worker')&&(Gx.edge(g,'service-worker','client-cache')||Gx.edge(g,'client-cache','service-worker')),'Connect Browser → Service Worker, and wire the worker to a Client Cache for offline / stale-while-revalidate.'),
    fBff:rule('A BFF or API gateway sits in front of services',g=>Gx.reach(g,FCLI,FGATE)&&down(g).length>=1,'The browser should not fan out to every backend. Add a BFF (or API Gateway) and connect it to the service it aggregates.'),
    fBffMulti:rule('The BFF aggregates more than one service',g=>Gx.reach(g,FCLI,FGATE)&&new Set(down(g)).size>=2,'Connect the BFF / gateway to at least two downstream services (REST, GraphQL, search, auth, uploads, …).'),
    fState:rule('Shared UI state lives in a State Store',g=>Gx.touched(g,'state-store')&&(Gx.edge(g,FCLI,'state-store')||Gx.edge(g,'state-store',FCLI)||Gx.reach(g,FCLI,'state-store')),'Connect Browser → State Store so likes, the cart, or the open document are not trapped in one component.'),
    fCache:rule('A client or origin cache absorbs repeat reads',g=>Gx.touched(g,['client-cache','origin-cache']),'Add a Client Cache (typeahead, lists, offline) or an Origin Cache and wire it to the browser, BFF, or Service Worker.'),
    fSearch:rule('Typeahead / search is cached and cancellable',g=>Gx.reach(g,FCLI,'search-service')&&Gx.has(g,['client-cache','origin-cache']),'Connect the browser (via a BFF is fine) to a Search Service, and put a Client or Origin Cache on the path so prefix queries and results are cheap. Debounce keystrokes in the client.'),
    fWS:rule('A WebSocket carries realtime traffic',g=>Gx.reach(g,FCLI,'websocket-server'),'Add a WebSocket Server and draw Browser → (BFF / LB) → WebSocket Server for chat, presence, or live ops.'),
    fSSE:rule('An SSE endpoint streams one-way updates',g=>Gx.reach(g,FCLI,'sse-endpoint'),'For dashboards or notifications the client only listens to, connect Browser → SSE Endpoint (often via the BFF).'),
    fLive:rule('A live channel (WebSocket or SSE) is on the path',g=>Gx.reach(g,FCLI,'websocket-server')||Gx.reach(g,FCLI,'sse-endpoint'),'Add a WebSocket Server or an SSE Endpoint and connect it to the browser so updates do not depend on a tight poll loop.'),
    fPresence:rule('Presence is a separate, short-lived service',g=>Gx.touched(g,'presence-service')&&(Gx.reach(g,['websocket-server',FCLI],'presence-service')||Gx.edge(g,'websocket-server','presence-service')),'Connect the WebSocket Server (or browser) → Presence Service. Keep cursors and typing out of the durable document.'),
    fAuth:rule('Requests are authenticated',g=>Gx.has(g,'auth-service')&&(Gx.reach(g,FCLI,'auth-service')||Gx.reach(g,['bff','api-gateway','edge-functions','websocket-server'],'auth-service')),'Put an Auth Service on the path from the browser, BFF, or gateway, and still enforce authorization in the APIs behind it.'),
    fIdp:rule('Login goes through an Identity Provider',g=>Gx.edge(g,['auth-service',FCLI],'identity-provider'),'Connect Auth Service → Identity Provider for OAuth / OIDC (or the browser\'s redirect to the IdP).'),
    fUpload:rule('Uploads go through an upload service to object storage',g=>Gx.reach(g,FCLI,'upload-service')&&Gx.edge(g,'upload-service','object-storage'),'Connect Browser → Upload Service → Object Storage (signed, chunked, resumable). Do not write bytes straight from the page into a public bucket.'),
    fVideo:rule('A CDN sits in front of the video origin',g=>Gx.has(g,'video-streaming')&&Gx.has(g,'cdn')&&(Gx.edge(g,'cdn','video-streaming')||Gx.reach(g,'cdn','video-streaming'))&&Gx.reach(g,FCLI,'cdn'),'The player should fetch segments from a CDN: Browser → CDN → Video Streaming origin, not from origin on every request.'),
    fWorker:rule('Heavy work is off the main thread',g=>Gx.edge(g,FCLI,'web-worker')||Gx.edge(g,'web-worker',FCLI),'Connect Browser → Web Worker so parsing, search, or chart crunching does not block INP.')
  });
})();

function F(id,o){return Object.assign({id,track:'frontend',type:'build',learn:{concepts:[],links:[]},forbidden:[],start:undefined},o)}
const FRONTEND_SCENARIOS=[
// ----- Beginner -----
F('fb1',{tips:["Use cursor pagination so new posts do not make pages skip or repeat items.","Virtualize the list and reserve row heights so the DOM stays small and nothing jumps.","Prefetch the next page near the bottom, and save the anchor item so back navigation restores the position."],tier:'Beginner',title:'Infinite Scroll Feed',
 brief:'You are building the home feed for a photo app. Product wants "just keep scrolling" — new pages of posts appear as the user nears the bottom, images must not shove the layout around, and returning to the feed should not lose your place. Design the client so a long, growing list stays smooth.',
 stats:{LCP:'< 2.5 s',INP:'< 200 ms',CLS:'< 0.1',bundle:'Virtualize the list',offline:'Not required'},
 reqs:['A Browser client talks to a BFF, not to a pile of backend services','Infinite scroll fetches the next page near the end of the viewport (cursor pagination, not offset)','Reserve height or estimate row size so media cannot shift the layout (no CLS)','A client cache and state store keep already-loaded pages and scroll anchors around','Images come from an Image CDN'],
 allow:['browser-client','state-store','client-cache','image-cdn','bff'],required:['browser-client','bff','client-cache','state-store','image-cdn'],
 rules:['fEntry','fBff','fState','fCache','fAssets','conn'],
 learn:{concepts:['fsd-05-06','fsd-02-04','fsd-04-08'],links:[]},
 model:'Browser → BFF → (feed API / Image CDN); Browser → State Store and Client Cache. Use cursor pagination, a virtualized list with reserved row height, prefetch of the next page, and scroll restoration (anchor id + loaded range). Skeletons reserve space so images cannot shift the layout. Offer a footer pagination path for accessibility.'}),

F('fb2',{tips:["Large files should not pass through your app server: hand out short-lived signed URLs to object storage.","Split the file into chunks with an upload id so a dropped connection resumes instead of restarting.","Make chunk retries idempotent and run checks after the last part arrives."],tier:'Beginner',title:'File Upload System',
 brief:'Users keep losing their videos halfway through a flaky commute. The intern posted files straight from the browser to a public bucket. Design a trustworthy upload path: validate on the client and the server, show progress, resume after a drop, and serve finished media from a CDN.',
 stats:{LCP:'n/a (tooling UI)',INP:'UI stays responsive during upload',CLS:'Preview must not jump',bundle:'Chunk large files',offline:'Resume after a drop'},
 reqs:['The browser requests a signed upload from an authenticated Upload Service','Bytes land in Object Storage, never in a public writable bucket','A CDN or Image CDN sits in front of stored media','The rest of the UI stays usable while an upload is in flight','Server-side type and size checks, not only the client'],
 allow:['cdn','browser-client','cdn','auth-service','object-storage','upload-service'],required:['browser-client','upload-service','object-storage','auth-service','cdn'],
 rules:['fEntry','fUpload','fAuth','fAssets','fCdnOrigin','conn'],
 learn:{concepts:['fsd-06-07','fsd-08-05','fsd-05-11'],links:[]},
 model:'Browser → Auth Service (session) and Browser → Upload Service → Object Storage; CDN → Object Storage for reads. The upload service issues short-lived signed URLs, tracks chunks, and starts virus/type checks after the last part. Retries are idempotent. The page stays interactive because the transfer is not blocking the main thread.'}),

F('fb3',{tips:["Live updates arrive over SSE or a WebSocket; the inbox is durable state, toasts are ephemeral.","A service worker receives push when the tab is closed and can show a cached inbox.","Store read state on the server so every tab and device shows the same unread count."],tier:'Beginner',title:'Notification System',
 brief:'The product team wants an in-app inbox, a badge, and optional web push when the tab is closed. A naive setInterval poll is melting the laptop fans and still feels late. Design a notification path that aggregates similar events, keeps read state consistent, and degrades if the live channel drops.',
 stats:{LCP:'Inbox is not on the critical path',INP:'Toasts must not jank the page',CLS:'Badges reserve space',offline:'Push via Service Worker'},
 reqs:['An in-app inbox with read and unread state','A live channel (WebSocket or SSE) for new events, with a fallback if it drops','A Service Worker for web push when the tab is backgrounded or closed','Preferences and aggregation so users are not spammed','Auth on every subscription and push registration'],
 allow:['browser-client','service-worker','client-cache','websocket-server','auth-service','notification-service'],required:['browser-client','notification-service','service-worker','auth-service','client-cache'],
 rules:['fEntry','fLive','fSW','fAuth','fCache','conn'],
 learn:{concepts:['fsd-07-14','fsd-05-13','fsd-05-14'],links:[]},
 model:'Browser → Notification Service over WebSocket or SSE (via a BFF is fine), Browser → Auth Service, Browser → Service Worker → Client Cache for push and a stale inbox. Aggregate similar events, store read state so tabs agree, and keep sensitive details out of the push body. If the socket dies, fall back to a slower poll without spinning the fan.'}),

F('fb4',{tips:["Debounce keystrokes and cancel the previous request when the prefix changes, so stale results never win.","Cache hot prefixes on the client (and optionally at the edge).","Put the submitted query in the URL so results are shareable and survive reload."],tier:'Beginner',title:'Typeahead Search',
 brief:'You are building the search box for a docs site that wants to feel like Google: suggestions appear as you type, stale in-flight prefixes are cancelled, and the results page is a shareable URL. Prefix queries will otherwise hammer the origin. Design the path from keystroke to suggestions.',
 stats:{LCP:'Results < 400 ms',INP:'Suggestions track the typist',CLS:'List height is reserved',bundle:'Debounce + cancel',offline:'Cache popular prefixes'},
 reqs:['A query box with typeahead suggestions','Stale in-flight requests are cancelled as the user keeps typing','A Search Service answers prefixes and full queries','A Client or Origin Cache absorbs popular prefixes','Shareable result URLs'],
 allow:['browser-client','client-cache','bff','search-service'],required:['browser-client','search-service','client-cache','bff'],
 rules:['fEntry','fBff','fSearch','fCache','conn'],
 learn:{concepts:['fsd-05-07','fsd-05-12','fsd-05-09'],links:[]},
 model:'Browser → BFF → Search Service, plus a Client Cache (and optionally an Origin / edge cache) for hot prefixes. Debounce the keystrokes, cancel the previous request when the prefix changes, and put the submitted query in the URL so results are shareable. Do not hit origin on every letter.'}),

F('fb5',{tips:["A WebSocket server carries messages both ways; presence lives in its own service.","Send optimistically with a client id, and show pending and failed states with a retry.","On reconnect, resume from a cursor so no message is lost or duplicated."],tier:'Beginner',title:'Chat Application',
 brief:'A small team wants rooms, a message thread, typing indicators, and honest delivery states. History is long. Sockets will be blocked on some networks, so you still need a story when the WebSocket cannot stay up, and a reconnect must catch up without duplicates.',
 stats:{LCP:'First history page < 2.5 s',INP:'Typing stays local-feel',CLS:'n/a',bundle:'Virtualize long threads',offline:'Reconnect + catch-up'},
 reqs:['Rooms and a message thread with delivery and failed-send states','A WebSocket for low-latency fan-in, plus presence / typing','History pagination that stays smooth on long threads','Auth on the socket and the history API','A State Store for the open room and pending sends'],
 allow:['browser-client','state-store','websocket-server','presence-service','auth-service'],required:['browser-client','websocket-server','auth-service','state-store','presence-service'],
 rules:['fEntry','fWS','fAuth','fState','fPresence','conn'],
 learn:{concepts:['fsd-05-13','fsd-04-13','fsd-08-14'],links:[]},
 model:'Browser → WebSocket Server (optionally behind a load balancer) → Presence Service; Browser → Auth Service; Browser → State Store for the open room, pending sends, and optimistic rows. Paginate history and virtualize the thread. On reconnect, resume from a cursor so messages are not lost or duplicated. When sockets are blocked, fall back to short polling or SSE for delivery.'}),

// ----- Intermediate -----
F('fi1',{tips:["The feed comes through a BFF; images come from an image CDN with srcset.","Reserve each post's aspect ratio so images do not shift the layout.","Keep reactions optimistic in a client state store, and load stories separately from the feed."],tier:'Intermediate',title:'Instagram-style Feed',theme:'media',
 brief:'The home feed is a ranked stream of photos and short video, with likes, comments, and a stories rail that is not the same document as the feed. The first image is your LCP. Optimistic likes must roll back cleanly, and a burst of media must not shove the page down.',
 stats:{LCP:'< 2.5 s (first media)',INP:'Optimistic like < 100 ms local',CLS:'< 0.1',bundle:'Image CDN + srcset',offline:'Not required'},
 reqs:['A BFF shapes the feed so the browser is not stitching five services','Images and posters come from an Image CDN / CDN, with reserved slots','A State Store holds feed pages, reactions, and rollback for likes','Auth for saves and likes','Analytics on what was actually seen (sampled)'],
 allow:['cdn','browser-client','state-store','client-cache','cdn','image-cdn','bff','auth-service','analytics'],required:['browser-client','bff','image-cdn','cdn','state-store','client-cache','auth-service','analytics'],
 rules:['fEntry','fBff','fAssets','fCdnOrigin','fState','fCache','fAuth','conn'],
 learn:{concepts:['fsd-02-02','fsd-02-04','fsd-04-10'],links:[]},
 model:'Browser → BFF → auth and feed services; Browser → Image CDN / CDN (origin in Object Storage or the Image CDN itself); Browser → State Store + Client Cache for pages and optimistic reactions. Reserve aspect ratios, use srcset, and keep stories as a separate, ephemeral surface. Sample viewability in Analytics — do not log every pixel for every user.'}),

F('fi2',{tips:["New posts arrive over a WebSocket: show a 'new posts' button instead of shifting the user's place.","Virtualize the timeline because it grows and mutates constantly.","Every post needs its own shareable URL, and media comes from a CDN."],tier:'Intermediate',title:'Home Timeline (Twitter/X)',theme:'realtime',
 brief:'A composer, a home timeline influenced by who you follow, media in posts, and near-real-time insertion of new posts plus notifications. The first useful timeline must paint fast; a long, changing list has to be virtualized; and a post must have a shareable URL.',
 stats:{LCP:'Useful timeline < 2.5 s',INP:'Composer stays responsive',CLS:'Media slots reserved',bundle:'Virtualize a mutating list',offline:'Not required'},
 reqs:['A BFF aggregates timeline, graph, and media metadata','New posts and notifications can arrive live over a WebSocket','A Search Service for the search entry point','CDN / Image CDN for media','State Store + Client Cache for the open timeline and composer drafts','Auth on write paths'],
 allow:['cdn','browser-client','state-store','client-cache','cdn','image-cdn','bff','websocket-server','auth-service','search-service','notification-service'],required:['browser-client','bff','websocket-server','search-service','cdn','image-cdn','state-store','client-cache','auth-service','notification-service'],
 rules:['fEntry','fBffMulti','fWS','fSearch','fAssets','fState','fCache','fAuth','conn'],
 learn:{concepts:['fsd-05-06','fsd-05-13','fsd-01-10'],links:[]},
 model:'Browser → BFF → search, notifications, and timeline services; Browser → WebSocket Server for live inserts and badges; Browser → CDN / Image CDN for media; Browser → State Store + Client Cache. Virtualize the mutating list, give every post a shareable URL, and keep the composer\'s draft in the store so a live insert does not wipe it.'}),

F('fi3',{tips:["Polling a REST BFF for every message is the bottleneck; add a WebSocket server for live delivery.","Presence is ephemeral and belongs in a presence service, not in the message history.","A service worker and client cache let the app reopen with recent messages and survive brief disconnects."],tier:'Intermediate',title:'Incident: Chat Without a Socket',theme:'realtime',type:'incident',
 brief:'WhatsApp-style web chat shipped with only Browser → BFF REST calls. Messages feel late, typing never shows, and a laptop that goes through a tunnel loses the last twenty texts. The starting design is already on the canvas — fix it. You need a live socket, presence, catch-up after reconnect, a service worker for a flaky network, and a proper upload path for media.',
 stats:{LCP:'History < 2.5 s',INP:'Local send is instant',CLS:'Media previews reserved',bundle:'Virtualize threads',offline:'Service Worker + catch-up'},
 reqs:['A WebSocket (with reconnect and catch-up) for send / receive / receipts','Presence and typing on a dedicated Presence Service','Service Worker + Client Cache so a flaky network does not lose the draft or the last page of history','Auth on the socket and the API','Media via Upload Service → Object Storage, read from a CDN'],
 allow:['cdn','browser-client','service-worker','state-store','client-cache','cdn','bff','rest-api','websocket-server','presence-service','auth-service','object-storage','upload-service'],required:['websocket-server','presence-service','service-worker','client-cache','auth-service','upload-service','object-storage','cdn'],
 rules:['fEntry','fWS','fPresence','fSW','fAuth','fUpload','fAssets','fCdnOrigin','fState','conn'],
 learn:{concepts:['fsd-05-13','fsd-07-14','fsd-08-15'],links:[]},
 start:{nodes:[{id:1,t:'browser-client',x:40,y:180},{id:2,t:'bff',x:320,y:180},{id:3,t:'state-store',x:40,y:340},{id:4,t:'rest-api',x:600,y:180}],edges:[{a:1,b:2},{a:1,b:3},{a:2,b:4}]},
 model:'Keep the BFF for history, search, and fan-out to REST, but add Browser → WebSocket Server → Presence Service, Browser → Service Worker → Client Cache, Browser → Auth Service, and Browser → Upload Service → Object Storage with CDN in front. Reconnect with a cursor; do not rely on REST polling for live receipts.'}),

F('fi4',{tips:["Stream server updates over SSE (or a WebSocket you already have).","Parse and down-sample in a Web Worker so the main thread stays free for input.","Give each widget a reserved slot, and resume from a cursor after a gap."],tier:'Intermediate',title:'Real-Time Dashboard',
 brief:'Ops wants a wall of live charts: several widgets, a time range, and filters. A busy stream will paint faster than the main thread can keep up. Choose a live transport (SSE is a natural fit when the client only listens), down-sample in a Web Worker, and make sure users only see metrics they are allowed to see.',
 stats:{LCP:'Shell < 2.5 s (charts can stream in)',INP:'Filters stay snappy',CLS:'Widget slots reserved',bundle:'Down-sample off thread',offline:'Pause / resume after a gap'},
 reqs:['A live one-way stream (SSE) or socket, with a way to pause and catch up','A Web Worker for down-sampling or parsing so charts stay smooth','A BFF that applies authz and can poll as a fallback','Auth on every stream and refresh','Analytics for QoE (optional but recommended)'],
 allow:['browser-client','web-worker','bff','sse-endpoint','auth-service'],required:['browser-client','sse-endpoint','web-worker','bff','auth-service'],
 rules:['fEntry','fSSE','fWorker','fBff','fAuth','conn'],
 learn:{concepts:['fsd-05-14','fsd-02-14','fsd-02-13'],links:[]},
 model:'Browser → BFF → SSE Endpoint (WebSocket is also fine if you already have one), Browser → Web Worker for parse / down-sample / backpressure, Browser → Auth Service. Each widget has a reserved slot. On a gap, resume from a cursor or refresh the time range; never let an unbounded stream block INP.'}),

F('fi5',{tips:["Listing and product HTML can be cached at the CDN; cart and checkout must stay dynamic.","Use edge logic for cache keys so personalized or regional pages never leak across users.","Keep the cart in a client state store backed by the server, and re-validate price and stock at checkout."],tier:'Intermediate',title:'E-commerce Platform',
 brief:'Listing, filters, product detail, search, cart, and checkout. Shareable URLs for filtered listings. SEO and LCP on product pages actually move revenue. Cached listing HTML cannot be allowed to sell an item that just went out of stock, and checkout retries must not double-charge.',
 stats:{LCP:'Product / listing < 2.5 s',INP:'Filters < 200 ms',CLS:'< 0.1',bundle:'Edge + CDN for SEO HTML',offline:'Not required'},
 reqs:['CDN + Image CDN in front of pages and product images, with an origin for misses','A BFF aggregates catalog, cart, and inventory','Search via a Search Service (cached)','Auth on cart and checkout','A State Store for cart and checkout (idempotent retries)','Edge functions or origin cache for cacheable listings without leaking another user\'s cart'],
 allow:['cdn','browser-client','state-store','cdn','image-cdn','edge-functions','bff','origin-cache','auth-service','search-service'],required:['browser-client','cdn','image-cdn','bff','search-service','auth-service','state-store','origin-cache','edge-functions'],
 rules:['fEntry','fAssets','fCdnOrigin','fBffMulti','fSearch','fAuth','fState','conn'],
 learn:{concepts:['fsd-01-02','fsd-04-12','fsd-06-07'],links:[]},
 model:'Browser → CDN / Image CDN (origin = Object Storage or Origin Cache) for assets and cacheable listing HTML; Browser → BFF → search, catalog, and checkout services; Browser → Auth Service; Browser → State Store for the cart. Evaluate cache keys at the edge so a personalized cart never ships in a public listing. Checkout is idempotent. Price and inventory are re-checked at least at pay time.'}),

// ----- Advanced -----
F('fa1',{tips:["The player path must not wait for comments or recommendations: load those separately through the BFF.","Video segments come from a CDN with adaptive bitrate manifests.","Posters come from an image CDN; restricted videos need auth before segment URLs are issued."],tier:'Advanced',title:'YouTube Watch Page',theme:'media',
 brief:'A watch page: player, title, channel, adaptive quality, a watch-next rail, paginated comments, and search. Time-to-first-frame is the metric that matters. Comments and rails must not delay the player, and captions plus keyboard controls have to work.',
 stats:{LCP:'First frame of video',INP:'Controls respond immediately',CLS:'Player aspect reserved',bundle:'Player is its own chunk',offline:'Not required'},
 reqs:['The player fetches segments from a CDN in front of a Video Streaming origin','A BFF aggregates watch metadata, comments, and the watch-next rail so they can load after the player','Search via a Search Service','Auth for likes, history, and restricted videos','Image CDN for posters and avatars','Analytics for QoE (startup, rebuffering)'],
 allow:['cdn','browser-client','client-cache','cdn','image-cdn','bff','auth-service','analytics','search-service','video-streaming'],required:['browser-client','video-streaming','cdn','bff','search-service','auth-service','image-cdn','analytics'],
 rules:['fEntry','fVideo','fBff','fSearch','fAssets','fAuth','conn'],
 learn:{concepts:['fsd-02-02','fsd-08-05','fsd-01-14'],links:[]},
 model:'Browser → CDN → Video Streaming origin (ABR manifests and segments). The BFF is a separate path for metadata, comments, and rails, loaded after (or streamed around) the player. Image CDN for posters. Search Service for query. Auth Service for restricted playback and history. Analytics samples startup and rebuffering. The player is code-split so comments cannot block first frame.'}),

F('fa2',{tips:["Profiles are part of the cache key: edge functions must keep continue-watching from crossing profiles.","Artwork comes from an image CDN; preload only the hero.","Use feature flags for experiments on rows and layouts, and virtualize long rows."],tier:'Advanced',title:'Netflix-style Browse',theme:'media',
 brief:'Rows of titles, profiles with isolated continue-watching, resume playback, and a My List. Browsing has to feel instant on a TV and a phone. Personalized rows must not leak across profiles, and video itself is CDN-backed with adaptive bitrate.',
 stats:{LCP:'Hero art < 2.5 s',INP:'Row scroll stays smooth',CLS:'Posters reserved',bundle:'Edge-personalize with care',offline:'Downloads are out of scope'},
 reqs:['CDN + Image CDN for posters and a Video Streaming origin behind the CDN','Edge functions for lightweight routing or profile-aware cache keys','A BFF for catalog, My List, and continue-watching','Auth — and cache keys — isolated per profile','A State Store for the open profile and My List','Analytics / feature flags for rows and experiments'],
 allow:['cdn','browser-client','state-store','cdn','image-cdn','edge-functions','bff','auth-service','feature-flags','analytics','video-streaming'],required:['browser-client','cdn','image-cdn','video-streaming','edge-functions','bff','auth-service','state-store','analytics','feature-flags'],
 rules:['fEntry','fVideo','fAssets','fCdnOrigin','fBff','fAuth','fState','conn'],
 learn:{concepts:['fsd-01-09','fsd-03-13','fsd-03-14'],links:[]},
 model:'Browser → CDN / Image CDN → Video Streaming and poster origin. Edge Functions pick a profile-aware cache key so continue-watching never crosses profiles. Browser → BFF → catalog and list services; Browser → Auth Service; Browser → State Store; Feature Flags and Analytics for row experiments. The watch page reuses the same video path as a dedicated streaming design.'}),

F('fa3',{tips:["Start playback first; load metadata and resume position after the player starts.","Every segment comes from the CDN, even when edge functions sign or gate URLs.","Entitlements and license tokens come from the auth service."],tier:'Advanced',title:'Video Streaming Platform',theme:'media',
 brief:'You are designing the playback stack itself: play, pause, seek, captions, quality, adaptive bitrate, a catalog or watch-next rail, and optional resume. The rest of the page must not stall the player. Segments come from a CDN, never from origin on every request.',
 stats:{LCP:'Time to first frame',INP:'Seek and quality switches are local',CLS:'Player aspect reserved',bundle:'Player chunk + captions',offline:'Not required'},
 reqs:['Browser → CDN → Video Streaming origin for manifests and segments','Image CDN for catalog art','A BFF for the catalog / watch-next rail and resume position','Auth for entitlements and licenses','Analytics for startup and rebuffering','Edge functions can sign or route, but must not become the segment origin'],
 allow:['cdn','browser-client','cdn','image-cdn','edge-functions','bff','auth-service','analytics','video-streaming'],required:['browser-client','video-streaming','cdn','image-cdn','bff','auth-service','analytics','edge-functions'],
 rules:['fEntry','fVideo','fAssets','fBff','fAuth','conn'],
 learn:{concepts:['fsd-08-12','fsd-02-01','fsd-08-05'],links:[]},
 model:'Player: Browser → CDN → Video Streaming origin (ABR). Catalog art: Image CDN. Metadata and resume: Browser → BFF, after the player has started. Auth Service issues entitlements / license tokens. Edge Functions may gate or sign, but every segment still comes from the CDN. Analytics records QoE. Captions and keyboard controls ship with the player chunk.'}),

F('fa4',{tips:["Typing applies locally first (state store with an OT or CRDT log), then syncs over a WebSocket.","Cursors and presence are ephemeral; keep them in a presence service, not the document.","A service worker and client cache replay edits after a gap or an offline period."],tier:'Advanced',title:'Collaborative Docs',theme:'realtime',
 brief:'Several people are in one document. Typing must feel local even when the network is slow, concurrent edits have to converge, carets and presence are visible, comments and sharing exist, and a brief disconnect or a crashed tab cannot eat the last sentence. Undo still has to make sense with more than one editor.',
 stats:{LCP:'Shell + first page < 2.5 s',INP:'Local typing never waits on the socket',CLS:'n/a',bundle:'Editor off the critical chatter',offline:'Service Worker + catch-up'},
 reqs:['A WebSocket for ops and a Presence Service for carets (not mixed into the document log)','A State Store for the document, undo, and pending ops','Service Worker + Client Cache so a short disconnect can replay','Auth — permission checks are enforced on the server, not only hidden in the UI','A BFF for load, comments, and share links; snapshots can live in Object Storage'],
 allow:['browser-client','service-worker','state-store','client-cache','bff','websocket-server','presence-service','auth-service','object-storage'],required:['browser-client','websocket-server','presence-service','state-store','auth-service','service-worker','client-cache','bff','object-storage'],
 rules:['fEntry','fWS','fPresence','fState','fAuth','fSW','fBff','conn'],
 learn:{concepts:['fsd-04-13','fsd-04-14','fsd-07-14'],links:[]},
 model:'Browser → State Store for local typing, undo, and an OT/CRDT log; Browser → WebSocket Server → Presence Service for carets (ephemeral). Browser → Service Worker → Client Cache for replay after a gap. Browser → Auth Service and BFF for load, comments, and share links; snapshots in Object Storage. The server still enforces who can edit. Late joiners get a snapshot plus recent ops.'}),

F('fa5',{tips:["Move spatial indexing, culling and stroke processing into a Web Worker.","Operations and cursors flow over a WebSocket; cursors are ephemeral presence.","Compact snapshots into object storage behind a CDN so late joiners load fast."],tier:'Advanced',title:'Collaborative Whiteboard',theme:'realtime',
 brief:'A shared canvas with drawing tools, live cursors, concurrent edits that converge, late joiners who see the current board, and a way to reload it tomorrow. Local drawing has to stay smooth under latency, and a board with thousands of strokes cannot live as one giant DOM tree. Authz decides who can view or edit.',
 stats:{LCP:'Empty board shell < 2.5 s',INP:'Local stroke is immediate',CLS:'n/a',bundle:'Canvas / WebGL + a worker',offline:'Reconnect + snapshot'},
 reqs:['WebSocket + Presence Service for ops and live cursors (cursors are not document ops)','A State Store for the board and pending strokes','A Web Worker or off-main-thread path so hit-testing and spatial indexes do not block drawing','Auth for view / edit links','CDN + Object Storage for snapshots and exported images'],
 allow:['cdn','browser-client','state-store','web-worker','cdn','websocket-server','presence-service','auth-service','object-storage'],required:['browser-client','websocket-server','presence-service','state-store','auth-service','object-storage','cdn','web-worker'],
 rules:['fEntry','fWS','fPresence','fState','fAuth','fWorker','fAssets','fCdnOrigin','conn'],
 learn:{concepts:['fsd-04-13','fsd-02-14','fsd-07-11'],links:[]},
 model:'Browser → State Store and Web Worker (spatial index, culling, stroke crunching); Browser → WebSocket Server → Presence Service for ops and ephemeral cursors. Snapshots compact into Object Storage and are read from a CDN for late joiners. Auth Service gates view and edit links. Reconnect replays ops from a seq / snapshot. Render on canvas or WebGL, not a DOM node per stroke.'})
];

// Reference graphs used by e2e (and as a sanity check). Coordinates are generous so ports are not under the side panel.
const FRONTEND_SOLUTIONS={
 fb1:{nodes:[['browser-client',60,200],['bff',360,200],['state-store',60,400],['client-cache',360,400],['image-cdn',660,200]],edges:[[1,2],[1,3],[1,4],[2,5],[1,5]]},
 fb2:{nodes:[['browser-client',60,180],['auth-service',60,380],['upload-service',360,180],['object-storage',660,180],['cdn',660,380]],edges:[[1,2],[1,3],[3,4],[1,5],[5,4]]},
 fb3:{nodes:[['browser-client',60,200],['notification-service',360,80],['websocket-server',360,220],['auth-service',360,380],['service-worker',60,400],['client-cache',360,500]],edges:[[1,2],[1,3],[3,2],[1,4],[1,5],[5,6]]},
 fb4:{nodes:[['browser-client',60,200],['bff',360,200],['search-service',660,200],['client-cache',360,400]],edges:[[1,2],[2,3],[1,4]]},
 fb5:{nodes:[['browser-client',60,200],['websocket-server',360,200],['presence-service',660,200],['auth-service',360,400],['state-store',60,400]],edges:[[1,2],[2,3],[1,4],[1,5]]},
 fi1:{nodes:[['browser-client',40,200],['bff',300,120],['auth-service',560,40],['analytics',560,140],['image-cdn',300,320],['cdn',560,320],['state-store',40,400],['client-cache',300,460]],edges:[[1,2],[2,3],[1,5],[1,6],[6,5],[1,7],[1,8],[1,4]]},
 fi2:{nodes:[['browser-client',40,220],['bff',280,80],['search-service',540,40],['notification-service',540,140],['websocket-server',280,280],['cdn',540,260],['image-cdn',540,360],['state-store',40,420],['client-cache',280,420],['auth-service',540,460]],edges:[[1,2],[2,3],[2,4],[1,5],[5,4],[1,6],[1,7],[6,7],[1,8],[1,9],[1,10]]},
 fi3:{nodes:[['browser-client',40,200],['bff',260,80],['rest-api',500,40],['state-store',40,380],['websocket-server',260,240],['presence-service',500,240],['service-worker',40,520],['client-cache',260,520],['auth-service',500,380],['upload-service',500,140],['object-storage',740,140],['cdn',740,280]],edges:[[1,2],[2,3],[1,4],[1,5],[5,6],[1,7],[7,8],[1,9],[1,10],[10,11],[1,12],[12,11]]},
 fi4:{nodes:[['browser-client',60,200],['bff',360,200],['sse-endpoint',660,200],['web-worker',60,400],['auth-service',360,400]],edges:[[1,2],[2,3],[2,5],[1,3],[1,4],[1,5]]},
 fi5:{nodes:[['browser-client',40,200],['cdn',260,80],['image-cdn',500,80],['origin-cache',740,80],['edge-functions',260,220],['bff',260,360],['search-service',500,300],['auth-service',500,400],['state-store',40,400]],edges:[[1,2],[2,3],[2,4],[1,5],[1,6],[6,7],[6,8],[1,7],[1,8],[1,9],[1,3]]},
 fa1:{nodes:[['browser-client',40,220],['cdn',280,80],['video-streaming',540,80],['image-cdn',540,180],['bff',280,300],['search-service',540,300],['auth-service',540,400],['analytics',280,440],['client-cache',40,440]],edges:[[1,2],[2,3],[1,4],[1,5],[5,6],[1,6],[1,7],[1,8],[1,9]]},
 fa2:{nodes:[['browser-client',40,200],['cdn',260,60],['video-streaming',520,40],['image-cdn',520,140],['edge-functions',260,200],['bff',260,340],['auth-service',520,280],['state-store',40,400],['analytics',520,380],['feature-flags',260,460]],edges:[[1,2],[2,3],[2,4],[1,5],[1,6],[1,7],[6,7],[1,8],[1,9],[1,10]]},
 fa3:{nodes:[['browser-client',40,200],['cdn',280,80],['video-streaming',540,80],['image-cdn',540,200],['bff',280,300],['auth-service',540,320],['analytics',280,440],['edge-functions',40,400]],edges:[[1,2],[2,3],[1,4],[1,5],[5,6],[1,6],[1,7],[1,8]]},
 fa4:{nodes:[['browser-client',40,200],['websocket-server',280,80],['presence-service',540,80],['state-store',40,380],['auth-service',280,240],['service-worker',40,520],['client-cache',280,520],['bff',280,360],['object-storage',540,360]],edges:[[1,2],[2,3],[1,4],[1,5],[1,6],[6,7],[1,8],[8,9],[1,9]]},
 fa5:{nodes:[['browser-client',40,200],['websocket-server',280,80],['presence-service',540,80],['state-store',40,380],['auth-service',280,260],['web-worker',40,520],['object-storage',540,260],['cdn',540,400]],edges:[[1,2],[2,3],[1,4],[1,5],[1,6],[1,8],[8,7]]}
};
