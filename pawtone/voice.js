/* Local dialogue playback, independent of recognition. A single same-origin
   asset serves all situations. A clip request never carries a user's result. */
'use strict';
function PawVoice(audio, raw, paint, notify) {
  let current = null,
    library = null;
  const playback = audio.playState(() => cancel());
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function load() {
    const data = await audio.asset('model/voices.bin');
    if (data.byteLength < 8 || new DataView(data).getUint32(0) !== 0x50545631)
      throw Error('voice header');
    const start = new DataView(data).getUint32(4, true) + 8;
    const rows = JSON.parse(new TextDecoder().decode(data.slice(8, start)));
    const map = new Map();
    let offset = start;
    for (const [pet, text, n] of rows) {
      if (!Number.isSafeInteger(n) || n < 1 || offset + n > data.byteLength) throw Error('voice size');
      map.set(pet + text, [offset, offset + n]);
      offset += n;
    }
    if (offset !== data.byteLength) throw Error('voice data');
    return (line) => {
      const range = map.get(line.species + line.text);
      if (!range) throw Error('missing voice');
      return audio.decode(data.slice(...range));
    };
  }
  function prepare() {
    if (!library) {
      library = load().catch(() => {
        library = null;
        return null;
      });
    }
    return library;
  }
  function cancel() {
    const old = current;
    current = null;
    playback.dispose();
    if (!old) return;
    clearTimeout(old.timeout);
    if (old.synth) {
      old.synth.onend = old.synth.onerror = null;
      window.speechSynthesis.cancel();
    }
    paint(old.button, 'idle', old.line);
  }
  function valid(job) {
    return job === current && job.button.isConnected && !document.hidden;
  }
  function blocked(job, message) {
    if (job !== current) return;
    cancel();
    paint(job.button, 'retry', job.line);
    notify(message);
  }
  // The fallback will only use a voice explicitly marked as local by the device.
  function fallback(job) {
    const synth = window.speechSynthesis;
    const english = /^[A-Za-z]/.test(job.line.text);
    if (!synth || !window.SpeechSynthesisUtterance) return false;
    const voice = synth
      .getVoices()
      .find(
        (v) =>
          v.localService === true && (english ? /^en\b/i : /^(zh[-_](CN|Hans|TW)|cmn)/i).test(v.lang),
      );
    if (!voice) return false;
    const msg = new SpeechSynthesisUtterance(job.line.text);
    job.synth = msg;
    msg.voice = voice;
    msg.lang = voice.lang;
    msg.rate = 0.98;
    msg.pitch = job.line.species === 'cat' ? 1.2 : 1.05;
    msg.onend = () => {
      if (valid(job)) cancel();
    };
    msg.onerror = () => blocked(job, '暂时无法播放，点喇叭重试');
    paint(job.button, 'playing', job.line);
    synth.speak(msg);
    return true;
  }
  async function start(job) {
    if (!valid(job)) return;
    job.waiting = false;
    const ctx = audio.enable();
    paint(job.button, 'loading', job.line);
    job.timeout = setTimeout(() => blocked(job, '播放等待超时，点喇叭重试'), 12000);
    try {
      const decode = await prepare();
      if (!valid(job)) return;
      if (!decode) throw Error('voice file');
      const pcm = await decode(job.line);
      if (!valid(job)) return;
      if (ctx && ctx.state !== 'running') {
        await Promise.race([ctx.resume().catch(() => {}), delay(450)]);
      }
      if (!valid(job)) return;
      if (!ctx || ctx.state !== 'running') {
        blocked(job, '轻点喇叭，听听它的心声');
        return;
      }
      playback.setup(pcm, null);
      playback.play();
      paint(job.button, 'playing', job.line);
    } catch {
      if (!valid(job)) return;
      try {
        if (fallback(job)) return;
      } catch {}
      blocked(job, '配音暂时无法加载，点喇叭重试');
    }
  }
  function speak(line, button, waitForOriginal = false) {
    cancel();
    if (!line || !button || document.hidden) return;
    current = { line, button, waiting: waitForOriginal && raw.playing };
    if (current.waiting) {
      paint(button, 'queued', line);
      prepare();
    } else {
      raw.stop(false);
      start(current);
    }
  }
  return {
    cancel,
    speak,
    prepare,
    originalEnded() {
      if (current?.waiting) start(current);
    },
    toggle(line, button) {
      if (current?.button === button && !current.waiting) {
        cancel();
        return;
      }
      speak(line, button);
    },
  };
}
