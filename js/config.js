// ===================== MONETIZATION CONFIG =====================
// Edit these constants to change pricing, free-tier limits and the checkout provider.
// No real payment account is wired in. See MONETIZATION.md.
const CONFIG={
  // Master switch for paid features. false = no paywall, no pricing/upgrade/license UI, and every
  // live feature is unlocked for everyone. Flip to true once checkout + license verification exist.
  PRO_ENABLED:false,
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
  CURRENCY:'$',
  PRICING:[
    {id:'monthly', name:'Pro Monthly', price:7.99, per:'/month', note:'Cancel anytime'},
    {id:'yearly',  name:'Pro Yearly',  price:59,   per:'/year',  note:'Save 38% vs monthly', featured:true},
    {id:'lifetime',name:'Lifetime',    price:149,  per:'one-time',note:'Pay once, own it forever'}
  ],
  FREE:{
    tiers:['Beginner'],            // whole tiers that are free
    extraScenarioIds:['i1','i2'],  // individual free scenarios from paid tiers
    hintsPerDay:3,
    modelAnswerTiers:['Beginner']  // free users see model answers only for these tiers
  },
  PRO_FEATURES:['All 19 campaign scenarios (Advanced & Expert)','Unlimited hints','Model answers & explanations','Export designs as PNG','Create custom scenarios','Support an indie developer ❤'],
  // Pluggable checkout. provider: 'none' | 'stripe' | 'lemonsqueezy' | 'gumroad'
  // Paste the hosted checkout URL per plan, e.g. https://buy.stripe.com/xxxx,
  // https://yourstore.lemonsqueezy.com/buy/xxxx, https://you.gumroad.com/l/xxxx
  PAYMENT:{
    provider:'none',
    links:{monthly:'',yearly:'',lifetime:''},
    // After checkout, configure the provider to redirect to  index.html?license=KEY
    // and SysDraw will try to activate that key automatically.
    redirectParam:'license'
  },
  // License verification. PLACEHOLDER ONLY: client-side checks can be bypassed.
  // Production: set verifyUrl to your backend (see MONETIZATION.md), e.g.
  // 'https://api.example.com/license/verify', which returns {valid:true,plan:'yearly'}.
  LICENSE:{prefix:'SYSD', verifyUrl:''}
};
