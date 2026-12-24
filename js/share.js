// W4-3 share card (Week 4 Day 2, audit/pass2/w4day1/DESIGN.md): a 1200x630 PNG with the scenario title, the last Check's
// stars, SysDraw branding and the URL on the left, and the current diagram on the right. Colours and fonts come from the
// css/tokens.css custom properties at draw time, so this file carries no colour literals. Plain Export PNG (app.js) is unchanged.
// Day 3 polish: long/custom titles fitted and ellipsised without touching the stars or the URL, free build / not checked /
// empty canvas copy, a wide layout for wide diagrams, and native file share with a download fallback.
const SysDrawShare=(()=>{
 const CARD_W=1200,CARD_H=630,SITE_HOST='sysdraw-pink.vercel.app';
 const token=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
 const font=n=>token(n)||'sans-serif';
 const ELL='\u2026';
 // cut text into grapheme-safe pieces is not needed for Latin titles; split by code point so surrogate pairs stay whole
 const chars=s=>Array.from(String(s));
 // trim a title: collapse whitespace (incl. line breaks), drop zero-width and control characters
 function cleanTitle(text){return String(text==null?'':text).replace(/[\u200B-\u200D\uFEFF\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim()}
 // word wrap by measured width; a word wider than the line is split; past maxLines the last line ends in an ellipsis.
 // Every returned line measures <= maxWidth.
 function wrapLines(measure,text,maxWidth,maxLines){const words=cleanTitle(text).split(' ').filter(Boolean),lines=[];let line='';
  const push=w=>{if(line)lines.push(line);line=w};
  const cut=(s,limit)=>{const a=chars(s);let k=a.length;while(k>1&&measure(a.slice(0,k).join(''))>limit)k--;return[a.slice(0,k).join(''),a.slice(k).join('')]};
  for(const word of words){let w=word;
   while(measure(w)>maxWidth&&chars(w).length>1){const piece=cut(w,maxWidth)[0];if(piece===w)break;push(piece);w=w.slice(piece.length)}
   if(!line)line=w;else if(measure(line+' '+w)<=maxWidth)line+=' '+w;else push(w)}
  if(line)lines.push(line);
  if(lines.length>maxLines){const keep=lines.slice(0,maxLines);keep[maxLines-1]=ellipsise(measure,keep[maxLines-1],maxWidth);return keep}
  return lines}
 // shorten one line so that line + ellipsis fits maxWidth (drops trailing spaces and punctuation before the ellipsis)
 function ellipsise(measure,text,maxWidth){const full=String(text).replace(/\s+$/,'');let a=chars(full);
  while(a.length>0&&measure(a.join('').replace(/[\s,;:.\-]+$/,'')+ELL)>maxWidth)a=a.slice(0,-1);
  let s=a.join('');
  // Day 6: if the cut fell inside a word and an earlier space is kept, end on that word boundary instead of mid-word
  if(a.length<chars(full).length&&a.length&&!/\s/.test(a[a.length-1])&&!/\s/.test(chars(full)[a.length]||' ')){const i=s.lastIndexOf(' ');if(i>0)s=s.slice(0,i)}
  return s.replace(/[\s,;:.\-]+$/,'')+ELL}
 function cardFileName(id){const s=String(id==null?'':id).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);return s?'sysdraw-card-'+s+'.png':'sysdraw-card.png'}
 const displayHost=()=>{const h=location.host;return h&&!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h)?h:SITE_HOST};
 // what the card shows: title of the open scenario ("Free build" outside one) and the last Check's stars (null = not checked).
 // kind: 'scenario' | 'custom' | 'free'. stars are clamped to 0..3.
 function cardInput(){const c=typeof cur!=='undefined'?cur:null,r=typeof lastRes!=='undefined'?lastRes:null;
  const free=!c,title=cleanTitle(c&&c.title)||'Free build';
  const stars=r&&typeof r.stars==='number'&&isFinite(r.stars)?Math.max(0,Math.min(3,Math.round(r.stars))):null;
  return{title,stars,scenarioId:c?c.id:null,kind:free?'free':c.custom?'custom':'scenario',url:displayHost()}}
 // the small label above the title
 const kindLabel=inp=>inp.kind==='free'||!inp.scenarioId?'FREE BUILD':inp.kind==='custom'?'CUSTOM SCENARIO':'SCENARIO';
 // status under the title: null stars = not checked
 function statusText(stars){return stars==null?'Not checked yet':stars+' of 3 stars'}
 // the standalone diagram SVG Export PNG builds: pan removed, ports and hit areas hidden, icon colours inlined,
 // selection and keyboard-arm styling dropped. Returns null on an empty canvas.
 function diagramSVG(){if(!g.nodes.length)return null;
  const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),x0=Math.min(...xs)-DM,y0=Math.min(...ys)-DM,w=Math.max(...xs)+W+DM-x0,h=Math.max(...ys)+H+DM-y0;
  const cl=svg.cloneNode(true);cl.querySelector('#dg').innerHTML='';cl.querySelector('#vp').removeAttribute('transform');cl.setAttribute('viewBox',x0+' '+y0+' '+w+' '+h);cl.setAttribute('width',w*2);cl.setAttribute('height',h*2);cl.setAttribute('xmlns',NS);
  cl.querySelectorAll('.sel,.armed').forEach(e=>e.classList.remove('sel','armed'));
  const ink=token('--c-ink'),box=token('--surface-card');
  const st=document.createElementNS(NS,'style');st.textContent='.node>rect{fill:'+box+';stroke:'+ink+';stroke-width:2.5}.node text{fill:'+ink+';font:700 13px '+font('--font-body')+'}.port,.porthit,.ehit{display:none}.edge{stroke:'+ink+';stroke-width:2.5;fill:none;marker-end:url(#ar)}#ar path{fill:'+ink+'}';
  cl.prepend(st);
  const probe=document.createElementNS(NS,'g');svg.append(probe);cl.querySelectorAll('.ico').forEach(e=>{probe.setAttribute('class',e.getAttribute('class'));e.setAttribute('color',getComputedStyle(probe).color)});probe.remove();
  cl.querySelector('defs').insertAdjacentHTML('beforeend',$('#gdefs').innerHTML);
  return{text:new XMLSerializer().serializeToString(cl),w,h}}
 const loadImage=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('diagram image failed'));i.src=src});
 function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 // ---- layout (pure, unit-testable) ----
 // Two card layouts. 'split' (Day 2): text column on the left, tall diagram panel on the right.
 // 'wide': a text band under the header and a full-width, short diagram panel below it, for wide horizontal diagrams.
 const DM=14; // margin around the diagram bounds inside the exported SVG (straight edges never leave the node bounds)
 // 'tall' (remaining-fixes): the right panel uses the full card height, header included; the tagline moves under the wordmark on the left.
 const PANELS={split:{x:548,y:156,w:588,h:430,pad:16},wide:{x:64,y:312,w:1072,h:274,pad:16},tall:{x:548,y:44,w:588,h:542,pad:16}};
 const WIDE_ASPECT=2.6;
 // fit a dw x dh diagram inside a panel with padding: contain, centred, never larger than MAX_SCALE of its own size
 const MAX_SCALE=1.6;
 function fitDiagram(dw,dh,panel){const aw=panel.w-panel.pad*2,ah=panel.h-panel.pad*2;
  const k=dw>0&&dh>0?Math.min(aw/dw,ah/dh,MAX_SCALE):0,w=dw*k,h=dh*k;
  return{k,x:panel.x+(panel.w-w)/2,y:panel.y+(panel.h-h)/2,w,h}}
 // pick the layout that draws the diagram larger (ties keep 'split'); empty canvas keeps 'split'
 function cardLayout(dw,dh){if(!(dw>0&&dh>0))return'split';
  const a=fitDiagram(dw,dh,PANELS.split).k,b=fitDiagram(dw,dh,PANELS.wide).k,c=fitDiagram(dw,dh,PANELS.tall).k;
  if(dw/dh>=WIDE_ASPECT&&b>a*1.05)return'wide';
  return c>a*1.05?'tall':'split'}
 // fit a title into a box: try sizes from max down to min, with up to maxLines lines; if it still overflows at min,
 // wrap to maxLines with an ellipsis. measureAt(size) returns a measure function for that font size.
 function fitTitle(measureAt,text,maxWidth,maxLines,maxSize,minSize){const t=cleanTitle(text)||'Free build';let size=maxSize;
  for(;;){const m=measureAt(size),lines=wrapLines(m,t,maxWidth,Infinity);
   if(lines.length<=maxLines&&lines.every(l=>m(l)<=maxWidth))return{size,lines,truncated:false};
   if(size<=minSize)break;size=Math.max(minSize,size-2)}
  const m=measureAt(size);return{size,lines:wrapLines(m,t,maxWidth,maxLines),truncated:true}}
 // ---- drawing ----
 function star(c,cx,cy,r,filled,fill,ink){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;c[i?'lineTo':'moveTo'](cx+rr*Math.cos(a),cy+rr*Math.sin(a))}c.closePath();
  if(filled){c.fillStyle=fill;c.fill()}c.lineWidth=3;c.lineJoin='round';c.strokeStyle=ink;c.stroke()}
 // SysDraw mark: the hexagon from the favicon, drawn as paths
 function logoMark(c,x,y,s,accent,inner,ink){const p=(pts,fill)=>{c.beginPath();pts.forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](x+px/64*s,y+py/64*s));c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=s/16;c.strokeStyle=ink;c.stroke()};
  p([[32,4],[58,18],[58,46],[32,60],[6,46],[6,18]],accent);c.lineWidth=0;c.beginPath();[[32,16],[46,24],[46,40],[32,48],[18,40],[18,24]].forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](x+px/64*s,y+py/64*s));c.closePath();c.fillStyle=inner;c.fill()}
 // status row: 3 stars + "N of 3 stars", or "Not checked yet". align 'left' from x, or 'right' ending at x. Returns its left edge.
 function statusRow(c,inp,x,cy,align,col){c.textBaseline='middle';
  if(inp.stars==null){c.fillStyle=col.mut;c.font='600 30px '+font('--font-body');c.textAlign=align;c.fillText(statusText(null),x,cy);const w=c.measureText(statusText(null)).width;c.textAlign='left';return align==='right'?x-w:x}
  const n=inp.stars,label=statusText(n);c.font='700 30px '+font('--font-body');const lw=c.measureText(label).width,sw=206,gap=24,total=sw+gap+lw;
  const left=align==='right'?x-total:x;for(let i=0;i<3;i++)star(c,left+30+i*72,cy,32,i<n,col.gold,col.ink);
  c.fillStyle=col.ink;c.textAlign='left';c.fillText(label,left+sw+gap,cy+2);return left}
 async function renderShareCard(input){const inp=Object.assign(cardInput(),input||{});
  inp.title=cleanTitle(inp.title)||'Free build';if(inp.stars!=null)inp.stars=typeof inp.stars==='number'&&isFinite(inp.stars)?Math.max(0,Math.min(3,Math.round(inp.stars))):null;
  if(document.fonts&&document.fonts.ready){try{await Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'),document.fonts.load('600 28px "IBM Plex Sans"')]);await document.fonts.ready}catch(e){}}
  // the card is always drawn with the light tokens, even when the app is in dark theme
  const light=typeof SysDrawTheme!=='undefined'&&SysDrawTheme.withLightTokens?SysDrawTheme.withLightTokens:fn=>fn();
  const {col,d}=light(()=>({col:{paper:token('--c-paper'),raised:token('--c-paper-2'),ink:token('--c-ink'),mut:token('--c-mut'),gold:token('--c-turmeric'),accent:token('--c-terra-ink'),rule:token('--c-rule')},d:diagramSVG()}));
  const cv=document.createElement('canvas');cv.width=CARD_W;cv.height=CARD_H;const c=cv.getContext('2d');
  const layout=d?cardLayout(d.w,d.h):'split',panel=PANELS[layout];
  c.fillStyle=col.paper;c.fillRect(0,0,CARD_W,CARD_H);
  c.lineWidth=6;c.strokeStyle=col.ink;roundRect(c,20,20,CARD_W-40,CARD_H-40,28);c.stroke();
  // header: mark + wordmark, hairline under it
  logoMark(c,64,56,60,col.accent,col.paper,col.ink);c.fillStyle=col.ink;c.font='800 44px '+font('--font-display');c.textBaseline='middle';c.textAlign='left';c.fillText('SysDraw',140,88);
  c.fillStyle=col.mut;c.font='600 24px '+font('--font-body');if(layout==='tall'){c.textAlign='left';c.fillText('Learn system design by building',140,124)}else{c.textAlign='right';c.fillText('Learn system design by building',CARD_W-64,90)}c.textAlign='left';
  c.fillStyle=col.rule;c.fillRect(64,140,CARD_W-128,3);
  const disp=n=>'800 '+n+'px '+font('--font-display'),measureAt=n=>{c.font=disp(n);return s=>c.measureText(s).width};
  let title;
  if(layout==='split'||layout==='tall'){
   // left column: label, title (top-anchored, up to 3 lines), status row at a fixed height, footer
   const LX=64,LW=440,TOP=204,BOTTOM=424; // title glyphs stay between TOP and BOTTOM; the status row is centred at 470
   c.fillStyle=col.mut;c.font='700 22px '+font('--font-body');c.fillText(kindLabel(inp),LX,186);
   title=fitTitle(measureAt,inp.title,LW,3,58,36);
   let lh=title.size*1.12;
   if(title.lines.length>1)lh=Math.min(lh,(BOTTOM-TOP-title.size)/(title.lines.length-1));
   c.fillStyle=col.ink;c.font=disp(title.size);c.textBaseline='middle';
   title.lines.forEach((l,i)=>c.fillText(l,LX,TOP+title.size/2+i*lh));
   statusRow(c,inp,LX,470,'left',col);
   c.fillStyle=col.mut;c.font='600 24px '+font('--font-body');c.fillText('Built with SysDraw',LX,548);
   c.fillStyle=col.accent;c.font='700 28px '+font('--font-body');c.fillText(inp.url,LX,582);
  }else{
   // wide layout: label + title on the left of a band, status and URL on the right, diagram panel underneath
   const LX=64,RIGHT=CARD_W-64;
   c.font='700 30px '+font('--font-body');const stW=inp.stars==null?c.measureText(statusText(null)).width:206+24+c.measureText(statusText(inp.stars)).width;
   c.font='700 28px '+font('--font-body');const blockW=Math.max(stW,c.measureText(inp.url).width);
   const LW=RIGHT-blockW-48-LX;
   c.fillStyle=col.mut;c.font='700 22px '+font('--font-body');c.fillText(kindLabel(inp),LX,176);
   title=fitTitle(measureAt,inp.title,LW,2,50,32);
   const lh=title.size*1.1,top=192;
   c.fillStyle=col.ink;c.font=disp(title.size);c.textBaseline='middle';
   title.lines.forEach((l,i)=>c.fillText(l,LX,top+title.size/2+i*lh));
   statusRow(c,inp,RIGHT,206,'right',col);
   c.fillStyle=col.accent;c.font='700 28px '+font('--font-body');c.textAlign='right';c.fillText(inp.url,RIGHT,262);c.textAlign='left';
  }
  // diagram panel
  const{x:PX,y:PY,w:PW,h:PH}=panel;c.fillStyle=col.ink;roundRect(c,PX+8,PY+8,PW,PH,20);c.fill();
  c.fillStyle=col.raised;roundRect(c,PX,PY,PW,PH,20);c.fill();c.lineWidth=4;c.strokeStyle=col.ink;c.stroke();
  let fit=null;
  if(d){const img=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(d.text));fit=fitDiagram(d.w,d.h,panel);
   c.save();roundRect(c,PX,PY,PW,PH,20);c.clip();c.drawImage(img,fit.x,fit.y,fit.w,fit.h);c.restore()}
  else{c.fillStyle=col.mut;c.font='600 30px '+font('--font-body');c.textAlign='center';c.textBaseline='middle';
   c.fillText('Empty canvas',PX+PW/2,PY+PH/2-18);c.font='500 24px '+font('--font-body');c.fillText('Add parts to show your design here',PX+PW/2,PY+PH/2+24);c.textAlign='left'}
  const blob=new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error('toBlob failed')),'image/png'));
  return{canvas:cv,blob,fileName:cardFileName(inp.scenarioId),input:inp,layout,title,fit}}
 // ---- delivery: native file share when the browser supports it, else PNG download ----
 // Returns 'shared', 'cancelled' (user closed the share sheet) or 'downloaded'.
 async function deliverCard(blob,fileName,nav){nav=nav||(typeof navigator!=='undefined'?navigator:null);
  if(nav&&typeof nav.share==='function'&&typeof nav.canShare==='function'&&typeof File==='function'){
   let file=null,ok=false;try{file=new File([blob],fileName,{type:'image/png'});ok=!!nav.canShare({files:[file]})}catch(e){ok=false}
   if(ok){try{await nav.share({files:[file],title:'SysDraw share card'});return'shared'}
    catch(e){if(e&&e.name==='AbortError')return'cancelled'}}}
  download(fileName,blob);return'downloaded'}
 async function shareCard(){try{const card=await renderShareCard();const how=await deliverCard(await card.blob,card.fileName);
   if(how==='downloaded')toast(ui('download')+'Share card saved',card.fileName);
   else if(how==='shared')toast(ui('download')+'Share card shared',card.fileName)}
  catch(e){toast('Could not make the share card','Try again, or use Export PNG for the diagram alone.')}}
 return{CARD_W,CARD_H,PANELS,wrapLines,ellipsise,cleanTitle,fitTitle,fitDiagram,cardLayout,cardFileName,cardInput,kindLabel,statusText,diagramSVG,renderShareCard,deliverCard,shareCard}})();
window.SysDrawShare=SysDrawShare;
