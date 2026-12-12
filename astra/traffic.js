/* Use the same per-project Vercount namespace as the other eigbit Pages projects.
   This key is a counter bucket, never a public link or a navigation destination. */
(() => {
  const box = document.getElementById('traffic');
  if (!box || location.origin !== 'https://eigbit.github.io' || !location.pathname.startsWith('/astra/')) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const bucket = 'https://astra.eigbit.github.io/astra/';
  const key = 'astra3d.firstSeen';
  const english = () => document.documentElement.lang === 'en';
  const write = (id, value) => document.getElementById(id).textContent = value;
  function translate() {
    write('trafficLabel', english() ? 'Gallery traffic' : '提示词库累计访问');
    write('trafficDetails', english()
      ? 'Vercount counts page loads. UV estimates distinct browsers using a local marker. Clearing storage or changing devices can count another visit.'
      : '由 Vercount 统计。每次加载网页计一次 PV，站内弹窗切换不重复计数。UV 使用本地标记估算独立浏览器数，清除数据或更换设备可能重复计数。');
    write('trafficStatus', box.dataset.failed ? (english() ? 'Stats unavailable' : '统计暂不可用') : '');
  }
  const observer = new MutationObserver(translate);
  observer.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  translate();
  async function record() {
    let first = false;
    try { first = localStorage.getItem(key) !== '1'; } catch {}
    const controller = new AbortController();
    const stop = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('https://events.vercount.one/api/v2/log', {
        method:'POST', mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({url:bucket,isNewUv:first}),
        signal:controller.signal, keepalive:true
      });
      if (!response.ok) throw Error('Counter unavailable');
      const record = await response.json();
      const pv = Number(record.data?.page_pv), uv = Number(record.data?.site_uv);
      if (record.status!=='success' || !Number.isSafeInteger(pv) || !Number.isSafeInteger(uv) || pv<1 || uv<0) throw Error('Incomplete counters');
      if (first) try { localStorage.setItem(key, '1'); } catch {}
      write('pageViews', pv.toLocaleString('zh-CN'));
      write('visitors', uv.toLocaleString('zh-CN'));
      document.getElementById('trafficTotals').hidden = false;
    } catch {
      box.dataset.failed = 'true';
      translate();
    } finally { clearTimeout(stop); box.hidden=false; }
  }
  // Ignore hidden prerenders and serialize first visits in two simultaneous tabs.
  function start(){
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange',start);
    if (navigator.locks) navigator.locks.request('astra-counter',record).catch(()=>record());
    else record();
  }
  document.addEventListener('visibilitychange',start);
  start();
})();
