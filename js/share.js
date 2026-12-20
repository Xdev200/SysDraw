// W4-3 share card (Week 4 Day 2, audit/pass2/w4day1/DESIGN.md): a 1200x630 PNG with the scenario title, the last Check's
// stars, SysDraw branding and the URL on the left, and the current diagram on the right. Colours and fonts come from the
// css/tokens.css custom properties at draw time, so this file carries no colour literals. Plain Export PNG (app.js) is unchanged.
const SysDrawShare=(()=>{
 const CARD_W=1200,CARD_H=630,SITE_HOST='sysdraw-pink.vercel.app';
 const token=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
 const font=n=>token(n)||'sans-serif';
 // word wrap by measured width; a word wider than the line is split; past maxLines the last line ends in an ellipsis
 function wrapLines(measure,text,maxWidth,maxLines){const words=String(text||'').trim().split(/\s+/).filter(Boolean),lines=[];let line='';
  const push=w=>{if(line)lines.push(line);line=w};
  for(const word of words){let w=word;
   while(measure(w)>maxWidth&&w.length>1){let k=w.length-1;while(k>1&&measure(w.slice(0,k))>maxWidth)k--;push(w.slice(0,k));w=w.slice(k)}
   if(!line)line=w;else if(measure(line+' '+w)<=maxWidth)line+=' '+w;else push(w)}
  if(line)lines.push(line);
  if(lines.length>maxLines){const keep=lines.slice(0,maxLines);let last=keep[maxLines-1];
   while(last.length>1&&measure(last.replace(/\s+$/,'')+'…')>maxWidth)last=last.slice(0,-1);
   keep[maxLines-1]=last.replace(/\s+$/,'')+'…';return keep}
  return lines}
 function cardFileName(id){const s=String(id==null?'':id).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);return s?'sysdraw-card-'+s+'.png':'sysdraw-card.png'}
 const displayHost=()=>{const h=location.host;return h&&!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(h)?h:SITE_HOST};
 // what the card shows: title of the open scenario ("Free build" outside one) and the last Check's stars (null = not checked)
 function cardInput(){const c=typeof cur!=='undefined'?cur:null,r=typeof lastRes!=='undefined'?lastRes:null;
  return{title:c&&c.title?c.title:'Free build',stars:r?r.stars:null,scenarioId:c?c.id:null,url:displayHost()}}
 // the standalone diagram SVG Export PNG builds: pan removed, ports and hit areas hidden, icon colours inlined,
 // selection and keyboard-arm styling dropped. Returns null on an empty canvas.
 function diagramSVG(){if(!g.nodes.length)return null;
  const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),x0=Math.min(...xs)-30,y0=Math.min(...ys)-30,w=Math.max(...xs)+W+30-x0,h=Math.max(...ys)+H+30-y0;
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
 function star(c,cx,cy,r,filled,fill,ink){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;c[i?'lineTo':'moveTo'](cx+rr*Math.cos(a),cy+rr*Math.sin(a))}c.closePath();
  if(filled){c.fillStyle=fill;c.fill()}c.lineWidth=3;c.lineJoin='round';c.strokeStyle=ink;c.stroke()}
 // SysDraw mark: the hexagon from the favicon, drawn as paths
 function logoMark(c,x,y,s,accent,inner,ink){const p=(pts,fill)=>{c.beginPath();pts.forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](x+px/64*s,y+py/64*s));c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=s/16;c.strokeStyle=ink;c.stroke()};
  p([[32,4],[58,18],[58,46],[32,60],[6,46],[6,18]],accent);c.lineWidth=0;c.beginPath();[[32,16],[46,24],[46,40],[32,48],[18,40],[18,24]].forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](x+px/64*s,y+py/64*s));c.closePath();c.fillStyle=inner;c.fill()}
 async function renderShareCard(input){const inp=Object.assign(cardInput(),input||{});
  if(document.fonts&&document.fonts.ready){try{await Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'),document.fonts.load('600 28px "IBM Plex Sans"')]);await document.fonts.ready}catch(e){}}
  const paper=token('--c-paper'),raised=token('--c-paper-2'),ink=token('--c-ink'),mut=token('--c-mut'),gold=token('--c-turmeric'),accent=token('--c-terra-ink'),rule=token('--c-rule');
  const cv=document.createElement('canvas');cv.width=CARD_W;cv.height=CARD_H;const c=cv.getContext('2d');
  c.fillStyle=paper;c.fillRect(0,0,CARD_W,CARD_H);
  c.lineWidth=6;c.strokeStyle=ink;roundRect(c,20,20,CARD_W-40,CARD_H-40,28);c.stroke();
  // header: mark + wordmark, hairline under it
  logoMark(c,64,56,60,accent,paper,ink);c.fillStyle=ink;c.font='800 44px '+font('--font-display');c.textBaseline='middle';c.fillText('SysDraw',140,88);
  c.fillStyle=mut;c.font='600 24px '+font('--font-body');c.textAlign='right';c.fillText('Learn system design by building',CARD_W-64,90);c.textAlign='left';
  c.fillStyle=rule;c.fillRect(64,140,CARD_W-128,3);
  // left column
  const LX=64,LW=440;c.fillStyle=mut;c.font='700 22px '+font('--font-body');c.fillText(inp.scenarioId?'SCENARIO':'SANDBOX',LX,186);
  c.fillStyle=ink;let size=58;const title=String(inp.title||'Free build');let lines;
  do{c.font='800 '+size+'px '+font('--font-display');lines=wrapLines(s=>c.measureText(s).width,title,LW,3);if(lines.length<3||size<=40)break;size-=4}while(size>=40);
  lines.forEach((l,i)=>c.fillText(l,LX,196+size*0.62+i*size*1.12));
  // stars row
  const SY=470;if(inp.stars==null){c.fillStyle=mut;c.font='600 30px '+font('--font-body');c.fillText('Not checked yet',LX,SY)}
  else{const n=Math.max(0,Math.min(3,inp.stars|0));for(let i=0;i<3;i++)star(c,LX+30+i*72,SY,32,i<n,gold,ink);
   c.fillStyle=ink;c.font='700 30px '+font('--font-body');c.fillText(n+' of 3 stars',LX+240,SY+2)}
  // footer
  c.fillStyle=mut;c.font='600 24px '+font('--font-body');c.fillText('Built with SysDraw',LX,548);
  c.fillStyle=accent;c.font='700 28px '+font('--font-body');c.fillText(inp.url,LX,582);
  // right column: diagram panel
  const PX=548,PY=172,PW=588,PH=394;c.fillStyle=ink;roundRect(c,PX+8,PY+8,PW,PH,20);c.fill();
  c.fillStyle=raised;roundRect(c,PX,PY,PW,PH,20);c.fill();c.lineWidth=4;c.strokeStyle=ink;c.stroke();
  const d=diagramSVG();
  if(d){const img=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(d.text));const pad=28,aw=PW-pad*2,ah=PH-pad*2,k=Math.min(aw/d.w,ah/d.h),dw=d.w*k,dh=d.h*k;
   c.save();roundRect(c,PX,PY,PW,PH,20);c.clip();c.drawImage(img,PX+(PW-dw)/2,PY+(PH-dh)/2,dw,dh);c.restore()}
  else{c.fillStyle=mut;c.font='600 30px '+font('--font-body');c.textAlign='center';c.fillText('Empty canvas',PX+PW/2,PY+PH/2);c.textAlign='left'}
  const blob=new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error('toBlob failed')),'image/png'));
  return{canvas:cv,blob,fileName:cardFileName(inp.scenarioId),input:inp}}
 async function shareCard(){try{const card=await renderShareCard();download(card.fileName,await card.blob);toast(ui('download')+'Share card saved',card.fileName)}
  catch(e){toast('Could not make the share card','Try again, or use Export PNG for the diagram alone.')}}
 return{CARD_W,CARD_H,wrapLines,cardFileName,cardInput,diagramSVG,renderShareCard,shareCard}})();
window.SysDrawShare=SysDrawShare;
