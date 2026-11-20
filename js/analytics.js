// ---- Analytics hook ----
// track(event, props) is a no-op unless CONFIG.ANALYTICS.handler is a function, e.g. a Plausible/Umami/PostHog call.
// Events: scenario_start, scenario_complete, affiliate_click, onboarding_done.
// SYSDRAW_TRACK_LOG keeps the last 100 events in memory only (never stored or sent) for debugging and tests.
window.SYSDRAW_TRACK_LOG=[];
function track(event,props={}){SYSDRAW_TRACK_LOG.push({event,props,ts:Date.now()});if(SYSDRAW_TRACK_LOG.length>100)SYSDRAW_TRACK_LOG.shift();
  const h=CONFIG.ANALYTICS&&CONFIG.ANALYTICS.handler;if(typeof h=='function'){try{h(event,props)}catch(e){/* analytics must never break the app */}}}
