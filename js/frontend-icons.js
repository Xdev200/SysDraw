// Frontend building-block icons. Same isometric helpers (hg, SH, box, cyl, sphere) as icons.js.
// Existing drawings are reused only when the block is the same idea (DNS, CDN, load balancer, …).
(function(){
  const A={
    'browser-client':ICON.client,
    dns:ICON.dns,
    cdn:ICON.cdn,
    'load-balancer':ICON.lb,
    'api-gateway':ICON.gw,
    'auth-service':ICON.auth,
    'object-storage':ICON.s3,
    'search-service':ICON.search
  };
  A['service-worker']=()=>SH(32,58,18)+box(200,32,8,16,28,60)+`<rect x="24" y="18" width="16" height="10" rx="2" fill="#0b1020"/><circle cx="28" cy="23" r="1.4" fill="#4ade80"/><circle cx="32" cy="23" r="1.4" fill="#fbbf24"/><circle cx="36" cy="23" r="1.4" fill="#7aa2ff"/>`+`<path d="M20,46 L32,40 L44,46 L32,52Z" fill="${hg(200,70)('t')}"/>`;
  A['state-store']=()=>SH(32,58,20)+box(270,32,6,18,32,55)+`<rect x="22" y="16" width="20" height="3" rx="1" fill="#fff" opacity=".55"/><rect x="22" y="22" width="14" height="3" rx="1" fill="#fff" opacity=".35"/><rect x="22" y="28" width="17" height="3" rx="1" fill="#fff" opacity=".25"/>`;
  A['client-cache']=()=>SH(32,58,18)+box(45,32,10,16,26,80)+`<polygon points="32,16 42,21 32,26 22,21" fill="${hg(45,90)('t')}"/><rect x="24" y="28" width="16" height="8" rx="1.5" fill="#1a1f2b"/><rect x="26" y="30" width="8" height="4" fill="#fbbf24" opacity=".8"/>`;
  A['web-worker']=()=>ICON.worker();
  A['design-system']=()=>SH(32,58,20)+box(320,22,14,10,16,60)+box(200,40,8,10,16,60)+box(160,32,22,10,16,55)+`<rect x="28" y="28" width="8" height="4" fill="#fff" opacity=".45"/>`;
  A['image-cdn']=()=>SH(32,58,20)+box(190,32,8,18,22,70)+`<polygon points="18,36 26,28 34,34 42,26 48,36 48,42 18,42" fill="${hg(40,90)('s')}" opacity=".95"/><circle cx="24" cy="24" r="3" fill="#fff" opacity=".7"/>`;
  A['edge-functions']=()=>SH(32,58,18)+`<polygon points="32,6 50,16 50,36 32,46 14,36 14,16" fill="${hg(50,95)('r')}"/><polygon points="32,6 14,16 14,36 32,46 32,26" fill="${hg(50,95)('l')}"/><polygon points="32,6 50,16 32,26 14,16" fill="${hg(50,95)('t')}" stroke="#fff" stroke-opacity=".45"/><polygon points="32,18 38,22 32,26 26,22" fill="#fff" opacity=".7"/>`;
  A['reverse-proxy']=()=>SH(32,58,20)+box(230,32,8,18,28,45)+`<path d="M22,24 h20 m-4,-4 l4,4 l-4,4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  A['bff']=()=>SH(32,58,18)+box(200,32,8,16,30,65)+`<text x="32" y="36" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">BFF</text>`;
  A['rest-api']=()=>SH(32,58,18)+box(215,32,10,16,26,55)+`<text x="32" y="34" font-size="8" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">GET</text>`;
  A['graphql-layer']=()=>SH(32,58,18)+`<polygon points="32,8 50,18 50,38 32,48 14,38 14,18" fill="${hg(300,65)('r')}"/><polygon points="32,8 14,18 14,38 32,48 32,28" fill="${hg(300,65)('l')}"/><polygon points="32,8 50,18 32,28 14,18" fill="${hg(300,65)('t')}" stroke="#fff" stroke-opacity=".4"/><circle cx="32" cy="28" r="5" fill="none" stroke="#fff" stroke-width="1.4"/>`;
  A['websocket-server']=()=>SH(32,58,18)+box(140,32,8,16,28,70)+`<circle cx="24" cy="28" r="3" fill="#4ade80"/><circle cx="32" cy="28" r="3" fill="#4ade80" opacity=".7"/><circle cx="40" cy="28" r="3" fill="#4ade80" opacity=".4"/><path d="M22,36 h20" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`;
  A['sse-endpoint']=()=>SH(32,58,18)+box(180,32,8,16,28,65)+`<path d="M24,20 v20 M24,20 l16,6 l-16,6" fill="none" stroke="#7aa2ff" stroke-width="2" stroke-linejoin="round"/>`;
  A['presence-service']=()=>SH(32,58,18)+sphere(200,24,28,10,70)+sphere(200,40,26,10,70)+`<circle cx="24" cy="25" r="2.2" fill="#fff" opacity=".7"/><circle cx="40" cy="23" r="2.2" fill="#fff" opacity=".7"/>`;
  A['origin-cache']=()=>SH(32,58,20)+box(25,32,8,18,30,70)+`<rect x="22" y="18" width="20" height="6" rx="1" fill="#fff" opacity=".35"/><rect x="22" y="27" width="20" height="6" rx="1" fill="#fff" opacity=".2"/>`;
  A['identity-provider']=()=>SH(32,58,16)+`<rect x="20" y="10" width="24" height="36" rx="3" fill="${hg(200,40)('l')}" stroke="#fff" stroke-opacity=".35"/><circle cx="32" cy="22" r="6" fill="${hg(48,90)('s')}"/><rect x="24" y="30" width="16" height="10" rx="3" fill="${hg(48,90)('l')}"/>`;
  A['feature-flags']=()=>SH(32,58,16)+`<polygon points="20,8 20,48 24,48 24,28 46,20 24,12 24,8" fill="${hg(8,80)('s')}" stroke="#fff" stroke-opacity=".35"/><rect x="18" y="8" width="6" height="42" rx="1" fill="${hg(8,20)('l')}"/>`;
  A['analytics']=()=>ICON.mon();
  A['error-tracking']=()=>SH(32,58,18)+box(0,32,10,16,28,70)+`<text x="32" y="36" font-size="16" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">!</text>`;
  A['notification-service']=()=>SH(32,58,16)+`<path d="M22,20 a10,10 0 0 1 20,0 v12 l4,6 H18 l4,-6z" fill="${hg(40,90)('s')}" stroke="#fff" stroke-opacity=".35"/><rect x="28" y="40" width="8" height="4" rx="2" fill="${hg(40,90)('l')}"/><circle cx="40" cy="16" r="4.5" fill="#f87171"/>`;
  A['upload-service']=()=>SH(32,58,18)+box(210,32,16,16,24,55)+`<path d="M32,10 v16 M32,10 l-6,7 M32,10 l6,7" fill="none" stroke="#7aa2ff" stroke-width="2.4" stroke-linecap="round"/>`;
  A['video-streaming']=()=>SH(32,58,20)+box(260,32,10,18,24,60)+`<polygon points="28,22 28,34 40,28" fill="#fff" opacity=".85"/>`;
  Object.assign(ICON,A);
})();

iconAlias('browser-client','client');
iconDef('client',{
 'service-worker':'<path d="M4.95 9.43A7.5 7.5 0 0 1 18.5 8.25'+iconHead(18.5,8.25,60,3)+'M19.05 14.57A7.5 7.5 0 0 1 5.5 15.75'+iconHead(5.5,15.75,240,3)+'"/><circle cx="12" cy="12" r="2"{T}/>',
 'design-system':'<rect x="3.5" y="3.5" width="7" height="7" rx="1"{T}/><circle cx="17" cy="7" r="3.5"/><path d="M7 13.5l3.5 7h-7z"/><rect x="13.5" y="13.5" width="7" height="7" rx="3"/>'
});
iconAlias('load-balancer','lb');iconAlias('api-gateway','gw');
iconDef('edge',{
 'reverse-proxy':'<rect x="10.5" y="3" width="3" height="18" rx="1.5"{T}/><path d="M2.5 8.5H8'+iconHead(8,8.5,0,2.75)+'M8 15.5H2.5'+iconHead(2.5,15.5,180,2.75)+'M16 12h5.5'+iconHead(21.5,12,0,2.75)+'"/>',
 'edge-functions':'<path d="M7.5 6.5L2.5 12l5 5.5M16.5 6.5l5 5.5-5 5.5"/><path d="M13 5.5L9.5 12.5h5L11 18.5"/>',
 'image-cdn':'<rect x="3" y="5" width="18" height="14" rx="2"{T}/><path d="M4 17l4.5-5 4 4 2.5-2.5 5 4.5"/><circle cx="16" cy="9" r="1.5"/>',
 'video-streaming':'<rect x="3" y="5" width="18" height="14" rx="3"{T}/><path d="M10 9v6l5-3z"{F}/>'
});
iconAlias('web-worker','worker');
iconDef('compute',{
 bff:'<rect x="9" y="2.5" width="6" height="8.5" rx="1.5"/><path d="M12 11v3"/><rect x="4" y="14" width="16" height="6.5" rx="1.5"{T}/><circle cx="7.5" cy="17.25" r=".9"{S}/><path d="M11 17.25h5.5"/>',
 'rest-api':'<path d="M8.5 4H8a2 2 0 0 0-2 2v3.5A2.5 2.5 0 0 1 3.5 12 2.5 2.5 0 0 1 6 14.5V18a2 2 0 0 0 2 2h.5M15.5 4h.5a2 2 0 0 1 2 2v3.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5V18a2 2 0 0 1-2 2h-.5"/><path d="M10 12h.01M14 12h.01"/>',
 'graphql-layer':'<rect x="9" y="2.5" width="6" height="6" rx="1.25"{T}/><path d="M12 8.5V17M5 17v-2.5A1.5 1.5 0 0 1 6.5 13h11a1.5 1.5 0 0 1 1.5 1.5V17"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>',
 'upload-service':'<path d="M4 14.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4.5"/><path d="M12 15.5V3.5'+iconHead(12,3.5,-90,4)+'"/>'
});
iconAlias('object-storage','s3');iconAlias('search-service','search');
iconDef('data',{
 'client-cache':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18"/><path d="M13.25 10.5l-3.75 5h3.25l-.75 3.25 3.75-5H12.5z"{T}/>',
 'origin-cache':'<rect x="3" y="3.5" width="12" height="7.5" rx="1.5"{T}/><rect x="3" y="13" width="12" height="7.5" rx="1.5"{T}/><circle cx="6.5" cy="7.25" r=".9"{S}/><circle cx="6.5" cy="16.75" r=".9"{S}/><path d="M21 3.5L17.5 12h4L18 20.5"/>',
 'state-store':'<rect x="4.5" y="2.5" width="15" height="19" rx="2"{T}/><path d="M4.5 8.75h15M4.5 15.25h15M10.5 5.6h3M10.5 12h3M10.5 18.4h3"/>'
});
iconDef('realtime',{
 'websocket-server':'<path d="M4 8.5h15'+iconHead(19,8.5,0,3.5)+'M20 15.5H5'+iconHead(5,15.5,180,3.5)+'"/>',
 'sse-endpoint':'<circle cx="5.5" cy="18.5" r="1.75"{S}/><path d="M4.5 12a7.5 7.5 0 0 1 7.5 7.5M4.5 6.5a13 13 0 0 1 13 13"/>',
 'presence-service':'<circle cx="10" cy="8" r="3.75"{T}/><path d="M3.5 20.5a6.5 6.5 0 0 1 13 0"/><circle cx="18.5" cy="6.5" r="2.25"{F}/>',
 'notification-service':'<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 1.5h-15z"{T}/><path d="M10 21h4M12 5V3.5"/>'
});
iconAlias('auth-service','auth');
iconDef('security',{
 'identity-provider':'<rect x="2.5" y="5" width="19" height="14" rx="2"{T}/><circle cx="8.5" cy="10.5" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h4.5M14 14h3"/>'
});
iconAlias('analytics','mon');
iconDef('observe',{
 'error-tracking':'<path d="M12 3.5l9 16H3z"{T}/><path d="M12 9.5V14"/><circle cx="12" cy="17" r="1"{S}/>',
 'feature-flags':'<path d="M6 21V3.5"/><path d="M6 4.5h12l-2.5 4 2.5 4H6"{T}/>'
});
// W2-6 transitional: legacy 64-unit drawings are scaled onto the 24-unit grid until their category is redrawn.
for(const k in ICON){const f=ICON[k];ICON[k]=()=>{const s=f();return s.indexOf('class="ico')>=0||s.indexOf('class="legacy64"')>=0?s:'<g class="legacy64" transform="scale(.375)">'+s+'</g>'}}
