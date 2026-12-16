// One report per visible page. Each project keeps its own totals across entry URLs.
(() => {
  const { project, target, watch } = document.currentScript.dataset;
  if (location.origin !== 'https://eigbit.github.io' || !project ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const url = `https://${project}.eigbit.github.io/${project}/`;
  const key = project.replace(/-/g, '_') + '_isolated_uv_logged';

  function display({ pv, uv, source }) {
    const note = document.createElement('small');
    note.className = 'visit-totals';
    note.textContent = `PV ${pv.toLocaleString('zh-CN')} · UV ${uv.toLocaleString('zh-CN')}`;
    note.title = `本项目累计浏览量（PV）和独立访客估算（UV） · ${source}`;
    note.style.cssText = `
      display:block; font:400 12px/1.5 system-ui, sans-serif; scroll-margin-block:12px;
      color:var(--ink, var(--dark, #273750)); opacity:.7; font-variant-numeric:tabular-nums;
      text-align:var(--visits-align, center); margin-top:var(--visits-gap, 12px);
    `;
    // The games rebuild their dialogs on open. Restore the same note without logging again.
    function attach() {
      const container = document.querySelector(target);
      if (container && !note.isConnected) container.append(note);
    }
    const panel = watch && document.getElementById(watch);
    if (panel) new MutationObserver(attach).observe(panel, { childList: true });
    attach();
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
    } catch {
      // The fallback has independent totals and does not use Vercount's UV marker.
      const result = await post('https://cdn.busuanzi.cc/api.php', { url, referrer: '' });
      return totals(result.busuanzi_page_pv, result.busuanzi_site_uv, '不蒜子');
    }
  }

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
