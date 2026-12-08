// ---- Analytics hook ----
// track(event, props) records an event in SYSDRAW_TRACK_LOG and, only if configured, forwards it:
//   CONFIG.ANALYTICS.handler  a function (event, props), e.g. a Plausible/Umami/PostHog call;
//   CONFIG.ANALYTICS.endpoint a same-origin path ('/_a'): the event goes there as a sendBeacon POST (JSON). Absolute or protocol-relative
//                             URLs are refused (the CSP is connect-src 'self'), and Do Not Track / Global Privacy Control switch it off.
// With both left null nothing leaves the browser, so no consent banner is needed. Props are scenario ids and counts only.
// Events: scenario_start, scenario_complete, affiliate_click, onboarding_done, and the funnel
//   landing_view / app_open -> first_node -> first_connection -> first_check -> first_pass -> day2_return.
// SYSDRAW_TRACK_LOG keeps the last 100 events in memory only (never stored) for debugging and tests.
window.SYSDRAW_TRACK_LOG=[];
const trackOnce=(key,event,props)=>{let seen=false;try{seen=STORE.get('ui.'+key)=='1'||trackOnce.mem[key]}catch(e){}if(seen)return false;trackOnce.mem[key]=true;try{STORE.set('ui.'+key,'1')}catch(e){}track(event,props);return true};
trackOnce.mem={};
function trackBeacon(event,props){const ep=CONFIG.ANALYTICS&&CONFIG.ANALYTICS.endpoint;
  if(typeof ep!='string'||ep[0]!='/'||ep[1]=='/'||ep[1]=='\\'||/[\s\\]/.test(ep))return;
  if(navigator.doNotTrack=='1'||window.doNotTrack=='1'||navigator.globalPrivacyControl===true||typeof navigator.sendBeacon!='function')return;
  try{navigator.sendBeacon(ep,new Blob([JSON.stringify({event,props,ts:Date.now()})],{type:'application/json'}))}catch(e){}}
function track(event,props={}){SYSDRAW_TRACK_LOG.push({event,props,ts:Date.now()});if(SYSDRAW_TRACK_LOG.length>100)SYSDRAW_TRACK_LOG.shift();
  const h=CONFIG.ANALYTICS&&CONFIG.ANALYTICS.handler;if(typeof h=='function'){try{h(event,props)}catch(e){/* analytics must never break the app */}}
  trackBeacon(event,props)}
