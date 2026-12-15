// Frontend building-block icons (W2-6 flat set). Grammar, helpers and categories: js/icons.js.
// Aliases reuse the backend drawing when the block is the same concept (DNS, CDN, load balancer, ...).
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
