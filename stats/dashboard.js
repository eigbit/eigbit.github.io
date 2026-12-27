(() => {
  'use strict';

  // Friendly names also double as the offline / plain HTTP server directory list.
  const projects = new Map([
    ['3am-bakery', ['凌晨三点的面包店', 'toast', '#c07317', '#fff0d8']],
    ['astra', ['Astra 提示词库', 'star', '#6744df', '#eee9ff']],
    ['bamboo-blade', ['竹影剑心', 'game', '#a63529', '#ffe9e5']],
    ['bonus-tax', ['年终奖个税测算器', 'calculator', '#315dfa', '#e8efff']],
    ['curtain-model', ['拉窗帘模型', 'curtain', '#df7619', '#fff0de']],
    ['games', ['口袋游戏厅', 'game', '#ed516c', '#ffe8ee']],
    ['jiangnan-papercraft', ['江南水乡 · 立体纸雕', 'bridge', '#018673', '#dcf6ef']],
    ['modu', ['墨渡', 'bridge', '#266650', '#e2f4ec']],
    ['my-little-planet', ['我的小小星球', 'planet', '#4d5ecb', '#e9ebff']],
    ['paws-off', ['猫猫别推了！', 'paw', '#c66b26', '#ffeddc']],
    ['pawtone', ['听爪 Pawtone', 'audio', '#315ced', '#e5edff']],
    ['penguin-off-duty', ['企鹅下班了！', 'penguin', '#1876bb', '#e5f4ff']],
    ['pet-the-cat', ['摸摸就好', 'heart', '#d7557e', '#ffe4ec']],
    ['pixel-cat', ['像素养猫', 'pixel', '#b95a14', '#ffeedb']],
    ['purr-room', ['猫咪会客厅', 'cat', '#9b5bc5', '#f6e9ff']],
    ['triangle', ['三角形三边关系', 'triangle', '#127bb7', '#e0f4ff']]
  ]);

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const endpoint = 'https://events.vercount.one/api/v2/log';
  const siteBase = 'https://eigbit.github.io/';
  const cacheKey = 'eigbit.stats.v1';
  const query = $('#query'), filterBy = $('#filterBy');
  const digits = new Intl.NumberFormat('zh-CN');
  const decimals = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dateTime = new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });
  let sites = [], shown = [], busy = true, sortKey = 'pv', direction = -1;
  let cooldownTimer = 0;
  const sum = field => sites.reduce((total, site) => total + (site[field] ?? 0), 0);
  const time = stamp => new Date(stamp).getFullYear() === new Date().getFullYear()
    ? dateTime.format(stamp) : new Date(stamp).toLocaleString('zh-CN', { hour12:false });
  const hasData = site => site.pv != null;
  const state = site => site.failed ? (hasData(site) ? '缓存' : '读取失败') : '';
  const percent = value => value == null ? '—' : value > 0 && value < .001 ? '<0.1%' : (value * 100).toFixed(1) + '%';

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing. */ }
  }

  // Never call visit-counter.js or submit a log. A chart refresh must not count as a visit.
  async function getJSON(url, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, {
        method: 'GET', credentials: 'omit', referrerPolicy: 'no-referrer',
        signal: controller.signal, cache: 'no-store', redirect: 'error'
      });
      if (response.status === 429) throw Error('rate');
      if (!response.ok) throw Error('unavailable');
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // Jekyll supplies paths even for sub-sites intentionally left out of sitemap.xml.
  async function discover() {
    try {
      const entries = await getJSON('entries.json', 2800);
      const ids = entries.map(path => /^\/?([a-z0-9][a-z0-9-]{0,62})\/index\.html$/i.exec(path)?.[1])
        .filter(id => id && id !== 'stats');
      if (ids.length) return [...new Set(ids)];
    } catch { /* Static preview or missing index. */ }
    return [...projects.keys()];
  }

  function count(value) {
    const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
    if (!Number.isSafeInteger(n) || n < 0) throw Error('incomplete');
    return n;
  }

  async function fetchSite(id) {
    // Match both the fixed URL and the two fields in /visit-counter.js exactly.
    const url = new URL(endpoint);
    url.searchParams.set('url', 'https://' + id + '.eigbit.github.io/' + id + '/');
    const { status, message, data } = await getJSON(url, 6800);
    if (status !== 'success' || (message && message !== 'Data retrieved successfully')) throw Error('invalid');
    return { pv: count(data.page_pv), uv: count(data.site_uv), at: Date.now() };
  }

  function roster(ids) {
    const cache = read(cacheKey);
    return ids.map(id => {
      const [name, icon, color, bg] = projects.get(id) || [id, 'site', '#315dfa', '#e8efff'];
      const site = { id, name, icon, color, bg, pv: null, uv: null, at: 0, failed: false };
      const saved = cache?.[id];
      if (Number.isSafeInteger(saved?.at) && saved.at > 0 && saved.at <= Date.now()) {
        try {
          Object.assign(site, { pv: count(saved.pv), uv: count(saved.uv), at: saved.at, failed: !!saved.failed });
        } catch { /* Ignore invalid cache entries. */ }
      }
      return site;
    });
  }

  function summaryNumber(target, value) {
    const element = $(target);
    const str = value == null ? '—' : digits.format(value);
    element.textContent = str;
    element.classList.toggle('fit-number', str.length >= 6 && str.length < 8);
    element.classList.toggle('compact-number', str.length >= 8);
    if (str.length >= 9) {
      element.textContent = new Intl.NumberFormat('zh-CN', { notation:'compact', maximumFractionDigits:1 }).format(value);
      element.title = str;
    } else element.removeAttribute('title');
  }

  function compute() {
    const available = sites.filter(hasData);
    const partial = available.length > 0 && available.length < sites.length;
    const pv = sum('pv');
    for (const s of sites) {
      s.avg = s.uv ? s.pv / s.uv : null;
      s.share = !partial && pv && hasData(s) ? s.pv / pv : null;
    }
    $('#pvTitle').textContent = partial ? '浏览量小计' : '累计浏览量';
    $('#uvTitle').textContent = partial ? '访客数小计' : '访客数合计';
    summaryNumber('#totalPV', available.length ? pv : null);
    summaryNumber('#totalUV', available.length ? sum('uv') : null);
    summaryNumber('#active', available.length ? available.filter(s => s.pv > 0).length : null);
    $('#totalSites').textContent = partial ? available.length : sites.length;
  }

  function compare(a, b) {
    const x = a[sortKey], y = b[sortKey];
    if (x == null || y == null) {
      if (x !== y) return x == null ? 1 : -1;
    } else {
      const order = sortKey === 'name' ? collator.compare(x, y) : x - y;
      if (order) return order * direction;
    }
    return b.pv - a.pv || b.uv - a.uv || collator.compare(a.name, b.name);
  }

  function matches(site) {
    const search = query.value.toLowerCase().trim();
    if (search && !(site.name + ' ' + siteBase + site.id + '/').toLowerCase().includes(search)) return false;
    switch (filterBy.value) {
      case 'active': return site.pv > 0;
      case 'zero': return site.pv === 0;
      case 'errors': return site.failed;
      default: return true;
    }
  }

  function rowFor(site, index, max) {
    const row = $('#entry').content.firstElementChild.cloneNode(true);
    const part = selector => row.querySelector(selector);
    row.dataset.id = site.id;
    part('.idx').textContent = index + 1;
    const badge = part('.badge');
    badge.style.setProperty('--badge-bg', site.bg);
    badge.style.setProperty('--badge-color', site.color);
    part('.badge use').setAttribute('href', 'projects.svg#' + site.icon);
    part('a').href = siteBase + site.id + '/';
    part('a').title = '在新标签页打开' + site.name;
    part('a span').textContent = site.name;
    part('.path span').textContent = '/' + site.id + '/';
    if (site.failed) {
      const flag = part('.flag');
      flag.hidden = false;
      flag.textContent = state(site);
      if (site.at) flag.title = '上次读取于 ' + time(site.at);
    }

    for (const metric of ['pv', 'uv']) {
      const cell = part('.' + metric);
      const value = site[metric];
      const available = value != null;
      cell.querySelector('strong').textContent = available ? digits.format(value) : '—';
      cell.classList.toggle('zero', !value);
      const rail = cell.querySelector('.rail');
      rail.hidden = !available;
      if (available) {
        rail.firstElementChild.style.width = (value ? (value / max[metric]) * 100 : 0) + '%';
      }
    }
    part('.avg').textContent = site.avg == null ? '—' : decimals.format(site.avg);
    part('.share').textContent = percent(site.share);
    if (!site.pv) {
      part('.avg').classList.add('zero');
      part('.share').classList.add('zero');
    }
    return row;
  }

  function renderTable() {
    const max = { pv: Math.max(...sites.map(s => s.pv)), uv: Math.max(...sites.map(s => s.uv)) };
    for (const metric of ['pv','uv']) {
      $('table').style.setProperty('--' + metric + '-width', Math.max(3, digits.format(max[metric]).length) + 'ch');
    }
    shown = sites.filter(matches).sort(compare);
    $('#rows').replaceChildren(...shown.map((site, index) => rowFor(site, index, max)));
    $('#empty').hidden = shown.length > 0 || busy;
    $('#resultCount').textContent = shown.length;
    $('#range').textContent = shown.length === sites.length ? '共 ' + sites.length + ' 个站点'
      : '显示 ' + shown.length + ' / ' + sites.length + ' 个站点';
    $('#clear').hidden = !query.value;
    $('#export').disabled = busy || !shown.some(hasData);
    for (const header of $$('th[data-key]')) {
      const active = header.dataset.key === sortKey;
      if (active) header.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
      else header.removeAttribute('aria-sort');
      header.querySelector('use').setAttribute('href', active ? '#arrow' : '#sort');
    }
  }

  function progress(message, status) {
    $('#status').textContent = message;
    $('#status').dataset.state = status;
  }

  function setBusy(value) {
    busy = value;
    $('#reload').disabled = value;
    $('#retry').disabled = value;
    $('#reload').classList.toggle('busy', value);
    $('.summary').setAttribute('aria-busy', String(value));
    $('table').setAttribute('aria-busy', String(value));
    if (value) $('#export').disabled = true;
  }

  function finish(limited) {
    const failed = sites.filter(s => s.failed);
    const saved = failed.filter(hasData);
    const missing = failed.length - saved.length;
    const option = $('#filterBy option[value="errors"]');
    option.hidden = failed.length === 0;
    if (option.hidden && filterBy.value === 'errors') filterBy.value = 'all';
    $('#notice').hidden = !failed.length;
    if (failed.length) {
      const warnings = [];
      if (limited) warnings.push('请求较频繁，请稍后重试。');
      else if (navigator.onLine === false) warnings.push('当前离线，请联网后重试。');
      else warnings.push('有 ' + failed.length + ' 个站点读取失败，请重试或检查网络与拦截设置。');
      if (saved.length) {
        const oldest = Math.min(...saved.map(s => s.at));
        warnings.push(saved.length + ' 个站点沿用缓存，最早读取于 ' + time(oldest) + '。');
      }
      if (missing && missing < sites.length) warnings.push('概览仅含已读的 ' + (sites.length - missing) + ' 个站点。');
      $('#reason').textContent = warnings.join(' ');
      progress(failed.length + ' 个站点未更新', 'warning');
    } else {
      progress('更新于 ' + time(Math.max(...sites.map(s => s.at))), 'ok');
    }
    setBusy(false);
    compute();
    renderTable();
  }

  async function refresh(mode) {
    if (busy) return;
    const queue = mode === 'retry' ? sites.filter(s => s.failed) : sites.slice();
    if (mode === 'init' && queue.every(s => Date.now() - s.at < 15000 && hasData(s) && !s.failed)) {
      finish(false);
      return;
    }
    const now = Date.now();
    const recent = read(cacheKey + '.batches');
    const requests = (Array.isArray(recent) ? recent : [])
      .filter(t => Number.isSafeInteger(t) && now >= t && now - t < 60000);
    if (requests.length >= 4 && navigator.onLine !== false) {
      if (mode === 'init') {
        sites.forEach(s => { s.failed ||= !s.at || now - s.at > 60000; });
        finish(true);
      }
      const wait = Math.max(1, Math.ceil((requests[0] + 60000 - now) / 1000));
      progress('请在 ' + wait + ' 秒后刷新', 'warning');
      clearTimeout(cooldownTimer);
      cooldownTimer = setTimeout(() => { if (!busy) finish(false); }, wait * 1000);
      return;
    }
    clearTimeout(cooldownTimer);
    setBusy(true);
    const total = queue.length;
    const results = new Map();
    let limited = false;
    progress('正在更新 0 / ' + total, 'busy');
    if (navigator.onLine !== false) {
      write(cacheKey + '.batches', [...requests, now]);
      async function worker() {
        while (queue.length && !limited) {
          const site = queue.shift();
          try {
            results.set(site, await fetchSite(site.id));
          } catch (error) {
            results.set(site, null);
            if (error.message === 'rate') limited = true;
          }
          progress('正在更新 ' + results.size + ' / ' + total, 'busy');
        }
      }
      await Promise.all(Array.from({ length: Math.min(total, 4) }, worker));
    }
    for (const s of queue) results.set(s, null);
    // Swap in a complete batch, keeping old readings visibly marked on failure.
    for (const [s, result] of results) {
      s.failed = !result;
      if (result) Object.assign(s, result);
    }
    const cache = Object.fromEntries(sites.filter(hasData).map(({ id, pv, uv, at, failed }) => [id, { pv, uv, at, failed }]));
    write(cacheKey, cache);
    finish(limited);
  }

  function downloadCSV() {
    const header = ['站点名称','路径','链接','PV','UV（站内去重估算）','人均浏览','PV 占比','状态','读取时间（UTC）','来源'];
    const data = shown.map(s => [
      s.name, '/' + s.id + '/', siteBase + s.id + '/', s.pv, s.uv,
      s.avg == null ? '' : s.avg.toFixed(2), s.share == null ? '' : (s.share * 100).toFixed(2) + '%',
      state(s) || '成功', s.at ? new Date(s.at).toISOString() : '', 'Vercount'
    ]);
    const quote = value => '"' + String(value ?? '').replaceAll('"','""') + '"';
    const csv = [header, ...data].map(row => row.map(quote).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'eigbit-PV-UV-' + new Date().toISOString().slice(0,19).replaceAll(':','-') + 'Z.csv';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function resetSearch(all) {
    query.value = '';
    if (all) filterBy.value = 'all';
    renderTable();
    query.focus();
  }

  function theme(mode) {
    const dark = mode === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('#theme use').setAttribute('href', dark ? '#sun' : '#moon');
    $('#theme').title = dark ? '切换浅色模式' : '切换深色模式';
    $('#theme').setAttribute('aria-label', $('#theme').title);
  }

  function bind() {
    const preferred = window.matchMedia('(prefers-color-scheme: dark)');
    const preference = 'eigbit.stats.theme';
    theme(read(preference) || (preferred.matches ? 'dark' : 'light'));
    preferred.addEventListener('change', event => {
      if (!read(preference)) theme(event.matches ? 'dark' : 'light');
    });
    $('#theme').onclick = () => {
      const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      theme(mode);
      write(preference, mode);
    };
    const guide = $('#guide');
    $$('[data-help]').forEach(button => {
      button.onclick = () => {
        guide.showModal();
        guide.scrollTop = 0;
      };
    });
    $('#closeGuide').onclick = () => guide.close();
    guide.addEventListener('click', event => {
      if (event.target === guide) guide.close();
    });
    $('#export').onclick = downloadCSV;
    $('#reload').onclick = () => refresh('all');
    $('#retry').onclick = () => refresh('retry');
    $('#clear').onclick = () => resetSearch(false);
    $('#reset').onclick = () => resetSearch(true);
    query.addEventListener('input', renderTable);
    filterBy.addEventListener('change', renderTable);
    for (const th of $$('th[data-key]')) {
      th.querySelector('button').onclick = () => {
        const key = th.dataset.key;
        direction = sortKey === key ? -direction : (key === 'name' ? 1 : -1);
        sortKey = key;
        renderTable();
      };
    }
  }

  async function start() {
    bind();
    setBusy(true);
    sites = roster(await discover());
    compute();
    renderTable();
    busy = false;
    await refresh('init');
  }

  start();
})();
