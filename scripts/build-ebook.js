#!/usr/bin/env node
/**
 * Build ebook/SysDraw-Learning-Guide.pdf from the SysDraw learning data.
 * Source of truth: data/*.json plus campaign scenario files. No copied prose.
 *
 *   node scripts/build-ebook.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const {checkSnippets}=require('./lib/snippet-check.js');
const { scan, tocNumbers, titleOnPage, pageTexts, contentLines, gaps, thinPages } = require('./lib/ebook-checks');
const { storyDiagramSVG } = require('../js/story-diagram.js');

const ROOT = path.resolve(__dirname, '..');
const EBOOK_DIR = path.join(ROOT, 'ebook');
const BUILD_DIR = path.join(EBOOK_DIR, 'build');
const OUT_PDF = path.join(EBOOK_DIR, 'SysDraw-Learning-Guide.pdf');
const PUPPETEER = path.join(ROOT, 'tests/e2e/node_modules/puppeteer-core');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const SOLUTIONS = path.join(ROOT, 'tests/e2e/solutions.js');

const TRIM = { w: '6in', h: '9in' };
const MARGIN = { top: '0.72in', bottom: '0.68in', left: '0.68in', right: '0.62in' };
const FORBIDDEN = [/shubham/i, /codersoni/i, /code[_\s-]?baithak/i];

const BACKEND_GROUPS = [
  ['foundations', 'Foundations'],
  ['networking', 'Networking'],
  ['data-storage', 'Data storage'],
  ['scaling-reliability', 'Scaling & reliability'],
  ['distributed-systems', 'Distributed systems'],
  ['architecture-patterns', 'Architecture patterns']
];

function fontUrl(p) {
  return 'file://' + encodeURI(p).replace(/#/g, '%23');
}
const FONT = {
  serifReg: fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/SourceSerifPro-Regular.ttf'),
  serifIt:  fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/SourceSerifPro-It.ttf'),
  serifSb:  fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/SourceSerifPro-Semibold.ttf'),
  serifBd:  fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Serif Pro/SourceSerifPro-Bold.ttf'),
  sansReg:  fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Sans Pro/SourceSansPro-Regular.ttf'),
  sansIt:   fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Sans Pro/SourceSansPro-It.ttf'),
  sansSb:   fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Sans Pro/SourceSansPro-Semibold.ttf'),
  sansBd:   fontUrl('/usr/share/fonts/truetype/sand-box/custom/Source Sans Pro/SourceSansPro-Bold.ttf'),
  display:  fontUrl('/usr/share/fonts/truetype/sand-box/google/Fraunces/Fraunces-VariableFont_SOFT,WONK,opsz,wght.ttf'),
  displayIt:fontUrl('/usr/share/fonts/truetype/sand-box/google/Fraunces/Fraunces-Italic-VariableFont_SOFT,WONK,opsz,wght.ttf')
};

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}
// The build stamp names the commit that holds the sources this PDF was built from. Release flow: commit the
// sources, then build (EBOOK_SHA can name the same commit on the published remote, whose hash differs after the
// tarball sync), then commit the PDF. A build from uncommitted sources is stamped '<sha>+local'.
function gitShort() {
  try {
    const sha=process.env.EBOOK_SHA||execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
    const dirty=execFileSync('git',['-C',ROOT,'status','--porcelain','--','.',':(exclude)ebook',':(exclude)*.png'],{encoding:'utf8'}).trim();
    return dirty?sha+'+local':sha;
  } catch { return 'unknown'; }
}
function editionDate(d = new Date()) {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function inlineBold(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function css() {
  const raw = fs.readFileSync(path.join(__dirname, 'ebook-styles.css'), 'utf8');
  return raw
    .replaceAll('__SERIF_REG__', FONT.serifReg)
    .replaceAll('__SERIF_IT__', FONT.serifIt)
    .replaceAll('__SERIF_SB__', FONT.serifSb)
    .replaceAll('__SERIF_BD__', FONT.serifBd)
    .replaceAll('__SANS_REG__', FONT.sansReg)
    .replaceAll('__SANS_IT__', FONT.sansIt)
    .replaceAll('__SANS_SB__', FONT.sansSb)
    .replaceAll('__SANS_BD__', FONT.sansBd)
    .replaceAll('__DISP_IT__', FONT.displayIt)
    .replaceAll('__DISP__', FONT.display);
}

function loadCampaign() {
  const ctx = { console };
  vm.createContext(ctx);
  const tail = `;
    this.BACKEND_C=BACKEND_C; this.FRONTEND_C=FRONTEND_C;
    this.BACKEND_SCENARIOS=BACKEND_SCENARIOS; this.FRONTEND_SCENARIOS=FRONTEND_SCENARIOS;
    this.FRONTEND_SOLUTIONS=FRONTEND_SOLUTIONS; this.RL=RL;
  `;
  const src = [
    fs.readFileSync(path.join(ROOT, 'js/components.js'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'js/frontend-components.js'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'js/scenarios.js'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'js/frontend-scenarios.js'), 'utf8'),
    tail
  ].join('\n');
  vm.runInContext(src, ctx, { timeout: 15000, filename: 'campaign.js' });
  let backendSolutions = {};
  try { backendSolutions = require(SOLUTIONS); } catch (e) { /* optional */ }
  return {
    BACKEND_C: ctx.BACKEND_C, FRONTEND_C: ctx.FRONTEND_C,
    backend: ctx.BACKEND_SCENARIOS, frontend: ctx.FRONTEND_SCENARIOS,
    feSolutions: ctx.FRONTEND_SOLUTIONS, beSolutions: backendSolutions, RL: ctx.RL
  };
}

function compName(id, Cmaps) {
  const c = (Cmaps.BACKEND_C && Cmaps.BACKEND_C[id]) || (Cmaps.FRONTEND_C && Cmaps.FRONTEND_C[id]);
  if (c && c[1]) return String(c[1]).replace(/ \(.+\)$/, '');
  return id;
}
function topicTitle(id, byId) {
  return (byId.get(id) || {}).title || id;
}

const BE_LAYER = {
  client:0,mobile:0,dns:1,cdn:1,rl:2,lb:2,gw:2,server:3,micro:3,auth:3,
  queue:4,worker:4,cache:4,search:4,mon:4,sql:5,nosql:5,replica:5,s3:5
};
const FE_LAYER = {
  'browser-client':0,dns:1,'service-worker':1,'edge-functions':1,cdn:2,'image-cdn':2,
  bff:3,'api-gateway':3,'load-balancer':3,'reverse-proxy':3,
  'websocket-server':4,'sse-endpoint':4,'auth-service':4,'identity-provider':4,
  'rest-api':5,'graphql-layer':5,'search-service':5,'notification-service':5,
  'upload-service':5,'presence-service':5,'video-streaming':5,
  'state-store':6,'client-cache':6,'origin-cache':6,'web-worker':6,'feature-flags':6,analytics:6,
  'object-storage':7
};
function layerOf(t){ return t in BE_LAYER ? BE_LAYER[t] : (t in FE_LAYER ? FE_LAYER[t] : 3); }
function nodeFill(t) {
  const client = new Set(['client','mobile','browser-client']);
  const edge = new Set(['dns','cdn','lb','gw','image-cdn','bff','api-gateway','load-balancer','reverse-proxy','edge-functions']);
  const data = new Set(['sql','nosql','replica','s3','cache','search','object-storage','client-cache','origin-cache','state-store']);
  const sec = new Set(['auth','auth-service','identity-provider','rl']);
  if (client.has(t)) return { fill:'#E9A08A', ink:'#111' };
  if (sec.has(t)) return { fill:'#D9663E', ink:'#fff' };
  if (edge.has(t)) return { fill:'#2343D8', ink:'#fff' };
  if (data.has(t)) return { fill:'#44D98A', ink:'#111' };
  return { fill:'#F1DBB5', ink:'#111' };
}
function rectExit(r, tx, ty) {
  const cx = r.x + r.w/2, cy = r.y + r.h/2;
  const dx = tx-cx, dy = ty-cy;
  if (dx===0 && dy===0) return {x:cx,y:cy};
  const hx=r.w/2, hy=r.h/2;
  const sx = dx===0 ? Infinity : hx/Math.abs(dx);
  const sy = dy===0 ? Infinity : hy/Math.abs(dy);
  const t = Math.min(sx,sy);
  return {x:cx+dx*t, y:cy+dy*t};
}
function normalizeGraph(raw, kind) {
  if (!raw) return null;
  if (kind==='start' && raw.nodes && raw.edges) {
    return { nodes: raw.nodes.map(n=>({id:n.id,t:n.t,x:n.x,y:n.y})), edges: raw.edges.map(e=>({a:e.a,b:e.b})) };
  }
  if (kind==='fe' && raw.nodes && raw.edges) {
    return { nodes: raw.nodes.map((n,i)=>({id:i+1,t:n[0],x:n[1],y:n[2]})), edges: raw.edges.map(([a,b])=>({a,b})) };
  }
  if (kind==='be' && Array.isArray(raw) && raw.length===2) {
    const [types, edges] = raw;
    return { nodes: types.map((t,i)=>({id:i+1,t})), edges: edges.map(([a,b])=>({a,b})) };
  }
  if (kind==='blocks' && Array.isArray(raw)) {
    return { nodes: raw.map((t,i)=>({id:i+1,t})), edges: raw.slice(1).map((_,i)=>({a:i+1,b:i+2})) };
  }
  return null;
}
function autoLayout(graph) {
  if (!graph.nodes.some(n => n.x==null)) return graph;
  const groups = new Map();
  for (const n of graph.nodes) {
    const L = layerOf(n.t);
    if (!groups.has(L)) groups.set(L, []);
    groups.get(L).push(n);
  }
  const layers = [...groups.keys()].sort((a,b)=>a-b);
  const nw=86, nh=32, gx=28, gy=16, pad=8;
  const maxCount = Math.max(...layers.map(L => groups.get(L).length));
  const totalH = maxCount*nh + (maxCount-1)*gy;
  layers.forEach((L, li) => {
    const col = groups.get(L);
    const colH = col.length*nh + (col.length-1)*gy;
    const y0 = pad + (totalH-colH)/2;
    col.forEach((n,i) => { n.x=pad+li*(nw+gx); n.y=y0+i*(nh+gy); n.w=nw; n.h=nh; });
  });
  return graph;
}
function layoutWithCoords(graph) {
  const minX = Math.min(...graph.nodes.map(n=>n.x));
  const minY = Math.min(...graph.nodes.map(n=>n.y));
  const nw=86, nh=32;
  for (const n of graph.nodes) { n.x-=minX; n.y-=minY; n.w=nw; n.h=nh; }
  const maxX = Math.max(...graph.nodes.map(n=>n.x+n.w));
  const maxY = Math.max(...graph.nodes.map(n=>n.y+n.h));
  const s = Math.min(1, 460/Math.max(maxX,1), 280/Math.max(maxY,1));
  if (s < 0.999) {
    for (const n of graph.nodes) { n.x*=s; n.y*=s; n.w*=s; n.h=Math.max(26, n.h*Math.max(s,0.75)); }
  }
  return graph;
}
function renderDiagram(raw, kind, Cmaps, caption) {
  let g = normalizeGraph(raw, kind);
  if (!g || !g.nodes.length) return '';
  const hasCoords = g.nodes.every(n => n.x!=null && n.y!=null);
  g = hasCoords ? layoutWithCoords(g) : autoLayout(g);
  // Labels keep their font size when a big canvas is scaled down, so widen any node whose label would spill out of
  // its pill (it used to clip "WebSocket Server", "Browser / Client"), keeping the node's centre.
  const fsOf=l=>l.length>16?7.5:l.length>12?8:8.5;
  for (const n of g.nodes) { const l=compName(n.t,Cmaps), need=l.length*fsOf(l)*0.56+12; if (n.w<need) { const cx=n.x+n.w/2; n.w=need; n.x=cx-need/2; } }
  const shiftX=Math.min(0,...g.nodes.map(n=>n.x)); if (shiftX<0) for (const n of g.nodes) n.x-=shiftX;
  const pad=10;
  const maxX = Math.max(...g.nodes.map(n=>n.x+(n.w||86))) + pad;
  const maxY = Math.max(...g.nodes.map(n=>n.y+(n.h||32))) + pad;
  const byId = new Map(g.nodes.map(n=>[n.id,n]));
  const arrows = g.edges.map(e => {
    const a=byId.get(e.a), b=byId.get(e.b);
    if (!a||!b) return '';
    const ac={x:a.x+a.w/2,y:a.y+a.h/2}, bc={x:b.x+b.w/2,y:b.y+b.h/2};
    const p1=rectExit(a,bc.x,bc.y), p2=rectExit(b,ac.x,ac.y);
    return `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" />`;
  }).join('');
  const boxes = g.nodes.map(n => {
    const {fill,ink}=nodeFill(n.t);
    const label=esc(compName(n.t,Cmaps));
    const fs=fsOf(compName(n.t,Cmaps));
    const rx=Math.min(14, n.h*0.45);
    return `<g>
      <rect x="${n.x+2}" y="${n.y+2}" width="${n.w}" height="${n.h}" rx="${rx}" ry="${rx}" fill="#111"/>
      <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" ry="${rx}" fill="${fill}" stroke="#111" stroke-width="1.6"/>
      <text x="${n.x+n.w/2}" y="${n.y+n.h/2+3}" text-anchor="middle" fill="${ink}" font-size="${fs}" font-family="Source Sans Pro, sans-serif" font-weight="600">${label}</text>
    </g>`;
  }).join('');
  return `<figure class="diagram">
    <svg viewBox="0 0 ${maxX.toFixed(1)} ${maxY.toFixed(1)}" width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(caption||'Reference architecture')}">
      <defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#111"/></marker></defs>
      ${arrows?`<g class="arrows" stroke="#111" stroke-width="1.4" fill="none" marker-end="url(#arr)">${arrows}</g>`:''}
      ${boxes}
    </svg>
    ${caption?`<figcaption>${esc(caption)}</figcaption>`:''}
  </figure>`;
}


function woodGrain(id) {
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="240" height="120">
    <rect width="240" height="120" fill="#F1DBB5"/>
    <g fill="none" stroke="#D9BC8A" stroke-width="1.2" opacity=".7">
      <path d="M0 14C60 6 90 26 150 16S220 8 240 14"/>
      <path d="M0 40C40 32 100 50 160 40S210 30 240 40"/>
      <path d="M0 66C70 58 110 78 170 66S220 60 240 66"/>
      <path d="M0 92C50 86 90 102 150 92S215 84 240 92"/>
      <path d="M0 112C60 106 120 118 180 110S228 108 240 112"/>
    </g>
  </pattern>`;
}
function archTile(x,y,w,h,fill,label,ink='#111') {
  const r = Math.min(22, w*0.42);
  const lab = label ? `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="9" font-weight="700" fill="${ink}">${esc(label)}</text>` : '';
  return `<g>
    <rect x="${x+3}" y="${y+3}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="#111"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}" stroke="#111" stroke-width="2.2"/>
    ${lab}
  </g>`;
}
function coverArt(meta) {
  const {date,sha}=meta;
  return `<div class="page-bleed cover-root" id="cover">
    <div class="grid-bg"></div>
    <svg class="wave" style="top:70px" viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,50 C80,10 140,80 220,40 S360,0 450,50 560,90 600,40 L600,90 L0,90 Z" fill="#E9A08A" opacity=".35"/>
    </svg>
    <svg width="576" height="864" viewBox="0 0 576 864" style="position:absolute;inset:0;width:100%;height:100%">
      <defs>${woodGrain('wg')}</defs>
      ${archTile(36,36,64,76,'#E9A08A','')}
      ${archTile(108,28,72,88,'#F1DBB5','')}
      ${archTile(190,40,56,68,'#44D98A','')}
      ${archTile(418,32,60,74,'#2343D8','')}
      ${archTile(488,24,52,82,'#D9663E','')}
      <rect x="39" y="143" width="504" height="268" rx="28" fill="#111"/>
      <rect x="36" y="140" width="504" height="268" rx="28" fill="url(#wg)" stroke="#111" stroke-width="3"/>
      <text x="288" y="188" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" font-weight="700" letter-spacing="4" fill="#A8431F">A SYSDRAW LEARNING GUIDE</text>
      <text x="288" y="248" text-anchor="middle" font-family="Fraunces, serif" font-size="52" font-weight="600" fill="#111">SysDraw</text>
      <text x="288" y="292" text-anchor="middle" font-family="Fraunces, serif" font-size="22" font-weight="500" fill="#111">The System Design</text>
      <text x="288" y="324" text-anchor="middle" font-family="Fraunces, serif" font-size="22" font-weight="500" fill="#111">Learning Guide</text>
      <line x1="188" y1="348" x2="388" y2="348" stroke="#111" stroke-width="2"/>
      <text x="288" y="376" text-anchor="middle" font-family="Source Serif Pro, serif" font-size="12" font-style="italic" fill="#5a5146">Standard definitions, Hinglish stories, and practice problems</text>
      ${archTile(70,460,100,70,'#E9A08A','Client')}
      ${archTile(238,448,100,78,'#2343D8','Balancer','#fff')}
      ${archTile(406,436,90,72,'#F1DBB5','Server')}
      ${archTile(406,530,90,72,'#44D98A','Database')}
      <g stroke="#111" stroke-width="2.2" fill="none" marker-end="url(#c-arr)">
        <defs><marker id="c-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#111"/></marker></defs>
        <path d="M170,495 H236"/>
        <path d="M338,487 H404"/>
        <path d="M456,508 V528"/>
      </g>
      <rect x="39" y="740" width="504" height="84" rx="16" fill="#111"/>
      <rect x="36" y="737" width="504" height="84" rx="16" fill="#D9663E" stroke="#111" stroke-width="3"/>
      <text x="288" y="772" text-anchor="middle" font-family="Fraunces, serif" font-size="22" font-weight="600" fill="#fff">xdev200</text>
      <text x="288" y="798" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" font-weight="600" fill="#FBE3DA">Edition ${esc(date)}  ·  build ${esc(sha)}  ·  Updated weekly</text>
    </svg>
  </div>`;
}
function backCover(meta) {
  const {date,counts}=meta;
  return `<div class="page-bleed back-root" id="back">
    <div class="grid-bg"></div>
    <svg width="576" height="864" viewBox="0 0 576 864" style="position:absolute;inset:0;width:100%;height:100%">
      <defs>${woodGrain('wg2')}</defs>
      <rect x="36" y="48" width="504" height="8" fill="#2343D8"/>
      <rect x="36" y="48" width="80" height="8" fill="#D9663E"/>
      <text x="36" y="120" font-family="Fraunces, serif" font-size="28" font-weight="600" fill="#111">Learn system design</text>
      <text x="36" y="156" font-family="Fraunces, serif" font-size="28" font-weight="600" fill="#111">by reading it in a way</text>
      <text x="36" y="192" font-family="Fraunces, serif" font-size="28" font-weight="600" fill="#111">that sticks.</text>
      <foreignObject x="36" y="220" width="504" height="140">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Source Serif Pro,Georgia,serif;font-size:12px;line-height:1.45;color:#1d1a16">
          SysDraw is a drag-and-drop workbook for backend and frontend system design. This guide is the reading companion: every concept card, every Hinglish story written so far, and every practice problem, the same material you study in the app.
        </div>
      </foreignObject>
      ${archTile(36,380,150,150,'#F1DBB5','')}
      ${archTile(213,380,150,150,'#E9A08A','')}
      ${archTile(390,380,150,150,'#44D98A','')}
      <text x="111" y="430" text-anchor="middle" font-family="Fraunces, serif" font-size="11" font-weight="600" fill="#A8431F">PART I</text>
      <text x="111" y="458" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="12" font-weight="700" fill="#111">Backend</text>
      <text x="111" y="478" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" fill="#111">${counts.backend} topics</text>
      <text x="288" y="430" text-anchor="middle" font-family="Fraunces, serif" font-size="11" font-weight="600" fill="#A8431F">PART II</text>
      <text x="288" y="458" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="12" font-weight="700" fill="#111">Frontend</text>
      <text x="288" y="478" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" fill="#111">${counts.frontend-counts.dups} topics + ${counts.dups} angles</text>
      <text x="465" y="430" text-anchor="middle" font-family="Fraunces, serif" font-size="11" font-weight="600" fill="#A8431F">PART III</text>
      <text x="465" y="458" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="12" font-weight="700" fill="#111">Practice</text>
      <text x="465" y="478" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" fill="#111">${counts.practice} problems</text>
      <text x="288" y="580" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="12" fill="#5a5146">${counts.storyUnique} of ${counts.unique} unique topics have a Hinglish story in this edition.</text>
      <rect x="36" y="700" width="504" height="100" rx="16" fill="url(#wg2)" stroke="#111" stroke-width="3"/>
      <text x="288" y="744" text-anchor="middle" font-family="Fraunces, serif" font-size="22" font-weight="600" fill="#111">xdev200</text>
      <text x="288" y="772" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="11" fill="#5a5146">sysdraw  ·  ${esc(date)}  ·  Updated weekly</text>
    </svg>
  </div>`;
}

function tocRow(level, href, title, page='000') {
  // The whole row (title, dots and page number) is one internal link; ebook-merge.py points it at the page.
  return `<a class="toc-row ${level}" href="#${esc(href)}"><span class="toc-title">${esc(title)}</span><span class="toc-dots"></span><span class="toc-pg" data-toc="${esc(href)}">${esc(page)}</span></a>`;
}
function splitTradeoffs(list) {
  const pros=[], cons=[], other=[];
  for (const raw of list||[]) {
    const s=String(raw);
    if (/^pro:\s*/i.test(s)) pros.push(s.replace(/^pro:\s*/i,''));
    else if (/^con:\s*/i.test(s)) cons.push(s.replace(/^con:\s*/i,''));
    else other.push(s);
  }
  return {pros,cons,other};
}
// Cross-reference to another heading, with its page number. Every printed reference is checked after the build.
function xref(ctx, id, title) {
  ctx.refs.push(id);
  return `<a class="xref" href="#${esc(id)}">${title==null?'':esc(title)+', '}page&nbsp;<span class="xpg" data-ref="${esc(id)}">${Number(ctx.pg(id))}</span></a>`;
}
function renderTopic(c, story, trackLabel, ctx) {
  const {byId}=ctx;
  const kicker=`<div class="kicker">${esc(c.category||trackLabel)} · ${esc(trackLabel)}</div>`;
  if (c.canonical) {
    const canon=byId.get(c.canonical)||{title:c.canonical};
    const canonTrack=String(c.canonical).startsWith('fsd-')?'Part II':'Part I';
    return `<article class="topic alias">
      <div class="topic-open">
        <header id="topic-${esc(c.id)}">${kicker}<h3>${esc(c.title)}</h3></header>
        <p class="xref">Same topic as <strong>${esc(canon.title)}</strong> (${canonTrack}). Full card: ${xref(ctx,'topic-'+c.canonical,canon.title)}.</p>
      </div>
      <div class="angle"><p class="angle-h">${esc(c.angleLabel||'Frontend angle')}</p><p>${esc(c.angle)}</p></div>
      ${story?renderStory(story,ctx):''}
    </article>`;
  }
  const {pros,cons,other}=splitTradeoffs(c.tradeoffs);
  let trades='';
  if (pros.length||cons.length||other.length) {
    trades += `<div class="tradeoffs"><p class="sh">Trade-offs</p>`;
    if (pros.length) trades += `<ul class="pros">${pros.map(x=>`<li><strong>Pro.</strong> ${esc(x)}</li>`).join('')}</ul>`;
    if (cons.length) trades += `<ul class="cons">${cons.map(x=>`<li><strong>Con.</strong> ${esc(x)}</li>`).join('')}</ul>`;
    if (other.length) trades += `<ul>${other.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
    trades += `</div>`;
  }
  const dups=(ctx.dupsByCanon.get(c.id)||[]);
  // Three to five related topics per card, counting the 'Also' angle cross-references (preface promise; checked after the build).
  const related=(c.related||[]).filter(id=>id!==c.id&&byId.has(id)).slice(0,Math.max(0,5-dups.length)).map(id=>topicTitle(id,byId));
  const when=(c.whenToUse||'').trim();
  const seeAlso=dups.length?`<p class="related"><b>Also</b> ${dups.map(d=>`${esc(d.title)} (${esc(d.angleLabel.toLowerCase())}): ${xref(ctx,'topic-'+d.id,null)}`).join(' · ')}</p>`:'';
  const snippet=ctx.snippets&&ctx.snippets[c.id]?renderSnippet(ctx.snippets[c.id]):'';
  const mini=!story&&ctx.mini&&ctx.mini[c.id]?renderMini(ctx.mini[c.id]):'';
  return `<article class="topic${(!story&&!snippet&&(c.summary||'').length+(c.tradeoffs||[]).join('').length<900)?' short':''}" data-related="${related.length}" data-also="${dups.length}">
    <div class="topic-open">
      <header id="topic-${esc(c.id)}">${kicker}<h3>${esc(c.title)}</h3></header>
      <p class="summary">${esc(c.summary)}</p>
    </div>
    ${when?`<div class="keep"><p class="sh">When to use</p><p class="when">${esc(when)}</p></div>`:''}
    ${trades}
    ${related.length?`<p class="related"><b>Related</b> ${esc(related.join(' · '))}</p>`:''}
    ${seeAlso}
    ${mini}
    ${snippet}
    ${story?renderStory(story,ctx):''}
  </article>`;
}
function renderMini(lines) {
  return `<div class="mini"><p class="mini-h">☕ Mini-analogy</p>${lines.map(l=>`<p>${inlineBold(l)}</p>`).join('')}<p class="mini-note">Full Hinglish story coming in a later edition.</p></div>`;
}
function renderSnippet(sn) {
  return `<div class="snippet"><p class="sh5">Try it in JavaScript${sn.title?` · ${esc(sn.title)}`:''}</p><pre><code>${esc(sn.code)}</code></pre>${sn.note?`<p class="snip-note">${esc(sn.note)}</p>`:''}</div>`;
}
const LETTERS='ABCDEFG';
// Print: the quick check shows the question and options only. The answer, the why and the why-nots live in the
// answer key at the end of the Part, so the reader has to commit before turning there.
function renderCheck(s, ctx) {
  const c=s.check; if(!c||!c.q) return '';
  const opts=c.options.map((o,i)=>`<li><b class="ol">${LETTERS[i]}.</b> ${esc(o)}</li>`).join('');
  const key='key-'+s.id; ctx.refs.push(key);
  return `<div class="check"><p class="sh5">Quick check</p><p>${esc(c.q)}</p><ul class="opts">${opts}</ul>
    <p class="akey-ref">Pick one, then check the answer key: <a href="#${esc(key)}">page&nbsp;<span class="xpg" data-ref="${esc(key)}">${Number(ctx.pg(key))}</span></a>.</p></div>`;
}
function renderKeyEntry(s, ctx) {
  const c=s.check; if(!c||!c.q) return '';
  const back='story-'+s.id; ctx.refs.push(back);
  const topic=topicTitle(s.id,ctx.byId);
  const nots=Array.isArray(c.whyNot)?c.options.map((o,i)=>i===c.answer||!c.whyNot[i]?'':`<li><b class="ol">${LETTERS[i]}</b> ✗ ${esc(c.whyNot[i])}</li>`).join(''):'';
  return `<div class="key-entry" id="${esc('key-'+s.id)}"><p class="key-h"><b>${esc(s.title)}</b> <span class="key-pg">${esc(topic)}, <a href="#${esc(back)}">page&nbsp;<span class="xpg" data-ref="${esc(back)}">${Number(ctx.pg(back))}</span></a></span></p>
    <p class="answer"><strong>Answer: ${LETTERS[c.answer]}.</strong> ${esc(c.options[c.answer])}. ${esc(c.why||'')}</p>
    ${nots?`<ul class="whynot">${nots}</ul>`:''}</div>`;
}
function renderAnswerKey(id, partLabel, stories, ctx) {
  return `<section class="chapter answer-key" id="${esc(id)}">
    <header class="chapter-head"><div class="kicker">Quick check answers</div><h2>Answer key · ${esc(partLabel)}</h2>
      <p class="sum">The answer to every quick check in ${esc(partLabel)}, in book order, with why it is right and why each other option is wrong. Each entry points back to its story.</p></header>
    ${stories.map(st=>renderKeyEntry(st,ctx)).join('\n')}
  </section>`;
}
function renderStory(s, ctx) {
  const {byId}=ctx;
  const rows=(s.kyaSeekha||[]).map(row=>`<tr>${(row||[]).map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('');
  const nextTitle=s.teaser&&s.teaser.next?topicTitle(s.teaser.next,byId):'';
  const teaser=s.teaser&&s.teaser.text?`<p class="teaser">${esc(s.teaser.text)}${nextTitle?` Next up: ${esc(nextTitle)}.`:''}</p>`:'';
  const tail=`${rows?`<div class="keep"><p class="sh5">Kya seekha?</p>
      <table class="kya"><thead><tr><th>In the story</th><th>In the system</th><th>What it means</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`:''}
    ${s.limits?`<p class="limits"><strong>Where the analogy breaks.</strong> ${esc(s.limits)}</p>`:''}
    ${s.takeaway?`<p class="takeaway"><strong>Takeaway.</strong> ${esc(s.takeaway)}</p>`:''}
    <div class="check-tail">${renderCheck(s, ctx)}${teaser}</div>`;
  const head=`<div class="story-kicker">Hinglish story</div><div class="story-title">${esc(s.title)}</div>`;
  if (s.beats) {
    // Format v3: Problem, hook, Symptom, Measure, Pause, then Cause, Analogy / Idea, Fix, Trade-off. Nothing before
    // the Pause explains or names the fix (scripts/lib/story-lint.js). Beats may break across pages between
    // paragraphs; the title, frame and hook stay together and stay with the first beat.
    const B=s.beats, beat=(k,label)=>`<div class="beat beat-${k}"><span class="beat-l">${label}</span><p>${inlineBold(B[k])}</p></div>`;
    const frame=s.frame?`<p class="frame"><b>Problem:</b> ${esc(s.frame.problem)}</p>`:'';
    const score=(s.scoreboard||[]).length?`<table class="score"><thead><tr><th>Scoreboard</th><th>Before</th><th>After</th></tr></thead><tbody>${s.scoreboard.map(([m,b,a])=>`<tr><td>${esc(m)}</td><td class="b">${esc(b)}</td><td class="a">${esc(a)}</td></tr>`).join('')}</tbody></table>`:'';
    const diag=s.diagram?`<figure class="diagram sdfig">${storyDiagramSVG(s.diagram,{uid:'e'+s.id.replace(/[^a-z0-9]/gi,''),label:s.title+': before and after'})}<figcaption>Before → after</figcaption></figure>`:'';
    return `<section class="story v3" id="story-${esc(s.id)}">
      <div class="story-open">${head}${frame}${s.hook?`<blockquote class="hook"><p>${inlineBold(s.hook)}</p></blockquote>`:''}</div>
      ${beat('symptom','Symptom')}${beat('measure','Measure')}
      <div class="pause"><span class="beat-l">Pause: what would you do?</span><p>${esc(s.pause)}</p><p class="pause-n">Think for ten seconds, then read on.</p></div>
      ${beat('cause','Cause')}${beat('analogy','Analogy / Idea')}${beat('fix','Fix')}${beat('tradeoff','Trade-off')}
      ${score}${diag}
      ${tail}
    </section>`;
  }
  const paras=(s.paras||[]).map(p=>`<p>${inlineBold(p)}</p>`);
  return `<section class="story" id="story-${esc(s.id)}">
    <div class="story-open">${head}${s.hook?`<blockquote class="hook"><p>${inlineBold(s.hook)}</p></blockquote>`:''}${paras[0]||''}</div>
    ${paras.slice(1).join('')}
    ${tail}
  </section>`;
}
function prettyStat(k){
  const map={QPS:'QPS',Latency:'Latency',ReadWrite:'Read/Write',Availability:'Availability',LCP:'LCP',INP:'INP',CLS:'CLS',bundle:'Bundle',offline:'Offline'};
  return map[k] || k.replace(/([a-z])([A-Z])/g,'$1 $2');
}
function renderScenario(s, camp, ctx, track, lead='') {
  const {byId}=ctx;
  const badges = [
    `<span class="badge">${esc(s.tier||'')}</span>`,
    s.type==='incident'?'<span class="badge incident">Incident</span>':'',
    s.tier==='Expert'?'<span class="badge expert">Stretch</span>':''
  ].join('');
  const stats=s.stats
    ? `<div class="stats">${Object.entries(s.stats).map(([k,v])=>`<span class="stat"><b>${esc(prettyStat(k))}</b>${esc(v)}</span>`).join('')}</div>` : '';
  const reqs=(s.reqs||[]).map(r=>`<li>${esc(r)}</li>`).join('');
  const required=(s.required||[]).map(t=>compName(t,camp));
  const forbidden=(s.forbidden||[]).map(([t])=>compName(t,camp));
  const hints=(s.tips||[]).map(h=>`<li>${esc(h)}</li>`).join('');
  const learn=((s.learn&&s.learn.concepts)||[]).map(id=>topicTitle(id,byId));
  let diagram='';
  if (track==='frontend' && camp.feSolutions[s.id]) diagram=renderDiagram(camp.feSolutions[s.id],'fe',camp,'Reference architecture');
  else if (camp.beSolutions[s.id]) diagram=renderDiagram(camp.beSolutions[s.id],'be',camp,'Reference architecture');
  const startDiag=s.start?renderDiagram(s.start,'start',camp,'Starting (broken) design'):'';
  return `<article class="scenario">
    <div class="scenario-open">${lead}
      <header id="scenario-${esc(s.id)}"><div class="kicker">${badges}</div><h3>${esc(s.title)}</h3></header>
      ${s.castIntro?`<p class="castintro">${esc(s.castIntro)}</p>`:''}
      <p>${esc(s.brief)}</p>
      ${s.brief_hi?`<p class="brief-hi" lang="hi-Latn"><span class="brief-hi-l">Hinglish brief</span>${esc(s.brief_hi)}</p>`:''}
    </div>
    ${stats}
    ${reqs?`<div class="keep"><p class="sh">Requirements</p><ul class="reqs">${reqs}</ul></div>`:''}
    ${required.length?`<p class="muted"><strong>Required components.</strong> ${esc(required.join(', '))}.</p>`:''}
    ${forbidden.length?`<p class="muted"><strong>Leave out.</strong> ${esc(forbidden.join(', '))}.</p>`:''}
    ${learn.length?`<p class="muted"><strong>Learn first.</strong> ${esc(learn.join(' · '))}.</p>`:''}
    ${s.storyId&&ctx.storyById&&ctx.storyById.has(s.storyId)?`<p class="muted story-ref"><strong>Read the story.</strong> ${esc(ctx.storyById.get(s.storyId).title)}, ${xref(ctx,'story-'+s.storyId,null)}.</p>`:''}
    ${hints?`<div class="keep"><p class="sh">Hints</p><ul class="hints">${hints}</ul></div>`:''}
    ${startDiag}
    ${s.model||diagram?`<div class="ref-keep">${s.model?`<div class="model"><p class="sh" style="margin-top:0">Reference design</p><p style="margin-bottom:0">${esc(s.model)}</p></div>`:''}${diagram}</div>`:''}
  </article>`;
}
function renderInterview(p, camp) {
  const li=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');
  const fn=li(p.requirements&&p.requirements.functional), nfn=li(p.requirements&&p.requirements.nonFunctional);
  const good=li(p.goodAnswerIncludes), hints=li(p.hints);
  const blocks=p.suggestedBlocks||[];
  const diag=blocks.length?renderDiagram(blocks,'blocks',camp,'Suggested building blocks (left to right)'):'';
  return `<article class="scenario">
    <div class="scenario-open">
      <header id="problem-${esc(p.id)}"><div class="kicker"><span class="badge">Interview prompt</span></div><h3>${esc(p.title)}</h3></header>
      ${fn?`<p class="sh">Functional requirements</p><ul class="reqs">${fn}</ul>`:''}
    </div>
    ${nfn?`<div class="keep"><p class="sh">Non-functional requirements</p><ul class="reqs">${nfn}</ul></div>`:''}
    ${hints?`<div class="keep"><p class="sh">Hints</p><ul class="hints">${hints}</ul></div>`:''}
    ${good?`<div class="keep"><p class="sh">A strong answer includes</p><ul class="reqs">${good}</ul></div>`:''}
    ${blocks.length?`<p class="muted"><strong>Suggested building blocks.</strong> ${esc(blocks.map(t=>compName(t,camp)).join(', '))}.</p>`:''}
    ${diag}
  </article>`;
}
function tileRow(colors) {
  return `<div class="tiles">${colors.map(c=>`<div class="tile" style="background:${c}"></div>`).join('')}</div>`;
}
function coverageTable(heading, groups, ctx) {
  const rows=[];
  for (const g of groups) for (const c of g.items) {
    const has=ctx.storyById.has(c.id);
    const cell=has?'<td class="yes">Story</td>':c.canonical?`<td class="no"><a class="cov-a" href="#${esc('topic-'+c.canonical)}">See ${esc(topicTitle(c.canonical,ctx.byId))}</a></td>`:(ctx.mini&&ctx.mini[c.id]?'<td class="no">Mini-analogy</td>':'<td class="no">—</td>');
    // Index rows link to the topic card (or, for a short angle, to the full card).
    rows.push(`<tr><td><a class="cov-a" href="#${esc('topic-'+c.id)}">${esc(c.title)}</a></td><td>${esc(g.label)}</td>${cell}</tr>`);
  }
  // The last rows go in a second, unbreakable table so a page never holds just one or two rows.
  const tail=rows.splice(Math.max(0,rows.length-8));
  const cols='<colgroup><col style="width:46%"><col style="width:34%"><col style="width:20%"></colgroup>';
  return `<h3>${esc(heading)}</h3><table class="cov">${cols}<thead><tr><th>Topic</th><th>Module</th><th>Story</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
    + `<div class="keep"><table class="cov cont">${cols}<tbody>${tail.join('')}</tbody></table></div>`;
}
function storyPara(meta) {
  return `Where a Hinglish story exists, it follows the card. This edition has <span data-count="preface">${meta.counts.stories}</span> stories, one each for ${meta.counts.stories} of the ${meta.counts.unique} unique topics. Stories use a running, original cast: Riya at Kulhad Labs in Pune, her mentor Naina di, and Bablu bhaiya at the chai tapri. Each one opens with a one-line Problem and a short scene, then two labelled beats, Symptom and Measure, that show what broke and the numbers. A Pause box then asks what you would do, before anything explains it. After the Pause come the Cause (the real technical root cause), the Analogy / Idea (the everyday picture and the concept's name), the Fix and the Trade-off. A before/after scoreboard and diagram show the change, followed by a Kya seekha? table, where the analogy breaks, a takeaway, and a quick check. Quick check answers, with why the wrong options are wrong, are in the answer key at the end of Part I and Part II. ${meta.counts.mini?'Topics without a story yet get a three-line mini-analogy instead, and some':'Some'} cards end with a short JavaScript snippet you can run.`;
}
function buildInteriorHtml(data, tocPages, refs) {
  const {backend, frontend, storyById, byId, syllabus, camp, meta} = data;
  const pg = (id) => (tocPages && tocPages[id]) ? String(tocPages[id]).padStart(3,'0') : '000';
  const ctx = {byId, storyById, pg, refs, dupsByCanon:data.dupsByCanon, mini:data.mini, snippets:data.snippets};
  const toc=[];
  toc.push(tocRow('leaf','preface','How to use this book', pg('preface')));
  toc.push(tocRow('part','part-backend','Part I  ·  Backend System Design', pg('part-backend')));
  for (const [cat,label] of BACKEND_GROUPS) {
    toc.push(tocRow('chap','cat-'+cat,label, pg('cat-'+cat)));
    for (const c of backend.filter(x=>x.category===cat)) toc.push(tocRow('leaf','topic-'+c.id,c.title, pg('topic-'+c.id)));
  }
  toc.push(tocRow('chap','key-backend','Answer key · Part I', pg('key-backend')));
  toc.push(tocRow('part','part-frontend','Part II  ·  Frontend System Design', pg('part-frontend')));
  for (const mod of syllabus.modules) {
    toc.push(tocRow('chap','mod-'+mod.id,mod.title, pg('mod-'+mod.id)));
    const ids=new Set(mod.topics.map(t=>'fsd-'+t.id.replace('.', '-')));
    for (const c of frontend.filter(x=>ids.has(x.id))) toc.push(tocRow('leaf','topic-'+c.id,c.title, pg('topic-'+c.id)));
  }
  toc.push(tocRow('chap','key-frontend','Answer key · Part II', pg('key-frontend')));
  toc.push(tocRow('part','part-practice','Part III  ·  Practice Problems', pg('part-practice')));
  toc.push(tocRow('chap','prac-backend','Backend campaign', pg('prac-backend')));
  for (const s of camp.backend) toc.push(tocRow('leaf','scenario-'+s.id,s.title, pg('scenario-'+s.id)));
  toc.push(tocRow('chap','prac-frontend','Frontend campaign', pg('prac-frontend')));
  for (const s of camp.frontend) toc.push(tocRow('leaf','scenario-'+s.id,s.title, pg('scenario-'+s.id)));
  toc.push(tocRow('chap','prac-interview','Frontend interview prompts', pg('prac-interview')));
  for (const pr of (syllabus.practiceProblems||[])) toc.push(tocRow('leaf','problem-'+pr.id,pr.title, pg('problem-'+pr.id)));
  toc.push(tocRow('part','appendix','Appendix  ·  Coverage', pg('appendix')));

  let beChapters='';
  for (const [cat,label] of BACKEND_GROUPS) {
    const items=backend.filter(x=>x.category===cat);
    beChapters += `<section class="chapter" id="cat-${esc(cat)}">
      <header class="chapter-head"><div class="kicker">Backend · ${items.length} topics</div><h2>${esc(label)}</h2></header>
      ${items.map(c=>renderTopic(c, storyById.get(c.id),'Backend',ctx)).join('\n')}
    </section>`;
  }
  let feChapters='';
  for (const mod of syllabus.modules) {
    const ids=mod.topics.map(t=>'fsd-'+t.id.replace('.', '-'));
    const items=ids.map(id=>byId.get(id)).filter(Boolean);
    feChapters += `<section class="chapter" id="mod-${esc(mod.id)}">
      <header class="chapter-head">
        <div class="kicker">Frontend · Module ${esc(String(mod.sectionNumber))} · Week ${esc(String(mod.week))} · ${items.length} topics</div>
        <h2>${esc(mod.title)}</h2>
        ${mod.summary?`<p class="sum">${esc(mod.summary)}</p>`:''}
      </header>
      ${items.map(c=>renderTopic(c, storyById.get(c.id),'Frontend',ctx)).join('\n')}
    </section>`;
  }
  const beByTier=new Map();
  for (const s of camp.backend) { const k=s.tier||'Other'; if(!beByTier.has(k)) beByTier.set(k,[]); beByTier.get(k).push(s); }
  let bePractice='';
  for (const [tier,items] of beByTier) {
    const note=tier==='Expert'
      ? `<p class="muted">The in-app campaign currently unlocks through Advanced. These Expert scenarios are included here as stretch problems.</p>` : '';
    bePractice += items.map((s,i)=>renderScenario(s,camp,ctx,'backend',i?'':`<h3 class="tier">${esc(tier)}</h3>${note}`)).join('\n');
  }
  const feByTier=new Map();
  for (const s of camp.frontend) { const k=s.tier||'Other'; if(!feByTier.has(k)) feByTier.set(k,[]); feByTier.get(k).push(s); }
  let fePractice='';
  for (const [tier,items] of feByTier) {
    fePractice += items.map((s,i)=>renderScenario(s,camp,ctx,'frontend',i?'':`<h3 class="tier">${esc(tier)}</h3>`)).join('\n');
  }
  const interview=(syllabus.practiceProblems||[]).map(pr=>renderInterview(pr,camp)).join('\n');
  // Answer keys list the stories in the order they are printed.
  const beStories=BACKEND_GROUPS.flatMap(([cat])=>backend.filter(x=>x.category===cat)).map(c=>storyById.get(c.id)).filter(Boolean);
  const feStories=syllabus.modules.flatMap(mod=>mod.topics.map(t=>'fsd-'+t.id.replace('.', '-'))).map(id=>byId.get(id)).filter(c=>c&&!c.canonical).map(c=>storyById.get(c.id)).filter(Boolean);
  data.keyOrder={backend:beStories.map(x=>x.id),frontend:feStories.map(x=>x.id)};
  const beKey=renderAnswerKey('key-backend','Part I',beStories,ctx), feKey=renderAnswerKey('key-frontend','Part II',feStories,ctx);
  const cov = coverageTable('Backend', BACKEND_GROUPS.map(([cat,label])=>({label, items:backend.filter(c=>c.category===cat)})), ctx)
    + coverageTable('Frontend', syllabus.modules.map(mod=>({label:mod.title, items:mod.topics.map(t=>byId.get('fsd-'+t.id.replace('.', '-'))).filter(Boolean)})), ctx);

  const preface = `<section class="preface-page ragged" id="preface">
    <div class="kicker">Preface</div>
    <h1>How to use this book</h1>
    <p>SysDraw is a drag-and-drop system design workbook: you place real components on a canvas, wire them together, and get graded on story-driven scenarios. This book is the reading companion. It collects every concept card, every Hinglish story that has been written so far, and every practice problem in one place you can search, print, or reread offline.</p>
    <p>The book has three parts.</p>
    <p><strong>Part I</strong> is the Backend System Design library — foundations, networking, data, scaling, distributed systems, and architecture patterns.</p>
    <p><strong>Part II</strong> is the Frontend System Design track, arranged in the same ten-module order as the in-app Learn guide.</p>
    <p><strong>Part III</strong> is practice: the Backend and Frontend campaign scenarios (briefs, requirements, hints, and a reference design) plus the interview-style frontend prompts from the syllabus.</p>
    <p>Every topic card has the same shape in both tracks: a short summary, when to use it, the trade-offs as labelled pros and cons, and three to five related topics. Where a frontend card covers a topic that already has a full card elsewhere in the book (${meta.counts.dups} cards), it prints a short angle box and a page reference instead of repeating the definition, so the book has ${meta.counts.unique} unique topics across ${meta.counts.total} cards.</p>
    <p>${storyPara(meta)}</p>
    <div class="keep"><p>Read a chapter, then try the matching scenario in the app. Or flip it: get stuck on a design, jump to the concepts it lists, and come back.</p>
    <p class="sign">— xdev200</p></div>
  </section>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>SysDraw: The System Design Learning Guide</title>
<style>${css()}
  body.interior-body{background:#fff;margin:0;padding:0}
  .half-title,.title-page,.copyright,.toc-page,.preface-page,.part-page{position:relative}
</style>
</head>
<body class="interior-body">
  <div class="interior-wrap">
    <section class="half-title" id="half-title"><h1>SysDraw</h1><p class="sub">The System Design Learning Guide</p></section>
    <section class="title-page" id="title-page">
      <div class="kicker">A SysDraw learning guide</div>
      <h1>SysDraw</h1>
      <p style="font-family:Fraunces,serif;font-size:16pt;margin:0 0 .2em">The System Design Learning Guide</p>
      <div class="rule"></div>
      <p class="sub">Standard definitions, Hinglish stories, and practice problems — two tracks, one canvas.</p>
      <p class="by">by <b>xdev200</b></p>
      <p class="ed">Edition ${esc(meta.date)} · build ${esc(meta.sha)}<br/>Updated weekly</p>
    </section>
    <section class="copyright" id="copyright">
      <p>SysDraw: The System Design Learning Guide</p>
      <p>© 2026 xdev200. All rights reserved.</p>
      <p>Edition ${esc(meta.date)}, build ${esc(meta.sha)}. Updated weekly.</p>
      <p>This edition collects the SysDraw learning library: concept definitions, Hinglish stories, and practice problems. A new edition is published weekly as stories are added.</p>
      <p>Published by xdev200.</p>
    </section>
    <section class="toc-page" id="toc">
      <div class="kicker">Contents</div>
      <h1>Table of contents</h1>
      <div class="toc">${toc.join('\n')}</div>
      <p class="muted" style="margin-top:1.2em">Page numbers refer to the number at the bottom of each page. The cover is unnumbered.</p>
    </section>
    ${preface}
    <section class="part-page" id="part-backend">
      <div class="num">Part I</div>
      <h1>Backend System Design</h1>
      <div class="part-intro"><p>These chapters are the backend vocabulary: the ideas you reach for when a design has to grow, stay up, or store something safely. Read them in order, or jump to the topic a scenario points you at. Where a Hinglish story is included, read that second — it is the same idea, told so it sticks.</p></div>
      ${tileRow(['#E9A08A','#F1DBB5','#44D98A','#2343D8'])}
    </section>
    ${beChapters}
    ${beKey}
    <section class="part-page" id="part-frontend">
      <div class="num">Part II</div>
      <h1>Frontend System Design</h1>
      <div class="part-intro"><p>The frontend track follows the ten-module roadmap from the in-app Learn guide, starting with how the browser actually runs a page and ending with end-to-end design prompts. Each module opens with its syllabus summary, then the topics in order. Where a frontend topic is the same idea as a backend card, you get a short frontend angle and a page reference instead of a second copy.</p></div>
      ${tileRow(['#2343D8','#E9A08A','#F1DBB5','#44D98A'])}
    </section>
    ${feChapters}
    ${feKey}
    <section class="part-page" id="part-practice">
      <div class="num">Part III</div>
      <h1>Practice Problems</h1>
      <div class="part-intro">
        <p>First, the campaign scenarios from the SysDraw canvas: a brief, targets, requirements, hints, and a reference design — with a simple architecture diagram where a reference graph is available. Incident scenarios also show the broken starting design. Then, the interview-style frontend prompts from the syllabus.</p>
        <p>Work them on paper or in the app. The reference design is a complete answer, not the only one.</p>
      </div>
      ${tileRow(['#D9663E','#F1DBB5','#2343D8','#E9A08A'])}
    </section>
    <section class="chapter" id="prac-backend">
      <header class="chapter-head"><div class="kicker">Part III</div><h2>Backend campaign</h2>
        <p class="sum">Twenty live scenarios, plus four Expert stretch problems. Tiers run from a single-server blog to multi-region and payments.</p></header>
      ${bePractice}
    </section>
    <section class="chapter" id="prac-frontend">
      <header class="chapter-head"><div class="kicker">Part III</div><h2>Frontend campaign</h2>
        <p class="sum">Fifteen live scenarios: feeds, uploads, search, chat, media, and collaborative editors. Targets are frontend-shaped — LCP, INP, CLS, bundle, offline.</p></header>
      ${fePractice}
    </section>
    <section class="chapter" id="prac-interview">
      <header class="chapter-head"><div class="kicker">Part III</div><h2>Frontend interview prompts</h2>
        <p class="sum">Fifteen end-to-end design prompts from the frontend syllabus. Use them as timed drills: clarify requirements, sketch the blocks, then compare with the notes on a strong answer.</p></header>
      ${interview}
    </section>
    <section class="chapter appendix" id="appendix">
      <header class="chapter-head"><div class="kicker">Appendix</div><h2>Coverage</h2>
        <p class="sum">This edition has ${meta.counts.total} topic cards covering ${meta.counts.unique} unique topics: ${meta.counts.dups} frontend cards are short angles on a topic whose full card is elsewhere. <span data-count="appendix">${meta.counts.storyUnique}</span> of the ${meta.counts.unique} unique topics have a full Hinglish story${meta.counts.mini?`, and ${meta.counts.mini} more have a mini-analogy`:''}. New stories are added every week.</p></header>
      ${cov}
    </section>
  </div>
</body>
</html>`;
}
function wrapBleedBook(bodyInner, title) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${esc(title)}</title>
    <style>${css()} @page{size:6in 9in;margin:0} body{margin:0;padding:0;background:#EEEBE3}</style>
    </head><body>${bodyInner}</body></html>`;
}

async function htmlToPdf(browser, html, dest, opts={}) {
  const htmlPath = dest.replace(/\.pdf$/, '.html');
  fs.writeFileSync(htmlPath, html);
  const page = await browser.newPage();
  await page.goto('file://'+htmlPath, {waitUntil:'networkidle0', timeout:180000});
  await page.pdf({
    path: dest,
    width: TRIM.w, height: TRIM.h,
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: !!opts.headerFooter,
    headerTemplate: opts.headerTemplate || '<div></div>',
    footerTemplate: opts.footerTemplate || '<div></div>',
    margin: opts.margin || {top:0,bottom:0,left:0,right:0},
    outline: !!opts.outline,
    tagged: true
  });
  await page.close();
}
function headerTpl() {
  return `<div style="width:100%;font-size:8px;color:#7A6650;padding:0 0.62in 0 0.68in;font-family:'Source Sans Pro',sans-serif;display:flex;justify-content:space-between;margin:0;">
    <span>SysDraw</span><span>The System Design Learning Guide</span></div>`;
}
function footerTpl() {
  return `<div style="width:100%;font-size:8px;color:#7A6650;padding:0 0.62in 0 0.68in;font-family:'Source Sans Pro',sans-serif;display:flex;justify-content:space-between;margin:0;">
    <span>xdev200</span><span class="pageNumber"></span></div>`;
}
// Page of every linked id (Chrome writes a named destination for each in-document link target).
function readDests(pdfPath) {
  return JSON.parse(execFileSync('python3', [path.join(__dirname,'ebook-dests.py'), pdfPath], {encoding:'utf8', maxBuffer:50*1024*1024}));
}
function pdfInfo(pdfPath) {
  const out = execFileSync('pdfinfo', [pdfPath], {encoding:'utf8'});
  const pages = Number((/Pages:\s+(\d+)/.exec(out)||[])[1]||0);
  const size = (/Page size:\s+(.+)/.exec(out)||[])[1]||'';
  return {pages, size, raw:out};
}
function buildOutline(data, tocPages) {
  const p = (id, fallback=1) => tocPages[id] || fallback;
  const beChildren = BACKEND_GROUPS.map(([cat,label]) => ({
    title: label, page: p('cat-'+cat),
    children: data.backend.filter(c=>c.category===cat).map(c=>({title:c.title, page:p('topic-'+c.id)}))
  }));
  const feChildren = data.syllabus.modules.map(mod => {
    const ids = mod.topics.map(t=>'fsd-'+t.id.replace('.', '-'));
    return {
      title: mod.title, page: p('mod-'+mod.id),
      children: ids.map(id=>data.byId.get(id)).filter(Boolean).map(c=>({title:c.title, page:p('topic-'+c.id)}))
    };
  });
  return [
    {title:'Cover', page:0},
    {title:'Title page', page:p('title-page')},
    {title:'Table of contents', page:p('toc')},
    {title:'How to use this book', page:p('preface')},
    {title:'Part I · Backend System Design', page:p('part-backend'), children:[...beChildren,{title:'Answer key · Part I', page:p('key-backend')}]},
    {title:'Part II · Frontend System Design', page:p('part-frontend'), children:[...feChildren,{title:'Answer key · Part II', page:p('key-frontend')}]},
    {title:'Part III · Practice Problems', page:p('part-practice'), children:[
      {title:'Backend campaign', page:p('prac-backend'), children:data.camp.backend.map(s=>({title:s.title, page:p('scenario-'+s.id)}))},
      {title:'Frontend campaign', page:p('prac-frontend'), children:data.camp.frontend.map(s=>({title:s.title, page:p('scenario-'+s.id)}))},
      {title:'Frontend interview prompts', page:p('prac-interview'), children:(data.syllabus.practiceProblems||[]).map(x=>({title:x.title, page:p('problem-'+x.id)}))}
    ]},
    {title:'Appendix · Coverage', page:p('appendix')}
  ];
}
function checkForbidden(text, label, errors) {
  for (const re of FORBIDDEN) {
    if (re.test(text)) errors.push(`${label} contains a forbidden name matching ${re}`);
  }
}
function assertIdsPresent(html, ids, errors) {
  const missing=[];
  for (const id of ids) if (!html.includes(`id="topic-${id}"`)) missing.push(id);
  if (missing.length) errors.push(`Missing topic ids in HTML (${missing.length}): ${missing.slice(0,8).join(', ')}`);
}

function loadStories() {
  // data/stories.js is generated by build-stories.js (validated, quick-check options shuffled). Rebuild it first
  // so the PDF and the web reader always print the same option order.
  execFileSync(process.execPath, [path.join(__dirname,'build-stories.js')], {stdio:['ignore','ignore','inherit']});
  const ctx={window:{}}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT,'data/stories.js'),'utf8'), ctx);
  const d=ctx.window.SYSDRAW_STORIES;
  return {stories:Object.values(d.stories||{}), mini:d.mini||{}};
}
const unescHtml=s=>s.replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function printedRefs(html) {
  const toc=[...html.matchAll(/<a class="toc-row [a-z]+" href="#([^"]+)"><span class="toc-title">([^<]*)<\/span><span class="toc-dots"><\/span><span class="toc-pg" data-toc="[^"]+">(\d+)</g)].map(m=>({id:m[1],title:unescHtml(m[2]),printed:Number(m[3])}));
  const xrefs=[...html.matchAll(/data-ref="([^"]+)">(\d+)</g)].map(m=>({id:m[1],printed:Number(m[2])}));
  return {toc,xrefs};
}
function previewPng(name, pdfPage) {
  const outPrefix=path.join(ROOT, name), dest=outPrefix+'.png';
  for (const n of fs.readdirSync(ROOT)) if (n.startsWith(name+'-') && n.endsWith('.png')) fs.unlinkSync(path.join(ROOT,n));
  execFileSync('pdftoppm',['-png','-r','130','-f',String(pdfPage),'-l',String(pdfPage),OUT_PDF,outPrefix]);
  const found=fs.readdirSync(ROOT).filter(n=>n.startsWith(name+'-') && n.endsWith('.png'));
  if (found.length) fs.renameSync(path.join(ROOT, found[0]), dest);
  return path.relative(ROOT,dest);
}

async function main() {
  fs.mkdirSync(BUILD_DIR, {recursive:true});
  const date=editionDate();
  const sha=gitShort();
  const concepts=readJson('data/concepts.json');
  const feConcepts=readJson('data/frontend-concepts.json');
  const syllabus=readJson('data/frontend-syllabus.json');
  const {stories, mini}=loadStories();
  let snippets={};
  if (fs.existsSync(path.join(ROOT,'data/snippets.json'))) snippets=readJson('data/snippets.json').snippets||{};
  const backend=concepts.concepts;
  const frontend=feConcepts.concepts;
  const storyById=new Map(stories.map(s=>[s.id,s]));
  const byId=new Map();
  for (const c of backend) byId.set(c.id,c);
  for (const c of frontend) byId.set(c.id,c);
  const dupsByCanon=new Map();
  for (const c of frontend) if (c.canonical) { if(!dupsByCanon.has(c.canonical)) dupsByCanon.set(c.canonical,[]); dupsByCanon.get(c.canonical).push(c); }
  const dupIds=new Set(frontend.filter(c=>c.canonical).map(c=>c.id));
  const camp=loadCampaign();
  const counts={
    backend:backend.length, frontend:frontend.length,
    total:backend.length+frontend.length, stories:stories.length,
    dups:dupIds.size, unique:backend.length+frontend.length-dupIds.size,
    storyUnique:stories.filter(s=>!dupIds.has(s.id)).length,
    mini:Object.keys(mini).filter(id=>!storyById.has(id)&&!dupIds.has(id)).length,
    snippets:Object.keys(snippets).length,
    practice:camp.backend.length+camp.frontend.length+(syllabus.practiceProblems||[]).length
  };
  const meta={date,sha,counts,v2:stories.some(s=>s.beats)};
  const data={backend,frontend,stories,storyById,byId,syllabus,camp,meta,dupsByCanon,mini,snippets};
  const allTopicIds=[...backend,...frontend].map(c=>c.id);
  const errors=[];
  // Every "Try it in JavaScript" snippet must run in node:vm and print its stored output, within 60 columns.
  const snippetResults=await checkSnippets(snippets);
  for (const r of snippetResults) if (r.errs.length) errors.push(`Snippet ${r.id} (${r.title}): ${r.errs.join('; ')}`);
  process.stdout.write(`Snippets: ${snippetResults.filter(r=>!r.errs.length).length}/${snippetResults.length} ran in node:vm and matched their expected output (widest line ${Math.max(0,...snippetResults.map(r=>r.cols))} columns)\n`);
  let tocPages = {};

  const puppeteer=require(PUPPETEER);
  const browser=await puppeteer.launch({
    executablePath:CHROME, headless:'new',
    args:['--no-sandbox','--font-render-hinting=none'],
    protocolTimeout:600000
  });
  const coverPdf=path.join(BUILD_DIR,'cover.pdf');
  const backPdf=path.join(BUILD_DIR,'back.pdf');
  const interiorPdf=path.join(BUILD_DIR,'interior.pdf');
  let html='', passes=0, printed=null;
  try {
    process.stdout.write('Rendering cover and back…\n');
    await htmlToPdf(browser, wrapBleedBook(coverArt(meta),'SysDraw cover'), coverPdf);
    await htmlToPdf(browser, wrapBleedBook(backCover(meta),'SysDraw back cover'), backPdf);
    const interiorOpts={ headerFooter:true, headerTemplate:headerTpl(), footerTemplate:footerTpl(), margin:MARGIN, outline:true };
    // Render, read the real page of every TOC target and cross-reference from the PDF's named destinations,
    // re-render with those numbers, and repeat until the printed numbers match the pages they point to.
    for (passes=1; passes<=6; passes++) {
      html=buildInteriorHtml(data,tocPages,[]);
      await htmlToPdf(browser, html, interiorPdf, interiorOpts);
      const dests=readDests(interiorPdf), map={};
      for (const [k,[folio]] of Object.entries(dests)) map[k]=folio;
      printed=printedRefs(html);
      const stale=[...printed.toc,...printed.xrefs].filter(r=>map[r.id]!==r.printed);
      process.stdout.write(`  pass ${passes}: pages=${pdfInfo(interiorPdf).pages}, links=${Object.keys(map).length}, numbers off=${stale.length}\n`);
      tocPages=map;
      if (!stale.length) break;
    }
  } finally {
    await browser.close();
  }
  checkForbidden(html,'interior HTML',errors);
  // Beat labels: one distinct colour per beat (Cause and Measure used to share blue).
  {const css=fs.readFileSync(path.join(__dirname,'ebook-styles.css'),'utf8'),col={};
   const vars=Object.fromEntries([...css.matchAll(/--([a-z-]+):(#[0-9a-fA-F]{3,6})/g)].map(m=>[m[1],m[2].toLowerCase()]));
   for(const m of css.matchAll(/\.beat-(symptom|measure|cause|analogy|fix|tradeoff) \.beat-l\{background:([^}]+)\}/g)){const v=m[2].trim();col[m[1]]=(v.startsWith('var(--')?vars[v.slice(6,-1)]:v).toLowerCase()}
   const vals=Object.values(col);
   if(Object.keys(col).length!==6||new Set(vals).size!==6) errors.push(`Beat label colours must be six distinct colours: ${JSON.stringify(col)}`);}
  assertIdsPresent(html, allTopicIds, errors);
  const storyCountInHtml=(html.match(/<section class="story[ "]/g)||[]).length;
  if (storyCountInHtml!==stories.length) errors.push(`Story blocks in HTML (${storyCountInHtml}) != stories (${stories.length})`);

  // ---- Checks on the final interior ----
  const pages=pageTexts(interiorPdf);
  const dests=readDests(interiorPdf);
  const tocMismatch=[...printed.toc,...printed.xrefs].filter(r=>!dests[r.id]||dests[r.id][0]!==r.printed);
  const tocFolios=[...new Set(pages.map((p,i)=>i+1).filter(f=>f<=12&&contentLines(pages[f-1]).some(l=>/\s\d{3}$/.test(l))))];
  const tocText=tocNumbers(interiorPdf,tocFolios);
  const seqOk=tocText.length===printed.toc.length&&tocText.every((n,i)=>n===printed.toc[i].printed);
  const notOnPage=printed.toc.filter(r=>dests[r.id]&&!titleOnPage(pages,dests[r.id][0],r.title));
  if (tocMismatch.length) errors.push(`TOC/cross-reference numbers off (${tocMismatch.length}): ${tocMismatch.slice(0,5).map(r=>`${r.id} printed ${r.printed} actual ${dests[r.id]&&dests[r.id][0]}`).join('; ')}`);
  if (!seqOk) errors.push(`TOC text numbers (${tocText.length}) do not match the TOC entries (${printed.toc.length})`);
  if (notOnPage.length) errors.push(`TOC headings not found on their page (${notOnPage.length}): ${notOnPage.slice(0,5).map(r=>r.title+' p'+dests[r.id][0]).join('; ')}`);
  const headingList=[...allTopicIds.map(id=>byId.get(id).title), ...stories.map(s=>s.title), ...camp.backend.map(s=>s.title), ...camp.frontend.map(s=>s.title),
    ...(syllabus.practiceProblems||[]).map(p=>p.title), ...syllabus.modules.map(m=>m.title), ...BACKEND_GROUPS.map(g=>g[1])];
  const halfTitle=pages.findIndex(p=>/The System Design Learning Guide/.test(contentLines(p).join(' '))&&contentLines(p).join(' ').split(/\s+/).length<12)+1;
  const layout=scan(interiorPdf,{headings:headingList,allowNearEmpty:[halfTitle]});
  if (layout.orphans.length) errors.push(`Pages ending in a heading or tag (${layout.orphans.length}): ${layout.orphans.slice(0,6).map(o=>`p${o.folio} "${o.last}"`).join('; ')}`);
  if (layout.storySplits.length) errors.push(`Story titles split from their first beat (${layout.storySplits.length}): ${layout.storySplits.slice(0,6).map(o=>`p${o.folio} ${o.text}`).join('; ')}`);
  const frontStart=dests['part-backend']?dests['part-backend'][0]:1;
  // Each story's 'Next up' teaser must sit on the page of its quick check (they share a keep-together block).
  const flatPages=pages.map(p=>contentLines(p).join(' ').replace(/\s+/g,' '));
  const teaserSplits=[];
  flatPages.forEach((t,i)=>{for(const m of t.matchAll(/Next up:/g)){const before=t.slice(0,m.index);if(before.lastIndexOf('check the answer key')<0&&before.lastIndexOf('Quick check')<0)teaserSplits.push(i+1)}});
  if (teaserSplits.length) errors.push(`'Next up' teasers on a different page from their quick check (${teaserSplits.length}): p${teaserSplits.join(', p')}`);
  // Thin pages in the body: a page with almost no running prose (for example only a diagram's labels).
  const partPages=Object.entries(dests).filter(([k])=>/^part-/.test(k)).map(([,v])=>v[0]);
  const thin=thinPages(interiorPdf,{allow:partPages}).filter(p=>p.folio>=frontStart&&p.folio<pages.length);
  if (thin.length) errors.push(`Thin pages with fewer than 3 lines of prose (${thin.length}): ${thin.slice(0,6).map(p=>'p'+p.folio).join(', ')}`);
  const starts=Object.entries(dests).filter(([k])=>/^(part-|cat-|mod-|key-(backend|frontend)$|prac-|appendix$|preface$)/.test(k)).map(([,v])=>v[0]);
  const gap=gaps(interiorPdf,{starts}), bigGaps=gap.big.filter(g=>g.folio>=frontStart);
  const hugeGaps=bigGaps.filter(g=>g.gap>0.8);
  if (hugeGaps.length) errors.push(`Pages more than 80% blank mid-chapter (${hugeGaps.length}): ${hugeGaps.slice(0,6).map(g=>'p'+g.folio).join(', ')}`);
  if (layout.nearEmpty.length) errors.push(`Near-empty pages (${layout.nearEmpty.length}): ${layout.nearEmpty.slice(0,6).map(o=>`p${o.folio} (${o.words} words) ${o.text}`).join('; ')}`);

  const findFolio=re=>pages.findIndex(p=>re.test(contentLines(p).join(' ')))+1;
  const extra={'title-page':findFolio(/by\s+xdev200/), toc:findFolio(/Table of contents/)};
  const outline=buildOutline(data, {...tocPages, ...extra});
  const outlinePath=path.join(BUILD_DIR,'outline.json');
  const metaPath=path.join(BUILD_DIR,'meta.json');
  fs.writeFileSync(outlinePath, JSON.stringify(outline,null,2));
  fs.writeFileSync(metaPath, JSON.stringify(meta,null,2));
  process.stdout.write('Merging cover, interior, back, and bookmarks…\n');
  execFileSync('python3', [path.join(__dirname,'ebook-merge.py'), coverPdf, interiorPdf, backPdf, OUT_PDF, outlinePath, metaPath], {stdio:'inherit'});

  const info=pdfInfo(OUT_PDF);
  const stat=fs.statSync(OUT_PDF);
  const text=execFileSync('pdftotext',['-enc','UTF-8',OUT_PDF,'-'],{encoding:'utf8',maxBuffer:80*1024*1024});
  checkForbidden(text,'PDF text',errors);
  for (const leak of [/node scripts\//, /build-ebook/, /not a parallel copy/, /stories\.json/, /practiceProblems/, /\bframe\.idea\b/]) if (leak.test(text)) errors.push(`Reader-facing text contains build/internal wording: ${leak}`);
  if (/\bstrictens\b/.test(text)) errors.push('Typo "strictens" is back');
  // Clickable TOC, index and page references: every link must land on the page it names.
  // Merged PDF page = interior folio + 1 (the cover is page 1).
  const links=JSON.parse(execFileSync('python3',[path.join(__dirname,'ebook-links.py'),OUT_PDF],{encoding:'utf8',maxBuffer:64*1024*1024}));
  // Chromium writes one annotation per text run, so "page&nbsp;<span>244</span>" can arrive as "page" + "244.":
  // join a run that ends in "page" with the next run on the same page and target.
  const internal=[];
  for (const l of links.filter(l=>!l.uri)) {
    const prev=internal[internal.length-1];
    if (prev&&prev.page===l.page&&prev.target===l.target&&/\bpage$/.test(prev.text)) prev.text=(prev.text+' '+l.text).trim();
    else internal.push({...l, text:l.text.trim()});
  }
  const endNum=t=>{const m=t.match(/(\d+)\W*$/);return m?Number(m[1]):null};
  const dead=internal.filter(l=>!l.target);
  if (dead.length) errors.push(`Internal links that go nowhere (${dead.length}): ${dead.slice(0,4).map(l=>`p${l.page-1} "${l.text.slice(0,30)}"`).join('; ')}`);
  const tocEnd=dests.preface?dests.preface[0]:extra.toc+10;
  const tocLinks=internal.filter(l=>l.page-1>=extra.toc&&l.page-1<tocEnd&&endNum(l.text)!=null);
  const norm=t=>t.replace(/\s+/g,' ').replace(/\s*·\s*/g,' · ').trim();
  const tocBad=[];
  const used=new Set();
  for (const e of printed.toc) {
    const i=tocLinks.findIndex((l,k)=>!used.has(k)&&endNum(l.text)===e.printed&&norm(l.text).startsWith(norm(e.title).slice(0,18).trim()));
    if (i<0) { tocBad.push(`${e.title} (no link)`); continue; }
    used.add(i);
    if (tocLinks[i].target-1!==e.printed) tocBad.push(`${e.title} -> p${tocLinks[i].target-1}, printed ${e.printed}`);
  }
  if (tocBad.length) errors.push(`TOC entries without a link to their page (${tocBad.length}): ${tocBad.slice(0,5).join('; ')}`);
  const pageLinks=internal.filter(l=>/\bpage\s+\d+\W*$/.test(l.text));
  const pageBad=pageLinks.filter(l=>l.target-1!==endNum(l.text));
  if (pageBad.length) errors.push(`"page N" links that land elsewhere (${pageBad.length}): ${pageBad.slice(0,4).map(l=>`p${l.page-1} "${l.text}" -> p${l.target-1}`).join('; ')}`);
  if (pageLinks.length<printed.xrefs.length) errors.push(`Only ${pageLinks.length} of ${printed.xrefs.length} printed page references are clickable`);
  // Index (Appendix coverage table): each linked topic name must be a heading on the page it lands on.
  const appendixStart=dests.appendix?dests.appendix[0]:Infinity;
  // A wrapped "See X" cell can arrive as "See" + "X"; the bare "See" run carries no title to check.
  const indexLinks=internal.filter(l=>l.page-1>=appendixStart&&l.text!=='See');
  const flatT=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const indexBad=indexLinks.filter(l=>{const want=flatT(l.text.replace(/^See\s+/,''));const pt=pages[l.target-2];return !pt||!flatT(contentLines(pt).join(' ')).includes(want)});
  if (indexBad.length) errors.push(`Index links that do not land on their topic (${indexBad.length}): ${indexBad.slice(0,4).map(l=>`"${l.text}" -> p${l.target-1}`).join('; ')}`);
  if (indexLinks.length<allTopicIds.length) errors.push(`Only ${indexLinks.length} index links for ${allTopicIds.length} topic rows`);
  counts.links={total:links.length, internal:internal.length, dead:dead.length, toc:printed.toc.length-tocBad.length, tocEntries:printed.toc.length, pageRefs:pageLinks.length, pageRefsWrong:pageBad.length, printedRefs:printed.xrefs.length, index:indexLinks.length, indexWrong:indexBad.length};
  process.stdout.write(`Links: ${internal.length} internal (${dead.length} dead); TOC ${counts.links.toc}/${printed.toc.length} link to the right page; ${pageLinks.length} "page N" links, ${pageBad.length} wrong; index ${indexLinks.length-indexBad.length}/${indexLinks.length} land on their topic\n`);
  // Snippet code must print unwrapped: every code line appears as one whole line of PDF text.
  {const ws=l=>l.trim().replace(/\s+/g,' ');
   const pdfLines=new Set(text.split('\n').map(ws));
   const wrapped=[];
   for (const [id,sn] of Object.entries(snippets)) for (const l of sn.code.split('\n')) if (l.trim()&&!pdfLines.has(ws(l))) wrapped.push(`${id}: ${l.trim().slice(0,40)}`);
   if (wrapped.length) errors.push(`Snippet lines wrapped or missing in the PDF (${wrapped.length}): ${wrapped.slice(0,4).join(' | ')}`);
   counts.snippetLinesWrapped=wrapped.length;}
  const storyHits=stories.filter(s=>text.includes(s.title)).length;
  if (storyHits!==stories.length) errors.push(`PDF text contains ${storyHits} of ${stories.length} story titles`);
  const missingInPdf=allTopicIds.filter(id=>!text.includes(byId.get(id).title));
  if (missingInPdf.length) errors.push(`PDF text missing ${missingInPdf.length} topic titles, e.g. ${missingInPdf.slice(0,5).join(', ')}`);

  // Quick check labels: options and answers both use letters.
  // Quick checks print no answer; every one points to an answer-key entry, and every key entry has a letter answer.
  const checkDivs=html.match(/<div class="check">[\s\S]*?<\/div>/g)||[];
  const keyEntries=(html.match(/<div class="key-entry" id="key-[^"]+">/g)||[]).length, lettered=(html.match(/<div class="key-entry"[^>]*>[\s\S]*?<strong>Answer: [A-C]\.<\/strong>/g)||[]).length;
  const answersInChecks=checkDivs.filter(d=>/Answer:|class="answer"|whynot/.test(d)).length;
  const checksWithoutKey=checkDivs.filter(d=>!/data-ref="key-/.test(d)).length;
  if (answersInChecks) errors.push(`Quick checks that still print their answer: ${answersInChecks}`);
  if (checksWithoutKey) errors.push(`Quick checks without an answer-key page pointer: ${checksWithoutKey}`);
  if (keyEntries!==checkDivs.length||lettered!==checkDivs.length) errors.push(`Answer-key entries ${keyEntries} (lettered ${lettered}) != quick checks ${checkDivs.length}`);
  const keyMissing=['backend','frontend'].flatMap(k=>data.keyOrder[k]).length!==stories.filter(s=>s.check).length;
  if (keyMissing) errors.push('Answer keys do not list every story with a quick check exactly once');
  // Story frames show only the Problem; the Idea is revealed after the Pause.
  const frameIdea=(html.match(/<p class="frame">[^\n]*?<\/p>/g)||[]).filter(f=>/Idea:/.test(f)).length;
  if (frameIdea) errors.push(`Story frames that show the Idea before the Pause: ${frameIdea}`);
  // Related lists: 3 to 5 cross-references per full card, counting the 'Also' angle lines.
  const relBad=[];
  for (const m of html.matchAll(/<article class="topic[^"]*" data-related="(\d+)" data-also="(\d+)">\s*<div class="topic-open">\s*<header id="topic-([^"]+)"/g)) {
    const n=+m[1]+ +m[2]; if (n>5||n<3) relBad.push(`${m[3]} (${m[1]}+${m[2]})`);
  }
  if (relBad.length) errors.push(`Cards with Related + Also outside 3–5 (${relBad.length}): ${relBad.slice(0,6).join(', ')}`);
  // The story count must agree everywhere it is printed: body, preface, appendix, back cover.
  const backText=execFileSync('pdftotext',['-enc','UTF-8',backPdf,'-'],{encoding:'utf8'}).replace(/\s+/g,' ');
  const flat=text.replace(/\s+/g,' ');
  const said={
    body:storyCountInHtml,
    bodyTitles:pages.filter(p=>p.some(l=>/^\s*H\s?I\s?N\s?G\s?L\s?I\s?S\s?H\s+S\s?T\s?O\s?R\s?Y\s*$/.test(l))).length&&stories.filter(s=>text.includes(s.title)).length,
    preface:+((/This edition has (\d+) stories/.exec(flat)||[])[1]||NaN),
    appendix:+((/(\d+) of the \d+ unique topics have a full Hinglish story/.exec(flat)||[])[1]||NaN),
    backCover:+((/(\d+) of \d+ unique topics have a Hinglish story/.exec(backText)||[])[1]||NaN),
    answerKey:keyEntries, storyUnique:counts.storyUnique
  };
  if (new Set(Object.values(said)).size!==1) errors.push(`Story counts disagree: ${JSON.stringify(said)}`);
  const dist={A:0,B:0,C:0}; for (const s of stories) if (s.check) dist[LETTERS[s.check.answer]]++;

  const pdfPage = id => (dests[id]?dests[id][0]:1) + 1; // cover is PDF page 1
  const storyFolio = s => findFolio(new RegExp(s.title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  const v3=storyById.get('scalability')||stories.find(s=>s.beats);
  // The story preview is the page where the Pause sits, so it shows Symptom/Measure/Pause before the Cause.
  const sFolio=storyFolio(v3); const pauseFolio=[sFolio,sFolio+1,sFolio+2].find(f=>/PAUSE|P A U S E/.test(contentLines(pages[f-1]||[]).join(' ')))||sFolio;
  const previews=[
    previewPng('ebook-preview-cover',1),
    previewPng('ebook-preview-toc',extra.toc+1),
    previewPng('ebook-preview-story',pauseFolio+1),
    previewPng('ebook-preview-answer-key',pdfPage('key-backend')),
    previewPng('ebook-preview-frontend',pdfPage('topic-fsd-07-04')),
    previewPng('ebook-preview-practice',pdfPage('scenario-b3'))
  ];

  const report={
    pdf:path.relative(ROOT,OUT_PDF), pages:info.pages, pageSize:info.size, bytes:stat.size,
    cards:counts.total, uniqueTopics:counts.unique, duplicateCards:counts.dups,
    stories:stories.length, storiesV3:stories.filter(s=>s.format===3).length, storyCounts:said, miniAnalogies:counts.mini, snippets:counts.snippets, snippetsVerified:snippetResults.filter(r=>!r.errs.length).length, snippetLinesWrapped:counts.snippetLinesWrapped,
    practice:counts.practice, quickCheckAnswers:dist,
    tocEntries:printed.toc.length, crossRefs:printed.xrefs.length, tocPasses:passes, tocMismatches:tocMismatch.length, links:counts.links,
    orphans:layout.orphans.length, nearEmptyPages:layout.nearEmpty.length, storySplits:layout.storySplits.length, teaserSplits:teaserSplits.length, thinPages:thin.length,
    gapPages30:bigGaps.length, gapPages50:bigGaps.filter(g=>g.gap>.5).length, meanGap:+(gap.all.reduce((a,b)=>a+b.gap,0)/gap.all.length).toFixed(3), gapList:bigGaps.map(g=>g.folio+':'+Math.round(g.gap*100)),
    previews, edition:date, sha, errors
  };
  fs.writeFileSync(path.join(BUILD_DIR,'report.json'), JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  if (errors.length) {
    console.error('\nCHECKS FAILED:\n'+errors.join('\n'));
    process.exit(1);
  }
  console.log('ebook build ok');
}

main().catch(err => { console.error(err && err.stack || err); process.exit(1); });
