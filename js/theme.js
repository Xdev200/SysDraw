/* Theme (dark mode). Loaded in <head> WITHOUT defer, so the saved or system theme is on <html data-theme> before the first paint.
   Choice: localStorage 'sysdraw-theme' = 'light' | 'dark' (a new key, outside the 'sysdraw.' progress namespace, so a progress reset keeps it).
   No saved choice: follow prefers-color-scheme, and keep following it until the visitor picks one.
   Toggles are any <button data-theme-toggle>; they are wired by delegation, so buttons rendered later (landing, reader) work too. */
(function(root){
  var KEY='sysdraw-theme';
  function isTheme(v){return v==='light'||v==='dark'}
  function resolve(saved,systemDark){return isTheme(saved)?saved:(systemDark?'dark':'light')}
  var api={KEY:KEY,isTheme:isTheme,resolve:resolve};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof document==='undefined')return;

  var doc=document,html=doc.documentElement;
  function saved(){try{var v=localStorage.getItem(KEY);return isTheme(v)?v:null}catch(e){return null}}
  function mq(){try{return root.matchMedia('(prefers-color-scheme: dark)')}catch(e){return null}}
  function systemDark(){var m=mq();return !!(m&&m.matches)}
  function current(){return html.getAttribute('data-theme')==='dark'?'dark':'light'}

  var MOON='<svg class="ui th-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var SUN='<svg class="ui th-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/></svg>';
  function toggleHTML(){return '<button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme">'+MOON+SUN+'</button>'}

  function syncButtons(){var dark=current()==='dark';
    doc.querySelectorAll('[data-theme-toggle]').forEach(function(b){b.setAttribute('aria-pressed',String(dark));b.setAttribute('title',dark?'Dark theme: on':'Dark theme: off')})}
  function apply(theme){html.setAttribute('data-theme',theme);syncButtons()}

  apply(resolve(saved(),systemDark()));

  doc.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-theme-toggle]');if(!b)return;
    var next=current()==='dark'?'light':'dark';
    try{localStorage.setItem(KEY,next)}catch(err){}
    apply(next)});

  // Buttons added after load get the right state.
  if(typeof MutationObserver==='function')new MutationObserver(function(list){
    for(var i=0;i<list.length;i++)for(var j=0;j<list[i].addedNodes.length;j++){var n=list[i].addedNodes[j];
      if(n.nodeType===1&&((n.matches&&n.matches('[data-theme-toggle]'))||(n.querySelector&&n.querySelector('[data-theme-toggle]')))){syncButtons();return}}
  }).observe(html,{childList:true,subtree:true});

  // Another tab changed the choice.
  root.addEventListener('storage',function(e){if(e.key===KEY||e.key===null)apply(resolve(saved(),systemDark()))});
  // The system setting changed and the visitor has not picked a theme.
  var m=mq();if(m){var onChange=function(){if(!saved())apply(resolve(null,systemDark()))};
    if(m.addEventListener)m.addEventListener('change',onChange);else if(m.addListener)m.addListener(onChange)}

  // Exports (share card, PNG) keep the light Blueprint look whatever the screen theme: run fn with the light tokens,
  // synchronously, and restore the theme before the browser can paint, so nothing flashes.
  function withLightTokens(fn){var prev=html.getAttribute('data-theme');if(prev!=='dark')return fn();
    html.setAttribute('data-theme','light');try{return fn()}finally{html.setAttribute('data-theme',prev)}}

  root.SysDrawTheme={KEY:KEY,resolve:resolve,current:current,toggleHTML:toggleHTML,sync:syncButtons,withLightTokens:withLightTokens};
})(typeof window!=='undefined'?window:globalThis);
