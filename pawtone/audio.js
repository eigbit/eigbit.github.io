/* All audio stays in memory. Data reads are relative static assets or bytes
   bundled into the standalone HTML. No server-side inference or recording. */
'use strict';
const PawAudio = (() => {
  const RATE = 16000,
    LIMIT = 15,
    MAX_UPLOAD = 300;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  function failure(code) {
    return Object.assign(new Error(code), { codeName: code });
  }
  const fileMode = location.protocol === 'file:';
  async function asset(name) {
    if (window.PAW_PACK?.[name]) {
      const encoded = window.PAW_PACK[name];
      const raw = atob(encoded);
      const buffer = new Uint8Array(raw.length);
      for (let i = 0; i < buffer.length; i++) buffer[i] = raw.charCodeAt(i);
      return buffer.buffer;
    }
    if (fileMode) throw failure('server');
    const r = await fetch(new URL(name, document.baseURI), { credentials: 'same-origin' });
    if (!r.ok) throw failure('model');
    return r.arrayBuffer();
  }
  const utf8 = (a) => new TextDecoder().decode(a);
  let worker = null,
    initializing = null,
    seq = 0,
    pending = null;
  function resetWorker() {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    initializing = null;
    if (pending) {
      pending.reject(failure('cancelled'));
      pending = null;
    }
  }
  async function prime() {
    if (initializing) return initializing;
    initializing = (async () => {
      const [weights, heads, fast, portable] = await Promise.all(
        ['model/listen.bin', 'model/heads.json', 'model/fast.wasm', 'model/portable.wasm'].map(asset),
      );
      if (weights.byteLength !== 3321600) throw failure('model');
      const embedded = !!window.PAW_PACK;
      const address = embedded
        ? URL.createObjectURL(new Blob([await asset('engine.js')], { type: 'text/javascript' }))
        : new URL('engine.js', document.baseURI).href;
      try {
        worker = new Worker(address, { name: 'Pawtone' });
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(failure('model')), 20000);
          worker.onerror = () => {
            clearTimeout(timeout);
            reject(failure('model'));
          };
          worker.onmessage = ({ data }) => {
            clearTimeout(timeout);
            if (data.type === 'ready') resolve();
            else reject(failure('model'));
          };
          worker.postMessage({ type: 'load', weights, heads: utf8(heads), fast, portable }, [
            weights,
            fast,
            portable,
          ]);
        });
        worker.onerror = () => {
          const p = pending;
          pending = null;
          resetWorker();
          p?.reject(failure('model'));
        };
        worker.onmessage = ({ data }) => {
          const p = pending;
          if (!p || data.id !== p.id) return;
          if (data.type === 'progress') p.onprogress?.(data.progress);
          else {
            pending = null;
            if (data.type === 'result') p.resolve(data.result);
            else p.reject(failure('model'));
          }
        };
      } finally {
        if (embedded) URL.revokeObjectURL(address);
      }
    })().catch((e) => {
      resetWorker();
      throw e;
    });
    return initializing;
  }
  let latest = 0;
  async function analyze(pcm, preference, onprogress) {
    const id = ++seq;
    latest = id;
    await prime();
    if (latest !== id) throw failure('cancelled');
    return new Promise((resolve, reject) => {
      const samples = pcm.slice();
      if (pending) pending.reject(failure('cancelled'));
      pending = { id, resolve, reject, onprogress };
      worker.postMessage({ type: 'analyze', id, samples, preference }, [samples.buffer]);
    });
  }
  function cancel() {
    latest = ++seq;
    if (pending) resetWorker();
  }
  async function resample(x, rate) {
    if (rate === RATE) return x;
    const target = new Offline(1, Math.max(1, Math.round((x.length * RATE) / rate)), RATE);
    const buffer = target.createBuffer(1, x.length, rate);
    buffer.getChannelData(0).set(x);
    const source = target.createBufferSource();
    source.buffer = buffer;
    source.connect(target.destination);
    source.start();
    return (await target.startRendering()).getChannelData(0).slice();
  }
  async function decode(data) {
    if (!Offline) throw failure('browser');
    const offline = new Offline(1, 1, RATE);
    let result;
    try {
      result = await offline.decodeAudioData(data);
    } catch {
      throw failure('decode');
    }
    if (!result || !result.length) throw failure('decode');
    if (result.duration > MAX_UPLOAD + 0.05) throw failure('size');
    const x = new Float32Array(result.length);
    let maxPower = 0,
      side = null;
    for (let c = 0; c < result.numberOfChannels; c++) {
      const chan = result.getChannelData(c);
      let power = 0;
      for (let i = 0; i < x.length; i++) {
        const v = Number.isFinite(chan[i]) ? chan[i] : 0;
        x[i] += v / result.numberOfChannels;
        power += v * v;
      }
      if (power > maxPower) {
        maxPower = power;
        side = chan;
      }
    }
    if (side && x.reduce((s, v) => s + v * v, 0) < 0.005 * maxPower) x.set(side);
    return resample(x, result.sampleRate);
  }
  async function fileAudio(file) {
    if (!file.size) throw failure('decode');
    if (file.size > 25 * 1024 * 1024) throw failure('size');
    if (
      !file.type.startsWith('audio/') &&
      !/\.(wav|m4a|mp3|ogg|flac|webm|opus|aac|aiff?)$/i.test(file.name)
    )
      throw failure('decode');
    const url = URL.createObjectURL(file);
    try {
      const duration = await new Promise((resolve) => {
        const temp = document.createElement('audio');
        temp.preload = 'metadata';
        const finish = (v) => {
          clearTimeout(timer);
          temp.onloadedmetadata = temp.onerror = null;
          temp.removeAttribute('src');
          resolve(v);
        };
        const timer = setTimeout(() => finish(null), 2000);
        temp.onloadedmetadata = () => finish(temp.duration);
        temp.onerror = () => finish(null);
        temp.src = url;
      });
      if (Number.isFinite(duration) && duration > MAX_UPLOAD + 0.05) throw failure('size');
    } finally {
      URL.revokeObjectURL(url);
    }
    return decode(await file.arrayBuffer());
  }

  let output = null;
  function enable() {
    try {
      if (!output || output.state === 'closed') output = new AudioCtx();
      if (output.state !== 'running') output.resume().catch(() => {});
      return output;
    } catch {}
  }
  function playState(onFinish) {
    let node = null,
      pcm = null,
      position = 0,
      anchor = 0,
      loop = 0,
      notify = null;
    function getPosition() {
      return node ? Math.min(pcm.length / RATE, Math.max(0, output.currentTime - anchor)) : position;
    }
    function stop(reset = true) {
      const prev = node;
      position = reset ? 0 : getPosition();
      node = null;
      cancelAnimationFrame(loop);
      if (prev) {
        prev.onended = null;
        try {
          prev.stop();
          prev.disconnect();
        } catch {}
      }
      notify?.(position, false);
    }
    function update() {
      if (!node) return;
      notify?.(getPosition(), true);
      loop = requestAnimationFrame(update);
    }
    function setup(samples, fn) {
      stop();
      pcm = samples;
      notify = fn;
      notify?.(0, false);
    }
    function play(at = position) {
      if (!pcm) return;
      enable();
      if (!output) throw failure('browser');
      if (node) stop();
      if (at >= pcm.length / RATE - 0.01) at = 0;
      const b = output.createBuffer(1, pcm.length, RATE);
      b.getChannelData(0).set(pcm);
      const current = output.createBufferSource();
      current.buffer = b;
      const gain = output.createGain();
      gain.gain.value = 0.75;
      current.connect(gain);
      gain.connect(output.destination);
      anchor = output.currentTime - at;
      node = current;
      current.onended = () => {
        if (node === current) {
          gain.disconnect();
          stop();
          onFinish?.();
        }
      };
      node.start(0, at);
      update();
    }
    function seek(to) {
      if (!pcm) return;
      const at = Math.max(0, Math.min(pcm.length / RATE, to));
      if (node) play(at);
      else {
        position = at;
        notify?.(at, false);
      }
    }
    function dispose() {
      stop();
      notify = null;
      pcm = null;
    }
    return {
      setup,
      play,
      seek,
      stop,
      dispose,
      toggle: () => (node ? stop(false) : play()),
      getPosition,
      get playing() {
        return !!node;
      },
      listen: (fn) => {
        notify = fn;
        notify?.(getPosition(), !!node);
      },
    };
  }
  const processor = `
    class RawMono extends AudioWorkletProcessor {
      constructor(){super();this.done=false;this.n=0;this.buf=new Float32Array(2048);
        this.port.onmessage=()=>{this.flush();this.done=true;this.port.postMessage(null);};}
      flush(){if(this.n){const a=this.buf.slice(0,this.n);this.n=0;this.port.postMessage(a,[a.buffer]);}}
      process(inputs){if(this.done)return false;const pipes=inputs[0];
        if(pipes?.length){const a=pipes[0];for(let i=0;i<a.length;i++){this.buf[this.n++]=a[i];if(this.n===2048)this.flush();}}
        return true;
      }
    }
    registerProcessor('pawtone-mono',RawMono);`;
  class Recorder {
    constructor() {
      this.parts = [];
      this.count = 0;
      this.cancelled = false;
      this.closed = false;
    }
    async start(onEnded) {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) throw failure('insecure');
      if (!AudioCtx) throw failure('browser');
      const ctx = (this.ctx = new AudioCtx({ latencyHint: 'interactive' }));
      ctx.resume().catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: { ideal: 1 },
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      if (this.cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        throw failure('cancelled');
      }
      this.stream = stream;
      stream.getTracks().forEach(
        (t) =>
          (t.onended = () => {
            if (!this.closed && !this.cancelled) onEnded();
          }),
      );
      const input = (this.input = ctx.createMediaStreamSource(stream));
      const silent = ctx.createGain();
      silent.gain.value = 0;
      silent.connect(ctx.destination);
      const meter = (this.meter = ctx.createAnalyser());
      meter.fftSize = 2048;
      input.connect(meter);
      this.wave = new Float32Array(meter.fftSize);
      if (ctx.audioWorklet && window.AudioWorkletNode) {
        const url = URL.createObjectURL(new Blob([processor], { type: 'text/javascript' }));
        try {
          await ctx.audioWorklet.addModule(url);
          if (this.cancelled) throw failure('cancelled');
          const tap = (this.tap = new AudioWorkletNode(ctx, 'pawtone-mono', {
            channelCount: 1,
            channelCountMode: 'explicit',
          }));
          tap.port.onmessage = ({ data }) => {
            if (!data) {
              this.flushed?.();
              return;
            }
            if (!this.cancelled && this.count < ctx.sampleRate * (LIMIT + 0.2)) {
              this.parts.push(data);
              this.count += data.length;
            }
          };
          tap.onprocessorerror = () => {
            if (!this.closed) onEnded();
          };
          input.connect(tap);
          tap.connect(silent);
        } catch (e) {
          if (this.cancelled || !window.MediaRecorder) throw e;
          this.tap = null;
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      if (!this.tap) {
        if (!window.MediaRecorder) throw failure('browser');
        const mr = (this.recorder = new MediaRecorder(stream));
        this.blobs = [];
        mr.ondataavailable = (e) => {
          if (e.data.size) this.blobs.push(e.data);
        };
        mr.onerror = () => {
          if (!this.closed) onEnded();
        };
        mr.start();
      }
      if (this.cancelled) throw failure('cancelled');
      this.started = performance.now();
    }
    volume() {
      if (!this.meter) return 0;
      this.meter.getFloatTimeDomainData(this.wave);
      const v = Math.sqrt(this.wave.reduce((s, k) => s + k * k, 0) / this.wave.length);
      return Math.max(0.025, Math.min(1, (20 * Math.log10(v + 1e-6) + 55) / 49));
    }
    close() {
      this.closed = true;
      this.stream?.getTracks().forEach((t) => {
        t.onended = null;
        t.stop();
      });
      try {
        this.tap?.disconnect();
        this.tap?.port.close();
        this.input?.disconnect();
      } catch {}
      if (this.ctx?.state !== 'closed') this.ctx?.close().catch(() => {});
    }
    cancel() {
      this.cancelled = true;
      if (this.recorder?.state === 'recording') this.recorder.stop();
      this.close();
      this.parts.length = 0;
    }
    async finish() {
      if (this.closed) throw failure('cancelled');
      this.closed = true;
      const sr = this.ctx.sampleRate;
      try {
        if (this.tap) {
          await new Promise((resolve) => {
            const timeout = setTimeout(resolve, 260);
            this.flushed = () => {
              clearTimeout(timeout);
              resolve();
            };
            this.tap.port.postMessage('stop');
          });
          if (!this.count) throw failure('noinput');
          const all = new Float32Array(this.count);
          let j = 0;
          for (const a of this.parts) {
            all.set(a, j);
            j += a.length;
          }
          return resample(all.subarray(0, LIMIT * sr), sr);
        }
        const mr = this.recorder;
        if (mr?.state === 'recording')
          await new Promise((resolve) => {
            const timer = setTimeout(resolve, 1600);
            mr.onstop = () => {
              clearTimeout(timer);
              resolve();
            };
            mr.stop();
          });
        if (!this.blobs?.length) throw failure('noinput');
        const data = new Blob(this.blobs, { type: mr.mimeType });
        return decode(await data.arrayBuffer());
      } finally {
        this.close();
      }
    }
  }
  function closeOutput() {
    if (output) output.close().catch(() => {});
    output = null;
  }
  return {
    RATE,
    LIMIT,
    Recorder,
    enable,
    playState,
    closeOutput,
    fileAudio,
    decode,
    asset,
    prime,
    analyze,
    cancel,
    failure,
  };
})();
