// Minimal static server that mimics the Vercel deploy: serves the repo root, applies vercel.json headers per `source`,
// and returns 404 for paths excluded by .vercelignore (gitignore syntax: later rules win, `!rule` re-includes).
// Usage: node serve.js [port] [--compress]   (--compress gzips/brotlis text like the CDN does, for transfer-size runs)
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.resolve(__dirname,'../..');const cfg=JSON.parse(fs.readFileSync(path.join(ROOT,'vercel.json'),'utf8'));
const rules=fs.readFileSync(path.join(ROOT,'.vercelignore'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
// one gitignore-style rule → test(relPath). Handles `dir/`, `*.ext`, `name`, `dir/file`, and `**`-free globs.
function ruleTest(r){const dir=r.endsWith('/');let p=dir?r.slice(0,-1):r;const anch=p.includes('/');p=p.replace(/^\//,'');
 const re=new RegExp('^'+(anch?'':'(?:.*/)?')+p.split('*').map(s=>s.replace(/[.+^${}()|[\]\\]/g,'\\$&')).join('[^/]*')+(dir?'/.*':'(?:/.*)?')+'$');return rel=>re.test(rel)}
const compiled=rules.map(r=>{const neg=r.startsWith('!');return{neg,test:ruleTest(neg?r.slice(1):r)}});
const ignored=rel=>{let x=false;for(const c of compiled)if(c.test(rel))x=!c.neg;return x};
// Vercel `source` patterns: path-to-regexp style; we support the forms used here: `/(.*)`, `/js/(.*)`, `/x.html`
const srcRe=s=>new RegExp('^'+s.split('(.*)').map(x=>x.replace(/[.+?^${}|[\]\\]/g,'\\$&')).join('(.*)')+'$');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.woff2':'font/woff2','.woff':'font/woff'};
function start(port=0,opts={}){return new Promise(res=>{const s=http.createServer((req,rsp)=>{const url=decodeURIComponent(req.url.split('?')[0]);let rel=url.replace(/^\/+/,'');if(rel==''||rel.endsWith('/'))rel+='index.html';
  const f=path.join(ROOT,rel);const hs={};for(const h of cfg.headers)if(srcRe(h.source).test(url))for(const k of h.headers)hs[k.key]=k.value;Object.entries(hs).forEach(([k,v])=>rsp.setHeader(k,v));
  if(!f.startsWith(ROOT)||ignored(rel)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){rsp.statusCode=404;rsp.end('not found');return}
  const type=TYPES[path.extname(f)]||'application/octet-stream';rsp.setHeader('Content-Type',type);
  if(!hs['Cache-Control'])rsp.setHeader('Cache-Control','public, max-age=0, must-revalidate');
  const st=fs.statSync(f),etag='"'+st.size.toString(16)+'-'+Math.round(st.mtimeMs).toString(16)+'"';rsp.setHeader('ETag',etag);
  if(req.headers['if-none-match']===etag){rsp.statusCode=304;rsp.end();return}
  const ae=req.headers['accept-encoding']||'';const body=fs.readFileSync(f);
  if(opts.compress&&/^(text|application)\//.test(type)&&/br|gzip/.test(ae)){const br=/br/.test(ae);rsp.setHeader('Content-Encoding',br?'br':'gzip');rsp.setHeader('Vary','Accept-Encoding');rsp.end(br?zlib.brotliCompressSync(body):zlib.gzipSync(body));return}
  rsp.end(body)}).listen(port,()=>res(s))})}
if(require.main===module){const a=process.argv.slice(2);start(+a.find(x=>/^\d+$/.test(x))||3000,{compress:a.includes('--compress')}).then(s=>console.log('http://localhost:'+s.address().port))}
module.exports={start,ignored};
