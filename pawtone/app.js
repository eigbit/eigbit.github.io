'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const all = (s, node = document) => Array.from(node.querySelectorAll(s));
  const paths = {
    speaker:
      '<path d="M3 9v6h4l5 4.4V4.6L7 9H3Zm13.3-.3a5.2 5.2 0 0 1 0 6.6m2.9-10a9.5 9.5 0 0 1 0 13.4"/>',
    quiet: '<path d="M3 9v6h4l5 4.4V4.6L7 9H3Zm13.8.4 5 5m0-5-5 5"/>',
    scene:
      '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 12 4-4 5 5 5-6 4 4"/><circle cx="10.5" cy="8.5" r="1.3"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    shuffle:
      '<path d="M3 6h2.5c5.8 0 6.8 12 13 12H21m-3 3 3-3-3-3M3 18h2.5c1.6 0 2.8-.9 4-2.6m5-6.8C15.8 7 17 6 18.5 6H21m-3-3 3 3-3 3"/>',
    history: '<path d="M3 4v5h5M3.3 9A9.1 9.1 0 1 1 3 15"/><path d="M12 7v5l3.5 2"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M8.9 9.1a3.2 3.2 0 0 1 6.3.6c0 2.2-3.2 2.5-3.2 4.3M12 17.4h.01"/>',
    auto: '<path d="M2.5 10v4M7.25 6v12M12 3v18M16.75 7v10M21.5 10v4"/>',
    cat: '<path d="M3.7 9.5c-.5-2-.5-4.1-.1-6a11 11 0 0 1 5.1 2.6 15 15 0 0 1 6.6 0 11.4 11.4 0 0 1 5.1-2.6c.4 1.9.4 4-.1 6 7 13.9-23.7 13.9-16.6 0Z"/><path d="M8 11.5v.7M16 11.5v.7M11.3 14.1l.7.5.7-.5M5 13.5l-3-.5m3.5 3.1-3 .8M19 13.5l3-.5m-3.5 3.1 3 .8"/>',
    dog: '<path d="M6.3 10.5c-1.9 4-4.7 4.1-4.6.9 0-3.5 1.4-7.2 3.7-7.8 1.1-.3 2.3.4 3.4 1.4 2.1-.5 4.3-.5 6.4 0 1.1-1 2.3-1.7 3.4-1.4 2.3.6 3.7 4.3 3.7 7.8.1 3.2-2.7 3.1-4.6-.9M4.7 12.7c-2.4 10.6 17 10.6 14.6 0M8.7 11.6v.6m6.6-.6v.6M11 14.8h2l-1 1.1Z"/>',
    mic: '<rect x="8.35" y="2" width="7.3" height="13" rx="3.65"/><path d="M5 10.7V12a7 7 0 0 0 14 0v-1.3M12 19v3m-3 0h6"/>',
    file: '<path d="M2.3 17.2V6.3c0-1 .8-1.9 1.9-1.9H9l2.3 2.7h7.6a2 2 0 0 1 2 2v.8"/><path d="M2.4 17.2 4 11.6a2 2 0 0 1 1.9-1.5h14.4a1.6 1.6 0 0 1 1.6 2l-1.6 5.8a2.5 2.5 0 0 1-2.4 1.8H4.4a2 2 0 0 1-2-2.5Z"/>',
    stop: '<rect x="4" y="4" width="16" height="16" rx="3.6" fill="currentColor" stroke="none"/>',
    play: '<path d="M5.5 4.2C5.5 2.5 7 1.7 8.4 2.6L20 10a2.3 2.3 0 0 1 0 4L8.4 21.4C7 22.3 5.5 21.5 5.5 19.8Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="5"/>',
    lock: '<rect x="4.8" y="10.1" width="14.4" height="11" rx="2.7"/><path d="M7.7 10V7a4.3 4.3 0 0 1 8.6 0v3M12 14.7v2"/>',
    bulb: '<path d="M9 17c-.4-2.6-3.5-4.1-3.5-8a6.5 6.5 0 1 1 13 0c0 3.9-3.1 5.4-3.5 8H9ZM10 20.6h4M10 9a2.5 2.5 0 0 1 2.5-2.5"/>',
    close: '<path d="M5.5 5.5l13 13m0-13-13 13"/>',
    save: '<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z"/>',
    done: '<path d="m4 12 5 5L20 6"/>',
    again: '<path d="M3 4v5h5M3 9a9.1 9.1 0 1 1 .3 6"/>',
    remove: '<path d="M3.5 6.5h17M9 6V3h6v3M6 7l1 13q.1 1 1.5 1h7q1.4 0 1.5-1l1-13m-8 4v6m4-6v6"/>',
    trim: '<circle cx="6" cy="6" r="3.1"/><circle cx="6" cy="18" r="3.1"/><path d="m8.5 8 12 12m-12-4 12-12"/>',
    hint: '<circle cx="12" cy="12" r="9.25"/><path d="M12 11v6M12 7v.1"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  };
  function icon(name) {
    return (
      '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">' +
      paths[name] +
      '</svg>'
    );
  }
  all('[data-i]').forEach((el) => {
    el.outerHTML = icon(el.dataset.i);
  });
  const stage = $('stage'),
    canvas = $('wave'),
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fill = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
  const fmt = (s, decimal = false) =>
    String(Math.floor(s / 60)).padStart(2, '0') +
    ':' +
    String(Math.floor(s) % 60).padStart(2, '0') +
    (decimal ? '.' + Math.floor((s * 10 + 0.00001) % 10) : '');
  function surface(el) {
    const { width: w, height: h } = el.getBoundingClientRect();
    const ratio = Math.max(1, Math.min(3, devicePixelRatio || 1));
    if (!w || !h) return null;
    if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
    }
    const g = el.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, h);
    return { g, w, h };
  }
  function bars(el, values, mode = 'idle', fraction = 0) {
    const ctx = surface(el);
    if (!ctx) return;
    const { g, w, h } = ctx,
      tiny = mode === 'audio',
      n = values?.length || (w < 340 ? 47 : 63);
    const step = w / n,
      size = Math.min(tiny ? 3.5 : 5.2, step * 0.62);
    g.lineCap = 'round';
    g.lineWidth = size;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        x = u * w;
      const f = (pos, sig) => Math.exp(-((u - pos) ** 2) / sig);
      const shape =
        0.063 +
        0.23 * f(0.18, 0.0019) +
        0.48 * f(0.323, 0.0027) +
        0.93 * f(0.47, 0.0018) +
        0.51 * f(0.59, 0.0018) +
        0.7 * f(0.685, 0.0013) +
        0.23 * f(0.81, 0.0028);
      const base =
        shape *
        (0.49 + 0.51 * Math.abs(Math.sin(i * 7.76 + 0.41) * 0.78 + Math.sin(i * 1.15 + 0.87) * 0.4));
      const level = values ? values[i] : base;
      const length = Math.max(0.01, Math.min(h - size - 1, h * level - size));
      if (mode === 'record') g.strokeStyle = level > 0.07 ? '#eb6050' : '#ffc3b8';
      else if (tiny) g.strokeStyle = u < fraction ? '#2456e7' : '#a1b8e9';
      else g.strokeStyle = 'rgba(56,107,245,' + (0.29 + 0.71 * Math.sin(Math.PI * u) ** 1.25) + ')';
      g.beginPath();
      g.moveTo(x, (h - length) / 2);
      g.lineTo(x, (h + length) / 2);
      g.stroke();
    }
  }
  bars(canvas);
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(() => {
      if (stage.dataset.state === 'idle') bars(canvas);
    }).observe(canvas);

  // A recording belongs to this tab. Only explicit saves write a result summary.
  const A = PawAudio,
    play = A.playState(() => voice.originalEnded()),
    trimPlay = A.playState(),
    voice = PawVoice(A, play, paintVoice, toast);
  const readKey = 'pawtone:autoVoice:1';
  let scene = 'auto',
    variation = 0,
    autoRead = true;
  try {
    autoRead = localStorage.getItem(readKey) !== 'off';
  } catch {}
  const pets = { auto: '自动识别', cat: '猫咪', dog: '狗狗' };
  const kinds = {
    cat: '猫叫',
    meow: '喵叫',
    hiss: '嘶叫',
    purr: '呼噜声',
    caterwaul: '长声呼叫',
    dog: '犬声',
    bark: '吠叫',
    yip: '短促吠叫',
    howl: '嚎叫',
    growl: '低吼',
    whine: '呜咽声',
  };
  const sources = { mic: '麦克风录音', file: '本机音频', demo: '示例音频' };
  const errorCopy = {
    insecure: '当前页面无法使用麦克风。请在系统浏览器中打开 HTTPS 网页，或直接选择音频文件。',
    browser: '当前浏览器不支持所需的音频功能。请在新版 Chrome、Edge 或 Safari 中打开。',
    NotAllowedError: '未获得麦克风权限。可在浏览器的网站设置中允许访问，或选择已有录音。',
    SecurityError: '浏览器限制了麦克风访问，请在系统浏览器中打开，或选择已有录音。',
    NotFoundError: '没有找到麦克风。请检查设备连接，或选择已有录音。',
    NotReadableError: '现在无法使用麦克风。请检查是否被其他应用占用，或选择音频文件。',
    noinput: '没有收到声音。请检查输入设备，或选择一段已有录音。',
    model: '声音模型未能加载。请检查网络后重试，也可以使用完整离线版。',
    server: '请打开打包好的离线版，或通过本地服务器访问源码中的网页。',
    size: '请选择 5 分钟以内、不超过 25 MB 的音频。长录音可以先在本机剪短。',
    decode: '无法读取这段声音。请选择完整的音频文件，建议使用 WAV、MP3 或 M4A。',
    save: '浏览器不允许保存本机记录。请关闭无痕模式或检查站点存储权限。',
  };
  const invalid = {
    unknown: ['没听清猫狗的叫声', '试着靠近一点，关小电视或音乐，再录一段清晰、自然的叫声。'],
    mixed: ['听到了不同的叫声', '请只选取一只宠物发声的片段，避免把不同的声音混在一起。'],
    speech: ['人声可能盖住了叫声', '录音时先暂停交谈，等宠物自然发声，也可以选取没有说话声的片段。'],
    quiet: ['声音太轻了', '请检查麦克风是否开启，选择安静的环境，靠近一点再试。'],
    clipped: ['声音有些失真', '这段录音里有较多爆音。把设备移远一点，等它下次自然叫唤。'],
    short: ['录音太短了', '请留出一点前后空白，录下完整的一声。建议录制 3–10 秒。'],
    long: ['请选择要听的片段', '每次最多分析 30 秒，可以选一段叫声最清晰的部分。'],
  };
  let preference = 'auto',
    phase = 'idle',
    serial = 0,
    capture = null,
    tick = 0,
    autostop = 0;
  let source = null,
    active = null,
    report = null,
    observation = '',
    storedId = null,
    clipStart = 0,
    shownPreference = 'auto';
  let previousFocus = null,
    closing = null,
    toastTimer = 0;
  const dialog = $('dialog'),
    modal = $('modalBody');
  const setText = (el, t) => {
    if (el.textContent !== t) el.textContent = t;
  };
  function tell(t) {
    $('announce').textContent = t;
  }
  function toast(t) {
    clearTimeout(toastTimer);
    $('toast').textContent = t;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => {
      $('toast').hidden = true;
    }, 2600);
  }
  function showError(e) {
    const code = e?.codeName || e?.name || e;
    if (code === 'cancelled') return;
    const t = errorCopy[code] || '暂时无法读取声音。请再试一次，或选择本机音频。';
    $('message').textContent = t;
    $('message').hidden = false;
    if (
      ['NotAllowedError', 'insecure', 'NotFoundError', 'NotReadableError', 'SecurityError'].includes(code)
    ) {
      const btn = document.createElement('button');
      btn.className = 'link';
      btn.textContent = '查看录音帮助';
      btn.onclick = () => help('microphone');
      $('message').append(' ', btn);
      if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
        const btn = document.createElement('button');
        btn.className = 'link';
        btn.textContent = '调用系统录音';
        btn.onclick = () => $('capture').click();
        $('message').append('　', btn);
      }
    }
  }
  function setPreference(key) {
    preference = key;
    all('[data-pet]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pet === key)));
  }
  function state(next, info = '') {
    phase = next;
    stage.dataset.state = next;
    const idle = next === 'idle',
      result = next === 'result',
      recording = next === 'recording';
    const busy = !idle && !result && !recording;
    $('home').hidden = result;
    $('result').hidden = !result;
    $('message').hidden = true;
    $('idleActions').hidden = !idle;
    $('activeActions').hidden = idle || result;
    $('stop').hidden = !recording;
    $('clock').hidden = busy;
    $('busy').hidden = !busy;
    $('progressText').textContent = info;
    $('homePreferences').hidden = !idle;
    $('tips').hidden = result || idle;
    $('tips').querySelector('span').textContent = recording
      ? '录满 15 秒将自动停止并分析'
      : next === 'requesting'
        ? '浏览器可能会询问麦克风权限'
        : busy
          ? '音频始终留在你的设备上'
          : '建议在安静环境下录制 3–10 秒';
    all('[data-pet]').forEach((b) => (b.disabled = !idle));
    all('[data-demo]').forEach((b) => {
      b.disabled = !idle && !result;
      const activeDemo = result && source?.type === 'demo' && source?.pet === b.dataset.demo;
      if (!activeDemo && b.classList.contains('active')) {
        b.querySelector('svg').outerHTML = icon('play');
        b.setAttribute('aria-label', '播放并分析' + (b.dataset.demo === 'cat' ? '猫' : '狗') + '叫示例');
      }
      b.classList.toggle('active', !!activeDemo);
    });
    $('openHistory').disabled = !idle && !result;
    $('openHelp').disabled = !idle && !result;
    if (idle) {
      $('elapsed').textContent = '00:00';
      bars(canvas);
    }
    if (busy) {
      bars(canvas);
      tell(info);
    }
  }
  function silence() {
    voice.cancel();
    clearTimeout(autostop);
    cancelAnimationFrame(tick);
    capture?.cancel();
    capture = null;
    play.dispose();
    trimPlay.dispose();
    A.cancel();
  }
  function clear() {
    serial++;
    silence();
    source = active = report = storedId = null;
    observation = '';
    clipStart = 0;
    $('result').replaceChildren();
    $('file').value = '';
    $('capture').value = '';
    setPreference(preference);
    state('idle');
  }
  function resetFocus() {
    clear();
    $('record').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
  }
  function fail(e, id) {
    if (id !== serial) return;
    clear();
    showError(e);
  }
  function drawMic(id) {
    const n = canvas.clientWidth < 340 ? 47 : 63;
    const levels = fill(n, () => 0.03);
    let sample = 0;
    const update = (now) => {
      if (id !== serial || phase !== 'recording') return;
      const elapsed = Math.max(0, (performance.now() - capture.started) / 1000);
      setText($('elapsed'), fmt(Math.min(elapsed, A.LIMIT)));
      if (now - sample > (reduce.matches ? 120 : 44)) {
        levels.shift();
        levels.push(capture.volume());
        bars(canvas, levels, 'record');
        sample = now;
      }
      if (elapsed >= A.LIMIT) finishRecording();
      else tick = requestAnimationFrame(update);
    };
    tick = requestAnimationFrame(update);
    autostop = setTimeout(
      () => {
        if (id === serial) finishRecording();
      },
      A.LIMIT * 1000 + 30,
    );
  }
  async function record() {
    if (phase !== 'idle') return;
    if (autoRead) A.enable();
    const id = ++serial;
    const rec = (capture = new A.Recorder());
    state('requesting', '等待麦克风权限…');
    $('cancel').focus({ preventScroll: true });
    const hint = setTimeout(() => {
      if (id !== serial || phase !== 'requesting') return;
      $('tips').querySelector('span').textContent = '没有弹窗？请检查浏览器权限，或取消后导入音频';
      tell('请检查浏览器是否允许使用麦克风，或取消后导入音频。');
    }, 9000);
    try {
      await rec.start(() => {
        if (id === serial) {
          if (phase === 'recording') finishRecording();
          else fail(A.failure('noinput'), id);
        }
      });
      if (id !== serial) {
        rec.cancel();
        return;
      }
      state('recording');
      tell('正在录音，点击停止并分析即可结束。');
      $('stop').focus({ preventScroll: true });
      drawMic(id);
      A.prime().catch(() => {});
    } catch (e) {
      rec.cancel();
      fail(e, id);
    } finally {
      clearTimeout(hint);
    }
  }
  async function finishRecording() {
    if (phase !== 'recording' || !capture) return;
    if (autoRead) A.enable();
    const id = serial,
      rec = capture;
    clearTimeout(autostop);
    cancelAnimationFrame(tick);
    state('reading', '正在整理录音…');
    try {
      const mono = await rec.finish();
      if (id !== serial) return;
      capture = null;
      startAudio(mono.subarray(0, A.RATE * A.LIMIT), { type: 'mic' }, id);
    } catch (e) {
      fail(e, id);
    }
  }
  async function receive(file) {
    if (!file || !['idle', 'result'].includes(phase)) return;
    clear();
    if (autoRead) A.enable();
    const id = serial;
    state('reading', '正在读取音频…');
    try {
      const audio = await A.fileAudio(file);
      if (id !== serial) return;
      startAudio(audio, { type: 'file' }, id);
    } catch (e) {
      fail(e, id);
    }
  }
  async function demo(pet) {
    if (!['idle', 'result'].includes(phase)) return;
    if (phase === 'result' && source?.type === 'demo' && source.pet === pet && active === source.pcm) {
      voice.cancel();
      play.toggle();
      return;
    }
    clear();
    A.enable();
    const id = serial;
    state('reading', '正在读取示例…');
    try {
      const audio = await A.decode(await A.asset('demo/' + pet + '.wav'));
      if (id !== serial) return;
      startAudio(audio, { type: 'demo', pet }, id);
    } catch (e) {
      fail(e, id);
    }
  }
  function startAudio(pcm, meta, id) {
    if (id !== serial) return;
    source = { ...meta, pcm };
    active = pcm;
    if (pcm.length > A.RATE * 30) {
      state('idle');
      openTrim(true);
      return;
    }
    run(pcm, meta.type === 'demo' ? 'auto' : preference, 0, meta.type === 'demo');
  }
  async function run(pcm, choice, start = 0, autoplay = false) {
    voice.cancel();
    variation = 0;
    if (autoRead) {
      A.enable();
      voice.prepare();
    }
    const id = ++serial;
    active = pcm;
    shownPreference = choice;
    clipStart = start;
    report = storedId = null;
    observation = '';
    state('analyzing', '正在辨认叫声…');
    play.setup(active, null);
    if (autoplay) play.play();
    const part = amplitudes(active, canvas.clientWidth < 340 ? 47 : 63);
    bars(canvas, part, 'audio', 0);
    try {
      const result = await A.analyze(active, choice, (p) => {
        if (id !== serial) return;
        bars(canvas, part, 'audio', p);
        setText($('progressText'), p < 0.6 ? '正在辨认叫声…' : '正在分析声音特征…');
      });
      if (id !== serial) return;
      report = result;
      renderResult();
    } catch (e) {
      fail(e, id);
    }
  }
  function amplitudes(pcm, n) {
    let top = 0.00001;
    const a = fill(n, (i) => {
      let sum = 0,
        start = Math.floor((i * pcm.length) / n),
        end = Math.floor(((i + 1) * pcm.length) / n);
      for (let j = start; j < end; j++) sum += pcm[j] * pcm[j];
      const rms = Math.sqrt(sum / Math.max(1, end - start));
      top = Math.max(rms, top);
      return rms;
    });
    return a.map((v) => Math.max(0.055, (v / top) ** 0.58 * 0.92));
  }
  function htmlButton(id, cls, ico, name) {
    return (
      '<button id="' +
      id +
      '" class="' +
      cls +
      '">' +
      (ico ? icon(ico) : '') +
      '<span>' +
      name +
      '</span></button>'
    );
  }
  function audioPlayer() {
    return (
      '<div class="listen"><button id="listen" class="listenBtn" aria-label="播放录音">' +
      icon('play') +
      '</button>' +
      '<div class="track"><canvas id="playWave" aria-hidden="true"></canvas><input type="range" id="seek" aria-label="播放进度" min="0" max="' +
      active.length +
      '" step="1" value="0"></div>' +
      '<span class="length" id="durationText">' +
      (active.length / A.RATE).toFixed(1) +
      ' 秒</span>' +
      '<button id="trim" class="round" aria-label="选取音频片段" title="选取音频片段">' +
      icon('trim') +
      '</button></div>'
    );
  }
  function bindPlayer() {
    const c = $('playWave'),
      seek = $('seek'),
      btn = $('listen');
    const v = amplitudes(active, Math.max(33, Math.floor(c.clientWidth / 5.7)));
    let lastPlaying = null,
      lastFrame = -1;
    play.listen((secs, playing) => {
      if (!btn.isConnected) return;
      const total = active.length / A.RATE;
      const fraction = secs / total;
      if (lastPlaying !== playing) {
        btn.innerHTML = icon(playing ? 'pause' : 'play');
        btn.setAttribute('aria-label', playing ? '暂停录音' : '播放录音');
        const demoButton = stage.querySelector('.bubble.active');
        if (demoButton) {
          demoButton.querySelector('svg').outerHTML = icon(playing ? 'pause' : 'play');
          demoButton.setAttribute(
            'aria-label',
            (playing ? '暂停' : '播放') + (demoButton.dataset.demo === 'cat' ? '猫' : '狗') + '叫示例',
          );
        }
        lastPlaying = playing;
      }
      if (secs === 0 || Math.round(v.length * fraction) !== lastFrame) {
        bars(c, v, 'audio', fraction);
        lastFrame = Math.round(v.length * fraction);
      }
      seek.value = String(Math.round(secs * A.RATE));
      seek.setAttribute('aria-valuetext', secs.toFixed(1) + ' 秒，共 ' + total.toFixed(1) + ' 秒');
      setText($('durationText'), playing || secs > 0 ? fmt(secs, total < 1) : total.toFixed(1) + ' 秒');
    });
    btn.onclick = () => {
      voice.cancel();
      play.toggle();
    };
    seek.oninput = () => {
      voice.cancel();
      play.seek(+seek.value / A.RATE);
    };
    $('trim').onclick = () => openTrim(false);
    $('trim').disabled = source.pcm.length / A.RATE < 0.5;
  }

  function openModal(title, body, after = null) {
    voice.cancel();
    if (!dialog.open) previousFocus = document.activeElement;
    play.stop(false);
    trimPlay.dispose();
    $('modalTitle').textContent = title;
    modal.innerHTML = body;
    closing = after;
    if (!dialog.open) dialog.showModal();
    $('modalTitle').focus({ preventScroll: true });
    modal.scrollTop = 0;
  }
  function closeModal() {
    if (!dialog.open) return;
    voice.cancel();
    const fn = closing;
    closing = null;
    dialog.close();
    trimPlay.dispose();
    modal.replaceChildren();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    fn?.();
  }
  $('closeDialog').onclick = closeModal;
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      closeModal();
  });
  function openTrim(initial) {
    const full = source.pcm,
      duration = full.length / A.RATE;
    let from = initial ? 0 : clipStart,
      to = initial ? Math.min(duration, 30) : Math.min(duration, from + active.length / A.RATE);
    const slider = (name, label, val) =>
      '<label class="slider" for="' +
      name +
      '">' +
      label +
      '<output id="' +
      name +
      'Time"></output></label><input type="range" id="' +
      name +
      '" step=".01" min="0" max="' +
      duration +
      '" value="' +
      val +
      '">';
    openModal(
      '选取音频片段',
      '<p>把叫声最清楚的部分选出来，每次最多分析 30 秒。</p>' +
        '<div class="trim-figure"><canvas id="trimWave" aria-hidden="true"></canvas><span id="selectedArea"></span></div>' +
        slider('startAt', '起点', from) +
        slider('endAt', '终点', to) +
        '<div class="range-foot"><span id="chosenLength"></span><button id="resetTrim" class="link">重置选区</button></div>' +
        '<div class="controls">' +
        htmlButton('confirmTrim', 'action primary', 'auto', '分析选段') +
        htmlButton('previewTrim', 'action secondary', 'play', '试听选段') +
        '</div>',
      () => {
        if (initial) clear();
      },
    );
    bars($('trimWave'), amplitudes(full, 108), 'audio', 1);
    const seq = () =>
      full.subarray(Math.round(from * A.RATE), Math.min(full.length, Math.round(to * A.RATE)));
    const adjust = () => {
      $('startAt').value = String(from);
      $('endAt').value = String(to);
      $('startAtTime').textContent = fmt(from, true);
      $('endAtTime').textContent = fmt(to, true);
      $('startAt').setAttribute('aria-valuetext', fmt(from, true));
      $('endAt').setAttribute('aria-valuetext', fmt(to, true));
      $('chosenLength').textContent =
        '已选 ' + (to - from).toFixed(1) + ' 秒，共 ' + duration.toFixed(1) + ' 秒';
      const mask = $('selectedArea');
      mask.style.left = (100 * from) / duration + '%';
      mask.style.width = (100 * (to - from)) / duration + '%';
      let prev;
      trimPlay.setup(seq(), (t, running) => {
        if (!$('previewTrim')) return;
        if (prev !== running) {
          $('previewTrim').innerHTML =
            icon(running ? 'pause' : 'play') + (running ? '暂停试听' : '试听选段');
          prev = running;
        }
        mask.style.setProperty('--pos', (100 * t) / (to - from) + '%');
      });
    };
    $('startAt').oninput = (e) => {
      from = clamp(+e.target.value, 0, duration - 0.4);
      to = clamp(to, from + 0.4, Math.min(duration, from + 30));
      adjust();
    };
    $('endAt').oninput = (e) => {
      to = clamp(+e.target.value, 0.4, duration);
      from = clamp(from, Math.max(0, to - 30), to - 0.4);
      adjust();
    };
    $('resetTrim').onclick = () => {
      from = 0;
      to = Math.min(duration, 30);
      adjust();
    };
    $('previewTrim').onclick = () => trimPlay.toggle();
    $('confirmTrim').onclick = () => {
      closing = null;
      closeModal();
      run(seq(), initial ? preference : shownPreference, from);
    };
    adjust();
  }

  // Situations are stated by the listener. They never enter the acoustic model.
  const lineFor = () => PawLines.generate(report, scene, observation, variation);
  function updateSaved() {
    if (storedId && $('save')) {
      $('save').disabled = false;
      $('save').innerHTML = icon('save') + '更新结果';
    }
  }

  function syncPreferences() {
    all('.preferences').forEach((box) => {
      const select = box.querySelector('select');
      if (!select) return;
      select.value = scene;
      box.querySelector('.chosenScene').textContent =
        scene === 'auto' ? '选择场景' : PawLines.scenes[scene];
      box.querySelector('.pickScene').classList.toggle('chosen', scene !== 'auto');
      const b = box.querySelector('.autoRead');
      b.setAttribute('aria-checked', String(autoRead));
      b.innerHTML =
        icon(autoRead ? 'speaker' : 'quiet') + '自动播报<span class="switch" aria-hidden="true"></span>';
    });
  }
  function preferences(box) {
    box.innerHTML =
      '<label class="pickScene">' +
      icon('scene') +
      '<span class="chosenScene"></span>' +
      icon('down') +
      '<select aria-label="选择当时的场景">' +
      Object.entries(PawLines.scenes)
        .map(([key, name]) => '<option value="' + key + '">' + name + '</option>')
        .join('') +
      '</select></label><button class="autoRead" role="switch" aria-label="自动播报心声"></button>';
    syncPreferences();
    const select = box.querySelector('select');
    select.onchange = () => {
      scene = Object.hasOwn(PawLines.scenes, select.value) ? select.value : 'auto';
      variation = 0;
      syncPreferences();
      if (phase === 'result') {
        updateSaved();
        changeLine();
      }
    };
    box.querySelector('.autoRead').onclick = () => {
      autoRead = !autoRead;
      try {
        if (autoRead) localStorage.removeItem(readKey);
        else localStorage.setItem(readKey, 'off');
      } catch {}
      syncPreferences();
      if (!autoRead) voice.cancel();
      else if (phase === 'result' && lineFor()) {
        A.enable();
        voice.speak(lineFor(), $('voicePlay'), play.playing);
      }
      tell(autoRead ? '已开启心声自动播报' : '已关闭自动播报，仍可点喇叭试听');
    };
  }

  function paintVoice(btn, mode, line) {
    const active = mode === 'playing' || mode === 'loading';
    const stateText = {
      idle: '点击播放',
      loading: '正在准备',
      queued: '原声结束后播放',
      playing: '播放中',
      retry: '点击重试',
    };
    btn.dataset.voiceState = mode;
    btn.setAttribute('aria-label', (active ? '停止心声' : '播放心声') + '，' + line.text);
    btn.querySelector('.voiceIcon').innerHTML =
      mode === 'loading'
        ? '<span class="spinner"></span>'
        : mode === 'playing'
          ? '<span class="voiceBars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
          : icon('speaker');
    btn.querySelector('.voiceState').textContent = stateText[mode];
  }

  function voiceCard(historyIndex) {
    const saved = Number.isInteger(historyIndex);
    return (
      '<div class="voiceCard">' +
      '<button class="sayLine" ' +
      (saved ? 'data-hear="' + historyIndex + '"' : 'id="voicePlay"') +
      '><span class="voiceIcon"></span><span class="voiceBody">' +
      '<span class="voiceLabel">拟人心声 · <span class="voiceState"></span></span>' +
      '<span class="voiceWords"' +
      (saved ? '' : ' id="voiceText" aria-live="polite"') +
      '></span></span></button>' +
      (saved
        ? ''
        : '<button id="another" aria-label="换一句心声">' + icon('shuffle') + '换一句</button>') +
      '</div>'
    );
  }

  function bindLine(button, line) {
    const words = button.querySelector('.voiceWords');
    words.textContent = '“' + line.text + '”';
    words.lang = /^[A-Za-z]/.test(line.text) ? 'en' : 'zh-CN';
    paintVoice(button, 'idle', line);
    button.onclick = () => voice.toggle(line, button);
  }
  function changeLine(waitForOriginal = false) {
    voice.cancel();
    const line = lineFor();
    if (!line || !$('voicePlay')) return;
    const [title, note] = impression(report, scene, observation);
    $('outcome').textContent = title;
    $('result').querySelector('.summary').textContent = note;
    bindLine($('voicePlay'), line);
    if (autoRead) voice.speak(line, $('voicePlay'), waitForOriginal);
  }

  function savedLine(r) {
    if (r.voiceVersion !== 1) return null;
    return PawLines.generate(r, r.scene, r.cue, r.variation);
  }

  function impression(r, situation = 'auto', cue = '') {
    const acoustic = reading(r);
    if (situation === 'auto' && !cue) return acoustic;
    const key = PawLines.generate(r, situation, cue)?.key;
    const headline = {
      fear: '可能有点害怕',
      space: '可能想保持距离',
      alarm: '可能在提醒你',
      look: '可能对周围很好奇',
      gift: '可能对礼物很好奇',
      sniff: '可能在打量新东西',
      hungry: '可能在催你开饭',
      meal: '可能在期待开饭',
      welcome: '可能在迎接你',
      stay: '可能想让你陪陪它',
      door: '可能在留意门外',
      knock: '可能在提醒你看门口',
      storm: '可能被雷声吓到了',
      thunder: '可能在留意雷声',
      brush: '可能在回应梳毛',
      rest: '可能想慢下来',
      call: '可能想听见你的回应',
      answer: '可能正在呼唤你',
      close: '可能想和你亲近',
      play: '可能还想继续玩',
    }[key];
    if (!headline || headline === acoustic[0]) return acoustic;
    const note = {
      fear: '后退和躲避提示它可能想要更多空间。',
      space: '如果身体也绷紧了，先给它一点距离。',
      alarm: '它盯着的方向，可能正是引起它注意的地方。',
      look: '看看它是在凑近观察，还是在原地警觉地盯着。',
      gift: '放下礼物，看看它会不会自己凑近闻一闻。',
      sniff: '面对新东西，它可能还想先观察一会儿。',
      hungry: '看看它有没有在你和饭碗之间来回张望。',
      meal: '它注意的是你手里的食物，还是你接下来的动作？',
      welcome: '你刚回来，它可能正想引起你的注意。',
      stay: '停一停，看看它会不会继续往你身边靠。',
      door: '门外的新声音也许引起了它的注意。',
      knock: '它可能在对门外的声音作出反应。',
      storm: '突然的雷声容易让它紧张，留一个安静的角落给它。',
      thunder: '观察雷声响起时，它是看向窗外，还是往你身边靠。',
      brush: '先停一下梳子，看看它是主动蹭过来还是想走开。',
      rest: '玩耍时停一停，看看它还想不想继续。',
      call: '独处时的呼唤也可能是在寻找熟悉的声音。',
      answer: '试着轻声答应它，看看它会不会停下来听。',
      close: '它放松地靠近你，可能是在邀请你互动。',
      play: '停下手里的玩具，看看它会不会主动邀请你继续。',
    }[key];
    return [headline, '单听叫声，' + acoustic[0] + '。' + note];
  }

  const actions = {
    near: {
      name: '放松靠近',
      cat: '如果它竖着尾巴、放松地蹭过来，可能愿意和你互动。先让它自己决定靠多近。',
      dog: '如果它身体柔软、主动靠近或做出游戏鞠躬，叫声更可能带着期待。可以停下来，看看它是否继续邀请你。',
    },
    alert: {
      name: '盯着一处',
      cat: '耳朵朝前、盯着一处，可能是好奇或警觉。看看它关注的地方有没有新动静。',
      dog: '如果它定住身体、持续盯着门窗，可能在警觉或提醒你。可以先减少周围的刺激。',
    },
    away: {
      name: '后退躲开',
      cat: '如果它后退、耳朵向后贴，可能有点紧张。先停下接触，给它留出安静的退路。',
      dog: '后退、夹尾或身体僵硬可能表示紧张。先停止靠近，让它有空间离开。',
    },
  };
  function reading(r) {
    if (r.weak)
      return [
        '还看不清它的心情',
        '这段录音里有疑似' + kinds[r.kind] + '，但声音不够突出，这次先不配音。可以选取更清晰的片段再听。',
      ];
    if (r.kind === 'hiss')
      return ['可能有些戒备', '这段声音像嘶叫。先停下接触，看看它是否压低身体、想要躲开。'];
    if (r.kind === 'purr')
      return [
        '可能在放松或自我安抚',
        '呼噜声常伴随亲近行为，紧张或不适时也可能出现。看看它是否主动靠近、身体放松。',
      ];
    if (r.kind === 'caterwaul')
      return ['听到一声长长的呼唤', '这类长声呼叫可能和周围的变化有关。观察它是否在来回走动或避开接触。'];
    if (r.kind === 'growl')
      return ['可能有些戒备', '低吼也会出现在玩耍中。先给它一点空间，再观察身体是否僵硬。'];
    if (r.kind === 'whine')
      return ['可能在寻求回应', '呜咽声可以伴随期待或不安。看看它是主动接近你，还是试图退开。'];
    if (r.kind === 'howl')
      return [
        '可能在呼应周围的声音',
        '听到较长的嚎叫。留意附近是否也有犬声或其他持续的声音，很难仅凭嚎叫区分情绪。',
      ];
    if (r.species === 'cat') {
      if (r.usable && r.label === 'alone')
        return [
          '可能在寻求回应',
          '叫声更像样本里猫咪独处时的呼唤。可以轻声回应，看看它是否靠近，或仍在四处张望。',
        ];
      if (r.usable && r.label === 'wait')
        return [
          '可能有所期待',
          '叫声有些像等食时的喵叫，也很容易和互动时的叫声混淆。可以看看它在关注你还是食盆。',
        ];
      if (r.usable && r.label === 'brush')
        return [
          '可能在回应互动',
          '这段声音和被梳毛时的样本较像。留意它是往你身边蹭，还是甩尾、想要走开。',
        ];
      return [
        r.bursts.length > 1 ? '像是在反复呼唤' : '听到一声招呼',
        '这段猫叫在几种情境中都很常见。它可能在寻求关注，还需要看看耳朵和尾巴的动作。',
      ];
    }
    if (r.usable && r.label === 'high')
      return [
        '情绪可能比较激动',
        '这段犬声更像兴奋程度较高的样本。玩得开心和突然警觉都可能这样叫，看看它的身体是否放松。',
      ];
    if (r.usable && r.label === 'low')
      return [
        '听起来比较平缓',
        '这段犬声更像兴奋程度较低的样本。安静的叫声也可能是犹豫，留意它是否愿意靠近。',
      ];
    if (r.usable && r.label === 'middle')
      return [
        '可能正在留意周围',
        '这段声音更接近中等兴奋程度的犬声。看看它的视线落在哪里，有没有突然停下动作。',
      ];
    return [
      r.bursts.length >= 3 ? '像是在连续提醒你' : '情绪还不明确',
      '这段犬声可能出现在期待或警觉时，兴奋程度也难以分清。可以结合它当时的动作再判断。',
    ];
  }
  function feedback(r) {
    return (
      '<section class="context"><h3>它当时在做什么？<small>可选</small></h3><div class="cues">' +
      Object.entries(actions)
        .map(
          ([k, a]) =>
            '<button data-cue="' +
            k +
            '" aria-pressed="' +
            (observation === k) +
            '">' +
            a.name +
            '</button>',
        )
        .join('') +
      '</div><p class="extra" id="extra" aria-live="polite" hidden></p></section>'
    );
  }
  function detail(r) {
    const duration = r.duration.toFixed(1),
      count = r.bursts.length;
    const tags = [
      ['发声片段', count + ' 段'],
      ['频谱峰值', r.peakHz + ' Hz'],
      ['录音时长', duration + ' 秒'],
    ];
    return (
      '<div class="evidence">' +
      tags.map(([label, v]) => '<div><b>' + v + '</b><span>' + label + '</span></div>').join('') +
      '</div>'
    );
  }
  function explanation(r) {
    let s = '判断仅供观察参考';
    if (r.clipping) s = '录音有轻微失真';
    else if (r.speech) s = '夹杂人声，判断需谨慎';
    else if (r.weak) s = '声音线索较弱';
    return (
      '<button id="why" class="link why" aria-haspopup="dialog">' +
      icon('hint') +
      s +
      ' · 查看依据</button>'
    );
  }
  function statusTitle(r) {
    return (
      '<div class="result-label">' +
      icon(r.species) +
      '<span>' +
      (r.weak ? '疑似' : '') +
      pets[r.species] +
      ' · ' +
      kinds[r.kind] +
      '</span><span class="result-source">' +
      sources[source.type] +
      (clipStart > 0 || active !== source.pcm ? '选段' : '') +
      '</span></div>'
    );
  }
  function renderResult() {
    state('result');
    const r = report,
      ok = r.status === 'ok',
      mismatch = r.status === 'mismatch';
    const msg = ok
      ? impression(r, scene, observation)
      : mismatch
        ? [
            '更像是' + (r.species === 'cat' ? '猫叫' : '狗叫'),
            '这段声音与所选宠物不符。可以按识别到的物种重新分析，或换一段录音。',
          ]
        : invalid[r.status] || invalid.unknown;
    const intro = ok ? statusTitle(r) : '<div class="result-label">' + icon('auto') + '声音检查</div>';
    const actionsHTML =
      htmlButton('again', 'action ' + (ok ? 'primary' : 'secondary'), 'again', '再测一次') +
      (ok
        ? htmlButton('save', 'action secondary', 'save', '保存结果')
        : mismatch
          ? htmlButton('useDetected', 'action primary', r.species, '按' + pets[r.species] + '分析')
          : htmlButton('newFile', 'action primary', 'file', '换段音频'));
    $('result').innerHTML =
      intro +
      '<h2 tabindex="-1" id="outcome">' +
      msg[0] +
      '</h2>' +
      (lineFor() ? voiceCard() + '<div id="resultPreferences" class="preferences"></div>' : '') +
      '<p class="summary">' +
      msg[1] +
      '</p>' +
      audioPlayer() +
      (ok ? (r.weak ? detail(r) : '') + feedback(r) : '') +
      '<div class="controls">' +
      actionsHTML +
      '</div>' +
      (ok ? explanation(r) : '');
    $('again').onclick = resetFocus;
    if (ok) {
      $('save').onclick = saveReport;
      $('why').onclick = () => why(r);
      if (lineFor()) {
        preferences($('resultPreferences'));
        $('another').onclick = () => {
          variation = (lineFor().index + 1) % 3;
          updateSaved();
          changeLine();
        };
        changeLine(true);
      }
      all('[data-cue]').forEach(
        (el) =>
          (el.onclick = () => {
            const oldLine = lineFor();
            observation = observation === el.dataset.cue ? '' : el.dataset.cue;
            all('[data-cue]').forEach((s) =>
              s.setAttribute('aria-pressed', String(observation === s.dataset.cue)),
            );
            $('extra').hidden = !observation;
            $('extra').textContent = observation ? actions[observation][r.species] : '';
            variation =
              observation === 'near' &&
              oldLine &&
              oldLine.key === lineFor()?.key &&
              !['fear', 'space'].includes(oldLine.key)
                ? 1
                : 0;
            updateSaved();
            changeLine();
          }),
      );
    } else if (mismatch) {
      $('useDetected').onclick = () => run(active, r.species, clipStart);
    } else $('newFile').onclick = () => $('file').click();
    bindPlayer();
    $('outcome').focus({ preventScroll: true });
    tell(msg[0] + '。' + msg[1]);
    if ($('card').getBoundingClientRect().top < 0) $('card').scrollIntoView({ block: 'start' });
  }

  const historyKey = 'pawtone:entries:1';
  function historyItems() {
    try {
      const items = JSON.parse(localStorage.getItem(historyKey) || '[]');
      if (!Array.isArray(items)) return [];
      return items
        .filter(
          (d) =>
            d &&
            ['cat', 'dog'].includes(d.species) &&
            Object.hasOwn(kinds, d.kind) &&
            Array.isArray(d.bursts) &&
            typeof d.id === 'string' &&
            Number.isFinite(d.at) &&
            Math.abs(d.at) < 8.64e15 &&
            Number.isFinite(d.duration) &&
            Number.isFinite(d.peakHz) &&
            Object.hasOwn(sources, d.source) &&
            (!d.scene || Object.hasOwn(PawLines.scenes, d.scene)) &&
            (!d.cue || Object.hasOwn(actions, d.cue)),
        )
        .slice(0, 50);
    } catch {
      return [];
    }
  }
  function storeItems(items) {
    try {
      if (items.length) localStorage.setItem(historyKey, JSON.stringify(items.slice(0, 50)));
      else localStorage.removeItem(historyKey);
      return true;
    } catch {
      toast(errorCopy.save);
      return false;
    }
  }
  function saveReport() {
    if (!report || report.status !== 'ok') return;
    const items = historyItems();
    const id = storedId || Date.now() + '-' + Math.random().toString(36).slice(2, 9);
    const data = { ...report, id, at: Date.now(), cue: observation, source: source.type };
    if (lineFor()) Object.assign(data, { scene, variation: lineFor().index, voiceVersion: 1 });
    if (!storeItems([data, ...items.filter((i) => i.id !== id)])) return;
    storedId = id;
    $('save').disabled = true;
    $('save').innerHTML = icon('done') + '已保存';
    toast('已保存到本机记录，未保存录音');
  }
  function forgetCurrent() {
    if (!storedId || historyItems().some((item) => item.id === storedId)) return;
    storedId = null;
    if ($('save')) {
      $('save').disabled = false;
      $('save').innerHTML = icon('save') + '保存结果';
    }
  }
  const stamp = (t) =>
    new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(t));
  function showHistory() {
    const items = historyItems();
    if (!items.length) {
      openModal(
        '分析记录',
        '<div class="empty">' +
          icon('history') +
          '<h3>还没有保存的记录</h3><p>分析后点击「保存结果」，就能在这里回看。只在当前浏览器保留结果，不保存原始录音。</p>' +
          htmlButton('backHome', 'action primary', null, phase === 'result' ? '返回分析结果' : '去听听') +
          '</div>',
      );
      $('backHome').onclick = closeModal;
      return;
    }
    openModal(
      '分析记录',
      '<p class="fine">只保留这个浏览器里最近保存的 50 条结果，不保存音频。</p>' +
        '<div class="entries">' +
        items
          .map(
            (r, i) =>
              '<details><summary><span class="peticon">' +
              icon(r.species) +
              '</span><span><b>' +
              (savedLine(r) ? impression(r, r.scene, r.cue)[0] : reading(r)[0]) +
              '</b><small>' +
              kinds[r.kind] +
              ' · ' +
              sources[r.source] +
              ' · ' +
              stamp(r.at) +
              '</small></span></summary>' +
              (savedLine(r) ? voiceCard(i) : '') +
              (r.scene && r.scene !== 'auto'
                ? '<p><b>当时的场景</b>　' + PawLines.scenes[r.scene] + '</p>'
                : '') +
              '<p>' +
              (savedLine(r) ? impression(r, r.scene, r.cue)[1] : reading(r)[1]) +
              '</p>' +
              detail(r) +
              (r.cue
                ? '<p><b>' + actions[r.cue].name + '</b>　' + actions[r.cue][r.species] + '</p>'
                : '') +
              '<button data-remove="' +
              i +
              '" class="link danger">' +
              icon('remove') +
              '删除这条记录</button></details>',
          )
          .join('') +
        '</div>' +
        '<button class="link danger" id="clearAll">' +
        icon('remove') +
        '清空记录</button>',
    );
    all('[data-hear]', modal).forEach((btn) => {
      const item = items[Number(btn.dataset.hear)];
      bindLine(btn, savedLine(item));
      const container = btn.closest('details');
      container.addEventListener('toggle', () => {
        if (!container.open && ['playing', 'loading'].includes(btn.dataset.voiceState)) voice.cancel();
      });
    });
    all('[data-remove]', modal).forEach(
      (btn) =>
        (btn.onclick = () => {
          const item = items[Number(btn.dataset.remove)];
          if (btn.dataset.confirm !== '1') {
            btn.dataset.confirm = '1';
            btn.textContent = '确认删除这条记录';
            return;
          }
          if (storeItems(historyItems().filter((r) => r.id !== item.id))) {
            forgetCurrent();
            showHistory();
          }
        }),
    );
    $('clearAll').onclick = () => {
      openModal(
        '清空记录？',
        '<p>会删除这个浏览器里的全部分析记录，删除后无法恢复。</p><div class="controls">' +
          htmlButton('keep', 'action secondary', null, '取消') +
          htmlButton('erase', 'action stop', null, '确认清空') +
          '</div>',
      );
      $('keep').onclick = showHistory;
      $('erase').onclick = () => {
        if (storeItems([])) {
          forgetCurrent();
          showHistory();
        }
      };
    };
  }
  const external = (url, name) =>
    '<a href="' + url + '" rel="noreferrer noopener" target="_blank">' + name + '</a>';
  function why(r) {
    const cat = r.species === 'cat';
    const special = ['purr', 'hiss', 'caterwaul', 'howl', 'growl', 'whine'].includes(r.kind);
    const model = r.weak
      ? '目前只能辨认疑似的叫声，无法可靠推断它的心情。'
      : special
        ? '这类声音用叫声类型和行为资料解释，情境与兴奋程度模型都不直接用于这条判断。'
        : !r.usable
          ? '几个可能的情况难以区分，或声音较弱。这次只描述声音线索，不指定单一情境。'
          : cat
            ? '它更接近「' +
              { alone: '在陌生环境独处', brush: '主人梳毛', wait: '等待食物' }[r.label] +
              '」时采集的样本。相似的叫声也会出现在其他场景。'
            : '这段声音与观察者标注为「' +
              { low: '低', middle: '中等', high: '高' }[r.label] +
              '兴奋程度」的样本较接近。声音无法可靠区分愉快和紧张。';
    openModal(
      '这次是怎么判断的？',
      '<div class="prose"><h3>听到的声音</h3><p>' +
        (r.weak ? '疑似听到' : '识别到') +
        pets[r.species] +
        '的' +
        kinds[r.kind] +
        '。' +
        (r.speech ? '录音里也有疑似人声，可以剪去后重试。' : '') +
        (r.clipping ? '有少量爆音，下次可稍微离远一些。' : '') +
        '</p>' +
        detail(r) +
        '<p class="fine">发声片段按响度和间隔估计，相邻几声可能合并。频谱峰值取这些片段中能量最强频率的中位数。音高、音量都不能单独决定情绪。</p>' +
        '<h3>单听叫声</h3><p>' +
        reading(r)[0] +
        '。' +
        reading(r)[1] +
        '</p><p>' +
        model +
        '</p><p>你选的场景和动作会影响拟人心声和观察建议，不会修改模型对声音的判断。心声是为这段情境搭配的台词，无法验证宠物真正想说什么。</p>' +
        '<h3>适用范围</h3><p>' +
        (cat
          ? '猫咪模型只比较三种喵叫场景。按猫分别留出测试，有 267 / 440 段与原场景一致。'
          : '狗狗模型只给出兴奋程度线索。对柴犬、哈士奇的留出录音，三档判断有 99 / 197 段与观察者标注一致。') +
        '这些数字只衡量与数据标签的一致程度。</p></div>' +
        '<button class="link" id="moreHelp">查看数据来源与测试说明</button>',
    );
    $('moreHelp').onclick = () => help('research');
  }
  let reportURL = null;
  function reportAddress() {
    if (reportURL) return reportURL;
    const data = window.PAW_PACK?.['research.html'];
    if (!data) return './research.html';
    const bytes = Uint8Array.from(atob(data), (v) => v.charCodeAt(0));
    reportURL = URL.createObjectURL(new Blob([bytes], { type: 'text/html;charset=utf-8' }));
    return reportURL;
  }
  function help(part = 'instructions') {
    const panels = [
      [
        'instructions',
        '怎样录得更清楚？',
        '<p>选择自动识别，或指定猫咪、狗狗。找个安静的地方，等它自然出声。录 3–10 秒，尽量只录一只宠物，不要为了录音刻意刺激它。</p><p>点击「停止并分析」即可查看结果，录满 15 秒会自动停止。也可以点插画上的示例先试一试。</p>',
      ],
      [
        'voice',
        '心声是怎么生成的？',
        '<p>叫声清楚时，听爪结合叫声类型、发声节奏、猫叫情境或犬声兴奋程度，在本机匹配一句拟人台词，用合成的猫咪或狗狗角色音色播放。它只是一种想象，请结合宠物的动作和周围环境判断。</p>' +
          '<p>可以先选「收到礼物」「你刚回家」等场景，或在分析后再选。点击「后退躲开」时，心声会优先表达不安。选「自动匹配」会清除手选场景。点击「换一句」能听到同一情境的其他说法。</p>' +
          '<p>示例会先播原声。想先听心声，可以直接点喇叭。关闭「自动播报」后仍可手动播放。若浏览器限制了自动出声，请点喇叭并检查媒体音量。没听清、声音混杂或物种不符时，不生成心声。</p>',
      ],
      [
        'files',
        '能分析哪些音频？',
        '<p>选择或拖入本机音频，建议 WAV、MP3 或 M4A。其他格式取决于浏览器。文件上限为 25 MB，时长不超过 5 分钟。每次分析最长 30 秒，较长的文件可先试听选段。</p><p>结果页的剪刀按钮可以重新选段。进度条支持拖动回放。出现人声、混叫或噪声时，尽量只选一段清楚的叫声。</p>',
      ],
      [
        'microphone',
        '麦克风无法使用怎么办？',
        '<p>请在系统浏览器打开网页，允许网站使用麦克风，并检查系统的麦克风隐私设置。部分内嵌浏览器会禁用录音，网站需使用 HTTPS 或 localhost。</p><p>也可以用手机自带的录音工具录制，再点「导入音频」选取文件。文件在本机读取。</p>',
      ],
      [
        'privacy',
        '声音和记录会保存在哪里？',
        '<p>页面从同一站点读取模型、示例和配音包。录音、导入文件和所选场景不发往服务器。配音不可用时，只尝试设备标为本地的系统语音。重新录入或关闭网页会释放本次录音，录音过程中切到后台将取消录制。</p><p>浏览器记住是否关闭自动播报。点击「保存结果」才会保存分析摘要、场景、动作和台词编号，最多保留 50 条，可逐条删除或清空。离线版和在线版的记录不互通。打开外部参考资料会访问相应网站。</p>' +
          '<p>在线版使用 Vercount 统计浏览量和访客数，浏览器在本机保存首次访问标记。主服务不可用时使用不蒜子。统计请求不包含录音、场景或分析结果。</p>',
      ],
      [
        'research',
        '模型能判断到什么程度？',
        '<p>先用量化的 YAMNet 和本地训练的分类器辨别猫狗声。模型还会比较声音的节奏、频谱与音高变化。没有足够证据时，页面会请你补充观察或重录。</p>' +
          '<p><b>猫咪</b>　以 21 只猫的 440 段喵叫，对比梳毛、等食、陌生环境独处三类情境。每次留出一只猫做交叉验证，267 段匹配原场景（60.7%）。只猜样本最多的「独处」，也能匹配 50.2%。改按主人编号分组，模型匹配率为 58.2%。梳毛和等食尤其容易混淆。</p>' +
          '<p><b>狗狗</b>　用柴犬和哈士奇的叫声估计兴奋程度。去重后 1,194 段用于训练，197 段用于原划分留出测试。99 段与观察者的低、中、高三档标注一致（50.3%）。愉悦程度的测试表现不可靠，页面不据此断言喜怒。</p>' +
          '<p>上述统计针对已知物种的分类，包含得分低的录音。实际自动识别时，440 段猫叫中有 160 段正确识别物种并给出具体场景。197 段犬声中有 42 段正确识别物种并给出具体兴奋程度。</p><p>这些标签无法验证动物的真实感受。不同设备、品种、个体和背景声都会影响判断。</p><p>请结合动作和周围环境观察。若出现持续异常或疑似不适，请联系兽医。</p><p>' +
          external(reportAddress(), '阅读完整技术调研与实测') +
          '</p>',
      ],
      [
        'credits',
        '数据、示例和授权',
        '<p>本版本供个人非商业研究体验。训练数据包含非商业限制。商业使用前需另行取得授权或替换对应模型。</p>' +
          '<p>' +
          external(
            'https://github.com/tensorflow/models/tree/master/research/audioset/yamnet',
            'Google YAMNet',
          ) +
          '，Apache 2.0。模型经量化与输出裁剪。' +
          external('https://github.com/karolpiczak/ESC-50', 'ESC-50') +
          '，Karol J. Piczak，CC BY-NC 3.0，供声音检测训练与评测。</p>' +
          '<p>' +
          external('https://doi.org/10.5281/zenodo.4008297', 'CatMeows') +
          '，Ludovico、Ntalampiras、Presti、Cannas、Battini 和 Mattiello，' +
          external('https://creativecommons.org/licenses/by-nc/4.0/', 'CC BY-NC 4.0') +
          '。' +
          external('https://github.com/tmdang1101/EmotionalCanines', 'EmotionalCanines') +
          '，Dang、Wang、Lekhak 和 Zhu，' +
          external('https://creativecommons.org/licenses/by-nc-sa/4.0/', 'CC BY-NC-SA 4.0') +
          '。本地提取音频特征并重新训练。训练所得分类器按 CC BY-NC-SA 4.0 提供。</p>' +
          '<p>猫叫示例由 ' +
          external('https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga', 'Heismark') +
          ' 贡献至公有领域，截取开头 5.2 秒。狗叫示例来自 ' +
          external('https://freesound.org/people/ahill86/sounds/207124/', 'ahill86') +
          '，原音 CC0，经 ESC-10（' +
          external('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0') +
          '）选段。两段均转为 16 kHz 单声道。</p>' +
          '<p>动作观察参考 ' +
          external(
            'https://www.cats.org.uk/help-and-advice/cat-behaviour/cat-body-language',
            'Cats Protection',
          ) +
          ' 和 ' +
          external(
            'https://www.dogstrust.org.uk/dog-advice/understanding-your-dog/signs-your-dog-may-be-stressed',
            'Dogs Trust',
          ) +
          '。角色配音由 ' +
          external('https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh', 'Kokoro v1.1-zh') +
          '（Apache 2.0）离线合成。插画由 AI 生成，字体 Zen Maru Gothic 与 Nunito 依 SIL OFL 1.1 使用。</p><button id="licenses" class="link">阅读完整许可</button>',
      ],
    ];
    openModal(
      '使用说明',
      '<div class="help">' +
        panels
          .map(
            ([key, name, body]) =>
              '<details ' +
              (key === part ? 'open' : '') +
              '><summary>' +
              name +
              '</summary><div class="prose">' +
              body +
              '</div></details>',
          )
          .join('') +
        '</div>',
    );
    $('licenses').onclick = licenses;
    if (part !== 'instructions')
      modal.querySelector('details[open]').scrollIntoView({ block: 'nearest' });
  }
  async function licenses() {
    const files = [
      'Apache-2.0',
      'CC-BY-NC-SA-4.0',
      'CC-BY-NC-4.0',
      'CC-BY-NC-3.0',
      'OFL-ZenMaruGothic',
      'OFL-Nunito',
      'ESC-50',
    ];
    openModal(
      '开源许可与署名',
      '<div class="help">' +
        files
          .map(
            (v, i) =>
              '<details><summary>' + v + '</summary><pre id="license' + i + '">读取中…</pre></details>',
          )
          .join('') +
        '</div><button id="backHelp" class="link">返回使用说明</button>',
    );
    $('backHelp').onclick = () => help('credits');
    await Promise.all(
      files.map(async (v, i) => {
        const node = $('license' + i);
        try {
          node.textContent = new TextDecoder().decode(await A.asset('licenses/' + v + '.txt'));
        } catch {
          node.textContent = '许可文件未能加载，请刷新后再试。';
        }
      }),
    );
  }

  all('[data-pet]').forEach((b) => (b.onclick = () => setPreference(b.dataset.pet)));
  all('[data-demo]').forEach((b) => (b.onclick = () => demo(b.dataset.demo)));
  $('record').onclick = record;
  $('stop').onclick = finishRecording;
  $('cancel').onclick = resetFocus;
  $('openHistory').onclick = showHistory;
  $('openHelp').onclick = () => help();
  preferences($('homePreferences'));
  $('choose').onclick = () => {
    if (autoRead) A.enable();
    $('file').click();
  };
  for (const el of [$('file'), $('capture')])
    el.onchange = () => {
      const file = el.files[0];
      el.value = '';
      receive(file);
    };
  const mask = stage.querySelector('.dropmask');
  let drag = 0;
  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    if (!dialog.open && ['idle', 'result'].includes(phase)) {
      drag++;
      mask.hidden = false;
    }
  });
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer.types.includes('Files')) e.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    drag = Math.max(0, drag - 1);
    if (!drag) mask.hidden = true;
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    drag = 0;
    mask.hidden = true;
    if (!dialog.open) receive(e.dataTransfer.files[0]);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    voice.cancel();
    play.stop(false);
    trimPlay.stop(false);
    if (phase === 'recording' || phase === 'requesting') {
      clear();
      toast('页面进入后台，录音已取消');
    }
  });
  window.addEventListener('pagehide', () => {
    if (dialog.open) closeModal();
    if (reportURL) URL.revokeObjectURL(reportURL);
    reportURL = null;
    clear();
    A.closeOutput();
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      !dialog.open &&
      ['recording', 'requesting', 'reading', 'analyzing'].includes(phase)
    )
      resetFocus();
  });
  window.addEventListener('resize', () => {
    if (phase === 'result' && active && $('playWave')) bindPlayer();
  });
  if (typeof requestIdleCallback === 'function')
    requestIdleCallback(() => A.prime().catch(() => {}), { timeout: 3000 });
})();
