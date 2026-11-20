// Minimal static server that mimics the Vercel deploy: serves the repo root, applies vercel.json headers,
// and returns 404 for paths excluded by .vercelignore. Usage: node serve.js [port]
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');const cfg=JSON.parse(fs.readFileSync(path.join(ROOT,'vercel.json'),'utf8'));
const ignore=fs.readFileSync(path.join(ROOT,'.vercelignore'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
const ignored=rel=>ignore.some(p=>p.endsWith('/')?rel.startsWith(p):p.startsWith('*.')?rel.endsWith(p.slice(1)):rel==p);
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const headers=[].concat(...cfg.headers.map(h=>h.headers));
function start(port=0){return new Promise(res=>{const s=http.createServer((req,rsp)=>{let rel=decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'');if(rel==''||rel.endsWith('/'))rel+='index.html';
  const f=path.join(ROOT,rel);headers.forEach(h=>rsp.setHeader(h.key,h.value));
  if(!f.startsWith(ROOT)||ignored(rel)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){rsp.statusCode=404;rsp.end('not found');return}
  rsp.setHeader('Content-Type',TYPES[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rsp)}).listen(port,()=>res(s))})}
if(require.main===module)start(+process.argv[2]||3000).then(s=>console.log('http://localhost:'+s.address().port));
module.exports={start};
