// ===================== MONETIZATION CONFIG =====================
// Edit these constants to change pricing, free-tier limits and the checkout provider.
// No real payment account is wired in. See MONETIZATION.md.
const CONFIG={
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
