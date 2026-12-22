// Static guard for the SEO files: canonical host, OG/Twitter tags, robots.txt, sitemap.xml, og.png, and .vercelignore re-includes.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>path.join(__dirname,'..',p),HOST='https://sysdraw-pink.vercel.app';
const html=fs.readFileSync(R('index.html'),'utf8');const tag=(k,v)=>{const m=new RegExp('<meta (?:property|name)="'+k+'" content="([^"]*)"').exec(html);return m&&m[1]};
test('index.html carries canonical, Open Graph and Twitter tags that agree with the title and description',()=>{
 assert.ok(html.includes('<link rel="canonical" href="'+HOST+'/">'));
 const title=/<title>([^<]*)<\/title>/.exec(html)[1],desc=/<meta name="description" content="([^"]*)"/.exec(html)[1];
 assert.strictEqual(tag('og:title'),title);assert.strictEqual(tag('twitter:title'),title);assert.strictEqual(tag('og:description'),desc);assert.strictEqual(tag('twitter:description'),desc);
 assert.strictEqual(tag('og:type'),'website');assert.strictEqual(tag('og:url'),HOST+'/');assert.strictEqual(tag('og:image'),HOST+'/og.png');assert.strictEqual(tag('twitter:image'),HOST+'/og.png');
 assert.strictEqual(tag('twitter:card'),'summary_large_image');assert.strictEqual(tag('og:image:width'),'1200');assert.strictEqual(tag('og:image:height'),'630');assert.ok(tag('og:image:alt').length>20)});
test('no third-party or real-person names in the social copy',()=>{const copy=[...html.matchAll(/<meta (?:property|name)="(?:og|twitter):[^"]*" content="([^"]*)"/g)].map(m=>m[1]).join(' ');
 assert.ok(!/\b(zomato|swiggy|flipkart|amazon|paytm|google|netflix|irctc|whatsapp|instagram|youtube|facebook|linkedin)\b/i.test(copy))});
test('robots.txt allows crawling and points at the sitemap',()=>{const r=fs.readFileSync(R('robots.txt'),'utf8');assert.match(r,/^User-agent: \*$/m);assert.match(r,/^Allow: \/$/m);assert.ok(!/^Disallow:\s*\S/m.test(r));assert.match(r,new RegExp('^Sitemap: '+HOST+'/sitemap.xml$','m'))});
// Day 5: /learn/, /learn/<id>/ and /learn/<id>/story/ are directories served as index.html.
test('sitemap.xml lists only real, canonical URLs',()=>{const x=fs.readFileSync(R('sitemap.xml'),'utf8');const locs=[...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.ok(locs.length>=1);
 for(const l of locs){assert.ok(l.startsWith(HOST+'/'),l);let rel=l.slice(HOST.length+1);if(rel.endsWith('/'))rel+='index.html';assert.ok(rel===''||fs.existsSync(R(rel)),'listed URL exists in the repo: '+l)}});
test('og.png is 1200x630 and small',()=>{const b=fs.readFileSync(R('og.png'));assert.strictEqual(b.readUInt32BE(16),1200);assert.strictEqual(b.readUInt32BE(20),630);assert.ok(b.length<300*1024)});
test('.vercelignore keeps og.png, robots.txt and sitemap.xml deployable and everything else as before',()=>{const {ignored}=require('./e2e/serve.js');
 for(const f of ['og.png','robots.txt','sitemap.xml','index.html','data/story-index.js','data/stories.js'])assert.ok(!ignored(f),f+' must deploy');
 for(const f of ['icons.png','onboarding.png','ebook-preview-cover.png','tests/e2e/lib.js','scripts/og.html','audit/00-summary.md','data/stories.json'])assert.ok(ignored(f),f+' must stay excluded')});
