// ===================== MONETIZATION CONFIG =====================
// Edit these constants to change free-tier limits and which tiers are live.
// Pro is off: there is no pricing, checkout or license code in the app.
const CONFIG={
  // Master switch for paid features. false = no paywall, no pricing/upgrade/license UI, and every
  // live feature is unlocked for everyone.
  PRO_ENABLED:false,
  // Hinglish Story UI. false ("for now") hides every Story button, tab, badge and link in the app, on the landing
  // page and on the /learn/ topic pages, and the reader always opens Standard. Story data, saved preferences and the
  // /learn/<id>/story/ pages are kept. Set true (and rebuild with scripts/build-pages.js) to bring the Story UI back.
  STORIES_UI:false,
  // Guru Dakshina support link on the landing page (https). Empty hides the support button and its line.
  GURU_DAKSHINA_URL:'',
  // Public source repository. Empty hides the GitHub links; rebuild /learn pages after changing it.
  REPO_URL:'https://github.com/Xdev200/SysDraw',
  // Tiers that are playable right now. Other tiers show as 'Coming soon' on the campaign map,
  // and badges tied to them are hidden.
  LIVE_TIERS:['Beginner','Intermediate','Advanced'],
  // Affiliate resources shown on scenario results and in 'Learn first', always with an 'Affiliate link'
  // disclosure. Shape: {name, url (https only), blurb}. Empty = nothing renders.
  // Ships empty: add real, signed affiliate programs here only when they exist.
  AFFILIATES:[],
  // Analytics: handler = (event, props) => {...} forwards events to your own code; endpoint = a same-origin path (e.g. '/_a') that receives
  // each event as a sendBeacon POST. Both null = events stay in SYSDRAW_TRACK_LOG in this tab only (see js/analytics.js).
  ANALYTICS:{handler:null,endpoint:null},
  FREE:{
    tiers:['Beginner'],            // whole tiers that are free
    extraScenarioIds:['i1','i2'],  // individual free scenarios from paid tiers
    hintsPerDay:3,
    modelAnswerTiers:['Beginner']  // free users see model answers only for these tiers
  },
};
// Hinglish Story UI switch, read by the reader, study guide, app and landing page at render time.
const storiesUI=()=>CONFIG.STORIES_UI!==false;
