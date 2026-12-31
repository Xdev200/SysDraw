// W3-8 + Week 3 integration smoke across 1440x900, 768x1024, and 375x812:
// - Landing demo qualitative checks (no made-up p99 / 100K RPS) + In-memory Cache node
// - Scenario brief Standard/Hinglish switch (lang="hi-Latn"), progressive Tip 1 before check hint
// - Check -> "Read the story" -> reader opens in story mode with lang="hi-Latn"
// - Edited hooks (cdn, idempotency, api-gateway) render without "Kulhad Labs" opening, 0 overflow, 0 errors.
const { launch, api, sleep } = require('./lib');
const { start } = require('./serve');

(async () => {
  const srv = await start(0);
  const BASE = 'http://localhost:' + srv.address().port + '/';
  const t = (ok, m) => console.log((ok ? 'PASS ' : 'FAIL ') + m);

  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    const tag = w + ' ';

    // 1. Landing smoke
    {
      const { b, p, errs } = await launch(BASE + 'index.html', { landing: true });
      const A = api(p);
      await p.setViewport({ width: w, height: h });
      await sleep(300);
      const land = await A.ev(() => {
        const txt = document.body.innerText || '';
        const ov = document.documentElement.scrollWidth > window.innerWidth + 1;
        const hasCache = !!document.querySelector('#landing .lpromise') && document.querySelector('#landing .lpromise').textContent.trim() === 'Free · Open source · Works offline · No ads';
        const noFake = !/p99\s*(<|840)/i.test(txt) && !/100K\s*RPS/i.test(txt);
        return { ov, hasCache, noFake };
      });
      t(!land.ov, tag + 'landing no horizontal overflow');
      t(land.hasCache, tag + 'landing shows Free · Open source · Works offline · No ads');
      t(land.noFake, tag + 'landing demo has qualitative checks (no p99/100K RPS)');
      t(errs.length === 0, tag + 'landing zero console/page errors (' + errs.length + ')');
      await b.close();
    }

    // 2. App smoke: brief switch + progressive tip + Check + Read the story + edited W3-8 stories
    {
      const { b, p, errs } = await launch(BASE + 'index.html?app=1');
      const A = api(p);
      await p.setViewport({ width: w, height: h });
      await A.ev(() => { localStorage.clear(); });
      await p.reload();
      await sleep(700);
      await A.ev(() => { if (typeof Onboarding !== 'undefined' && Onboarding.active) Onboarding.finish(true); });
      // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
      await p.evaluate(()=>{CONFIG.STORIES_UI=true});

      await A.ev(() => {
        const s = findS('b3');
        if (s.track && s.track !== curTrack) setTrack(s.track, { keepScenario: true });
        cur = s; lastRes = null; revealed = new Set(); attemptHints = 0;
        if (typeof tipsShown !== 'undefined') tipsShown = 0;
        setGraph(s.start); updateHeader(); setTab('brief');
        const toasts = document.querySelector('#toasts');
        if (toasts) toasts.innerHTML = '';
      });
      await sleep(150);
      if (w <= 768) {
        await A.ev(() => { if (typeof setDrawer === 'function') setDrawer('side'); });
        await sleep(300);
      }

      const sw = await A.ev(() => {
        const hiBtn = document.querySelector('.briefsw [data-lang="hi"]');
        if (!hiBtn) return { found: false };
        hiBtn.click();
        const briefEl = document.querySelector('#sideBody .brief');
        return { found: true, lang: briefEl ? briefEl.getAttribute('lang') : null };
      });
      t(sw.found && sw.lang === 'hi-Latn', tag + 'Hinglish brief switch sets lang="hi-Latn"');

      const tip1 = await A.ev(() => {
        const toasts = document.querySelector('#toasts');
        if (toasts) toasts.innerHTML = '';
        hintBtn();
        const ts = [...document.querySelectorAll('#toasts .toast')];
        const last = ts[ts.length - 1];
        return last ? last.querySelector('.tt').textContent.trim() : '';
      });
      t(/^Tip 1 of /i.test(tip1), tag + 'Hint shows Tip 1 first (' + tip1 + ')');

      // Check -> Read the story
      await A.ev(() => { document.querySelector('#chk').click(); });
      await sleep(250);
      if (w <= 768) {
        await A.ev(() => { if (typeof setDrawer === 'function') setDrawer('side'); });
        await sleep(250);
      }
      const storyBtn = await A.ev(() => {
        const btn = [...document.querySelectorAll('#sideBody button, #sideBody a')].find((el) => /Read the story/i.test(el.textContent || ''));
        if (!btn) return false;
        btn.click();
        return true;
      });
      await sleep(1200);
      const readerOpen = await A.ev(() => {
        const a = document.querySelector('#reader article');
        return !!(a && a.getAttribute('lang') === 'hi-Latn');
      });
      t(storyBtn && readerOpen, tag + 'Check -> Read the story opens reader in story mode with lang="hi-Latn"');

      // 3. Open 3 edited W3-8 stories directly and verify varied hooks + lang="hi-Latn" + no overflow
      for (const sid of ['cdn', 'idempotency', 'api-gateway']) {
        await A.ev((id) => { openReader(id, 'story'); }, sid);
        await sleep(500);
        const st = await A.ev(() => {
          const a = document.querySelector('#reader article');
          const p1 = a && a.querySelector('.rdhook p');
          const hookTxt = p1 ? p1.textContent.trim() : (a ? a.innerText.trim() : '');
          const lang = a ? a.getAttribute('lang') : null;
          const ov = document.documentElement.scrollWidth > window.innerWidth + 1;
          return { hookTxt, lang, ov };
        });
        t(st.lang === 'hi-Latn' && st.hookTxt.length > 20 && !/^Kulhad Labs\b/i.test(st.hookTxt),
          tag + 'story ' + sid + ' renders edited hook with hi-Latn');
        t(!st.ov, tag + 'story ' + sid + ' no horizontal overflow');
      }

      t(errs.length === 0, tag + 'app zero console/page errors (' + errs.length + ')');
      await b.close();
    }
  }

  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
