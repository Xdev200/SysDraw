const BACKEND_C={
client:['🖥️','Client/Browser','The end user\'s web browser issuing HTTP requests.','Entry point of every design.','You don\'t control it: assume slow networks, caching headers matter.'],
mobile:['📱','Mobile App','Native app client talking to your APIs.','When users are on phones; often needs push notifications & offline sync.','App versions linger — APIs must stay backward compatible.'],
dns:['🌐','DNS','Resolves domain names to IPs; can do geo/latency routing.','Always exists; use GeoDNS for multi-region.','TTL caching slows failover.'],
cdn:['🛰️','CDN','Edge caches close to users serving static assets and video.','Static files, images, video, global audiences.','Cost per GB; cache invalidation is hard; dynamic content benefits less.'],
lb:['⚖️','Load Balancer','Distributes traffic across multiple servers, health-checks them.','Whenever you have >1 server instance; enables horizontal scaling.','Itself must be redundant; L4 is faster, L7 smarter.'],
gw:['🚪','API Gateway','Single entry for APIs: routing, auth, throttling, aggregation.','Microservice architectures, public APIs.','Extra hop latency; can become a bottleneck/God service.'],
server:['🧩','Web/App Server','Runs your application logic; keep it stateless.','Core of most designs.','Stateful servers are hard to scale — push state to cache/DB.'],
micro:['🔷','Microservice','Independently deployable service owning one domain.','Large teams, independent scaling needs.','Network complexity, distributed transactions, ops overhead.'],
cache:['⚡','Cache (Redis)','In-memory key-value store, sub-ms reads.','Read-heavy workloads, sessions, counters, leaderboards.','Staleness, invalidation, memory cost; cache stampedes.'],
sql:['🗄️','SQL DB','Relational DB (Postgres/MySQL) with ACID transactions & joins.','Structured data needing consistency.','Vertical scaling limits; sharding is painful.'],
nosql:['🍃','NoSQL DB','Key-value / wide-column / document store (Cassandra, DynamoDB).','Massive write throughput, flexible schema, horizontal scale.','Weaker consistency, limited queries/joins.'],
replica:['📑','Read Replica','Async copy of a primary DB serving reads.','Read-heavy workloads.','Replication lag → stale reads.'],
queue:['📨','Message Queue (Kafka)','Durable log/queue decoupling producers and consumers.','Async work, fan-out, buffering spikes, event streaming.','Eventual consistency; ordering and exactly-once are tricky.'],
s3:['🪣','Object Storage (S3)','Cheap, durable blob storage.','Images, video, backups, large files.','Higher latency than disk; not for small transactional data.'],
search:['🔍','Search (Elasticsearch)','Inverted-index full-text search engine.','Text search, autocomplete, log analytics.','Not a primary DB; indexing lag; cluster ops heavy.'],
worker:['⚙️','Worker','Background process consuming jobs from a queue.','Transcoding, emails, fan-out, heavy compute.','Needs retries, idempotency, dead-letter queues.'],
rl:['🚦','Rate Limiter','Caps requests per client (token bucket / sliding window).','Public APIs, abuse protection.','Distributed counting needs shared store (Redis); false positives.'],
auth:['🔐','Auth Service','Issues/validates identities and tokens (OAuth, JWT).','Any system with user accounts.','Central point of failure; token revocation trade-offs.'],
mon:['📈','Monitoring','Metrics, logs, traces, alerting (Prometheus/Grafana).','Every production system.','Cardinality costs; alert fatigue.']};

let C=BACKEND_C;
