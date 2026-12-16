// One report per visible page. Each project keeps its own totals across entry URLs.
(() => {
  const { project, target, watch, uvKey, primaryOnly } = document.currentScript.dataset;
  if (location.origin !== 'https://eigbit.github.io' || !project ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const url = `https://${project}.eigbit.github.io/${project}/`;
  const key = uvKey || project.replace(/-/g, '_') + '_isolated_uv_logged';

  function createDisplay() {
    const note = document.createElement('small');
    note.className = 'visit-totals';
    note.style.cssText = `
      display:block; box-sizing:border-box; width:min(100%, 224px); min-height:28px;
      margin:var(--visits-gap, 7px) auto 0 var(--visits-start, auto); padding:5px 0;
      font:400 12px/18px system-ui, sans-serif; font-variant-numeric:tabular-nums;
      color:var(--visits-ink, var(--ink, var(--dark, #273750))); opacity:.7;
      text-align:var(--visits-align, center); scroll-margin-block:12px;
      cursor:default; touch-action:manipulation; -webkit-tap-highlight-color:transparent;
      -webkit-user-select:none; user-select:none;
    `;
    let counts, timer, first = 0, taps = 0;
    function clear() {
      taps = 0;
      clearTimeout(timer);
      timer = undefined;
      note.textContent = '';
      note.removeAttribute('title');
    }
    function render() {
      if (!timer || !counts) return;
      const { pv, uv, source } = counts;
      note.textContent = `PV ${pv.toLocaleString('zh-CN')} · UV ${uv.toLocaleString('zh-CN')}`;
      note.title = document.documentElement.lang === 'en'
        ? `Page views and estimated unique visitors · ${source}`
        : `本项目累计浏览量和独立访客估算 · ${source}`;
    }
    note.addEventListener('click', event => {
      if (timer) return clear();
      if (!taps || event.timeStamp - first > 2000) {
        first = event.timeStamp;
        taps = 0;
      }
      if (++taps === 3) {
        timer = setTimeout(clear, 10000);
        render();
      }
    });
    document.addEventListener('click', event => {
      if ((taps || timer) && event.target !== note) clear();
    }, true);
    document.addEventListener('visibilitychange', clear);
    window.addEventListener('pagehide', clear);
    window.addEventListener('blur', clear);
    document.addEventListener('keydown', clear, true);
    document.addEventListener('close', clear, true);

    // Dialogs rebuild their contents on open. Never carry a previous view across openings.
    function attach() {
      if (note.isConnected) return;
      clear();
      const container = document.querySelector(target);
      if (container) container.append(note);
    }
    const panel = watch && document.getElementById(watch);
    if (panel) new MutationObserver(attach).observe(panel, { childList: true });
    attach();
    return result => { counts = result; render(); };
  }

  async function post(endpoint, body, headers) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
        headers, body: JSON.stringify(body), signal: controller.signal, keepalive: true
      });
      if (!response.ok) throw Error('Counter unavailable');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  function totals(views, visitors, source) {
    const number = value => typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
    const pv = number(views), uv = number(visitors);
    if (!Number.isSafeInteger(pv) || pv < 1 ||
        !Number.isSafeInteger(uv) || uv < 0) throw Error('Incomplete counters');
    return { pv, uv, source };
  }

  async function record() {
    let isNewUv = false;
    try { isNewUv = !localStorage.getItem(key); } catch {}
    try {
      const result = await post('https://events.vercount.one/api/v2/log',
        { url, isNewUv }, { 'Content-Type': 'application/json' });
      if (result.status !== 'success') throw Error('Counter unavailable');
      const counts = totals(result.data.page_pv, result.data.site_uv, 'Vercount');
      if (isNewUv) try { localStorage.setItem(key, '1'); } catch {}
      return counts;
    } catch (error) {
      if (primaryOnly) throw error;
      // The fallback has independent totals and does not use Vercount's UV marker.
      const result = await post('https://cdn.busuanzi.cc/api.php', { url, referrer: '' });
      return totals(result.busuanzi_page_pv, result.busuanzi_site_uv, '不蒜子');
    }
  }

  const display = createDisplay();
  async function report() {
    // Handle service failures here, so they never cause a second request outside the lock.
    try { display(await record()); } catch {}
  }

  async function start() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', start);
    if (navigator.onLine === false) return;
    // Some browsers expose Web Locks but deny access in restricted contexts.
    try {
      if (navigator.locks) return await navigator.locks.request(key, report);
    } catch {}
    await report();
  }
  document.addEventListener('visibilitychange', start);
  start();
})();
