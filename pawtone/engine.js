/* Pawtone. Reused verbatim by the browser worker and training extraction.
 * Mono 16 kHz Float32Array -> analysis frames -> acoustic evidence.
 * Model conventions follow TensorFlow YAMNet. See licenses and training/pack.py. */
'use strict';
const SR = 16000,
  FRAME = 400,
  STEP = 160,
  FFT = 512,
  MEL = 64,
  PATCH = 96,
  STRIDE = 48;
const PATCH_SAMPLES = (PATCH - 1) * STEP + FRAME;
const sigmoid = (v) => 1 / (1 + Math.exp(-v));
const avg = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const std = (a, m = avg(a)) => Math.sqrt(avg(a.map((v) => (v - m) ** 2)));
const clip = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const db = (x) => 20 * Math.log10(Math.max(1e-7, x));
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function quantile(a, p) {
  if (!a.length) return 0;
  const s = Array.from(a).sort((x, y) => x - y);
  const u = (s.length - 1) * p,
    j = Math.floor(u);
  return s[j] + (u - j) * (s[Math.min(j + 1, s.length - 1)] - s[j]);
}
const hann = Float64Array.from(seq(FRAME, (k) => 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / FRAME)));
const twiddleR = seq(FFT / 2, (k) => Math.cos((-2 * Math.PI * k) / FFT));
const twiddleI = seq(FFT / 2, (k) => Math.sin((-2 * Math.PI * k) / FFT));
const reverse = seq(FFT, (i) => {
  let y = 0;
  for (let n = FFT; n > 1; n >>= 1) {
    y = (y << 1) | (i & 1);
    i >>= 1;
  }
  return y;
});
const mel = (f) => Math.log1p(f / 700);
const melBins = seq(
  FFT / 2 + 1,
  (i) => ((mel((i * SR) / FFT) - mel(125)) * (MEL + 1)) / (mel(7500) - mel(125)),
);
const dct = seq(16, (j) =>
  Float32Array.from(seq(MEL, (k) => Math.cos((Math.PI * (j + 1) * (k + 0.5)) / MEL) * Math.sqrt(2 / MEL))),
);
function spectrum(pcm) {
  const n = Math.max(1, Math.ceil((pcm.length - PATCH_SAMPLES) / (STRIDE * STEP)) + 1);
  const size = PATCH + (n - 1) * STRIDE;
  const matrix = new Float32Array(size * MEL),
    meta = [];
  const re = new Float64Array(FFT),
    im = new Float64Array(FFT),
    mels = new Float64Array(MEL);
  for (let t = 0; t < size; t++) {
    re.fill(0);
    im.fill(0);
    mels.fill(0);
    const start = t * STEP;
    let rms = 0,
      cross = 0;
    for (let i = 0; i < FRAME && start + i < pcm.length; i++) {
      const v = pcm[start + i];
      re[reverse[i]] = v * hann[i];
      rms += v * v;
      if (i > 0 && v > 0 !== pcm[start + i - 1] > 0) cross++;
    }
    for (let len = 2; len <= FFT; len *= 2) {
      const half = len / 2,
        delta = FFT / len;
      for (let base = 0; base < FFT; base += len) {
        for (let j = base, k = 0; j < base + half; j++, k += delta) {
          const h = j + half;
          const r = twiddleR[k] * re[h] - twiddleI[k] * im[h];
          const u = twiddleR[k] * im[h] + twiddleI[k] * re[h];
          re[h] = re[j] - r;
          im[h] = im[j] - u;
          re[j] += r;
          im[j] += u;
        }
      }
    }
    let total = 1e-12,
      cent = 0,
      spread = 0,
      low = 0,
      high = 0,
      max = 0,
      freq = 0,
      entropy = 0;
    for (let k = 1; k <= FFT / 2; k++) {
      const power = re[k] * re[k] + im[k] * im[k],
        mag = Math.sqrt(power);
      const u = melBins[k],
        j = Math.floor(u);
      if (j > 0 && j <= MEL) mels[j - 1] += mag * (1 - u + j);
      if (j >= 0 && j < MEL) mels[j] += mag * (u - j);
      if (k < 3) continue;
      if (power > max) {
        max = power;
        freq = k;
      }
      total += power;
      cent += power * k;
      spread += power * k * k;
      if (power > 1e-10) entropy += power * Math.log(power);
      if (k < 16) low += power;
      if (k >= 64) high += power;
    }
    for (let j = 0; j < MEL; j++) matrix[t * MEL + j] = Math.log(mels[j] + 0.001);
    const mfcc = dct.map((row) => {
      let s = 0;
      for (let j = 0; j < MEL; j++) s += row[j] * matrix[t * MEL + j];
      return s;
    });
    meta.push({
      level: db(Math.sqrt(rms / FRAME)),
      freq: (freq * SR) / FFT,
      values: [
        cross / FRAME,
        cent / total,
        Math.sqrt(Math.max(0, spread / total - (cent / total) ** 2)),
        low / total,
        high / total,
        max / total,
        Math.log(total) - entropy / total,
        Math.log(freq + 1),
        ...mfcc,
      ],
    });
  }
  return { matrix, meta, n };
}

function clean(x) {
  let peak = 0,
    energy = 0,
    clipped = 0;
  const mean = avg(x),
    pcm = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const s = x[i] - mean;
    pcm[i] = s;
    peak = Math.max(peak, Math.abs(s));
    energy += s * s;
    if (Math.abs(x[i]) >= 0.995) clipped++;
  }
  const rms = Math.sqrt(energy / Math.max(x.length, 1));
  // Bound gain so a nearly silent clip cannot be amplified without limit.
  const gain = Math.min(30, 0.81 / Math.max(peak, 1e-7), 0.115 / Math.max(rms, 1e-7));
  for (let i = 0; i < pcm.length; i++) pcm[i] *= gain;
  return {
    pcm,
    level: db(rms),
    peak: db(peak),
    clipped: clipped / Math.max(1, x.length),
    duration: x.length / SR,
  };
}

async function network(bytes, wasm) {
  const {
    instance: { exports: e },
  } = await WebAssembly.instantiate(wasm);
  new Uint8Array(e.memory.buffer, e.model(), bytes.byteLength).set(new Uint8Array(bytes));
  if (e.init(bytes.byteLength) !== 1) throw new Error('model-size');
  const input = new Float32Array(e.memory.buffer, e.input(), MEL * PATCH);
  const features = new Float32Array(e.memory.buffer, e.output(), 1024);
  const logits = new Float32Array(e.memory.buffer, e.scores(), 48);
  return (melFrame) => {
    input.set(melFrame);
    e.run();
    return { embedding: features.slice(), scores: logits.map(sigmoid) };
  };
}

// Strongest local periodic component estimated by normalized correlation.
// Weak or ambiguous frames retain their spectral features, with no pitch value.
function period(pcm, t) {
  const i = t * STEP,
    n = Math.min(FRAME, pcm.length - i);
  if (n < 160) return [0, 0];
  const end = Math.min(Math.floor(n / 2), 174);
  const corr = new Float64Array(end + 1);
  let best = 0,
    lag = 0;
  for (let d = 10; d <= end; d++) {
    let u = 0,
      v = 0,
      c = 0;
    for (let k = 0; k < n - d; k += 2) {
      const a = pcm[i + k],
        b = pcm[i + k + d];
      u += a * a;
      v += b * b;
      c += a * b;
    }
    const z = c / Math.sqrt(1e-15 + u * v);
    corr[d] = z;
    if (d >= 12 && z > best) {
      lag = d;
      best = z;
    }
  }
  if (best < 0.54) return [0, best];
  for (let d = 12; d < end; d++) {
    if (corr[d] > best * 0.88 && corr[d] > corr[d - 1] && corr[d] >= corr[d + 1]) {
      lag = d;
      break;
    }
  }
  return [Math.log2(SR / lag), corr[lag]];
}
function describe(pcm, meta, start) {
  const frames = meta.slice(start, start + PATCH);
  const loudest = Math.max(...frames.map((f) => f.level));
  const active = [];
  let hits = 0,
    last = -15;
  frames.forEach((f, j) => {
    if (f.level < Math.max(-72, loudest - 21)) return;
    if (!f.pitch) f.pitch = period(pcm, start + j);
    if (j - last > 10) hits++;
    last = j;
    active.push({ j, f });
  });
  const count = active.length;
  const vec = [];
  if (!count) return { loudest, vector: new Float32Array(90), count: 0 };
  for (let i = 0; i < 24; i++) {
    const a = active.map(({ f }) => f.values[i]);
    vec.push(avg(a), std(a), avg(a.slice(1).map((x, j) => Math.abs(x - a[j]))));
  }
  const levels = active.map(({ f }) => f.level);
  const pitches = active.filter(({ f }) => f.pitch[0] > 0).map(({ f }) => f.pitch[0]);
  const tones = active.map(({ f }) => f.pitch[1]);
  const mid = Math.max(1, Math.round(pitches.length / 3));
  vec.push(
    count / PATCH,
    (last - active[0].j + 1) / PATCH,
    hits,
    std(levels),
    loudest - avg(levels),
    avg(levels.slice(1).map((x, j) => Math.abs(x - levels[j]))),
    avg(tones),
    std(tones),
    pitches.length / count,
    avg(pitches),
    std(pitches),
    quantile(pitches, 0.1),
    quantile(pitches, 0.5),
    quantile(pitches, 0.9),
    avg(pitches.slice(-mid)) - avg(pitches.slice(0, mid)),
    avg(pitches.slice(1).map((x, j) => Math.abs(x - pitches[j]))),
    quantile(
      active.map(({ f }) => f.freq),
      0.5,
    ),
    std(active.map(({ f }) => f.freq)),
  );
  return { loudest, count, vector: Float32Array.from(vec) };
}
function extract(samples, predict, progress) {
  const x = clean(samples);
  const { matrix, meta, n } = spectrum(x.pcm);
  const frames = [];
  for (let i = 0; i < n; i++) {
    const at = i * STRIDE;
    const acoustic = describe(x.pcm, meta, at);
    const { embedding, scores } = predict(matrix.subarray(at * MEL, (at + PATCH) * MEL));
    frames.push({ ...acoustic, embedding, scores, at });
    if (progress) progress((i + 1) / n);
  }
  return { ...x, frames, meta };
}

if (typeof module !== 'undefined') module.exports = { network, clean, spectrum, extract, describe };

function unit(x, root = false) {
  let n = 0;
  const row = Array.from(x, (v) => {
    const t = root ? Math.sqrt(Math.max(0, v)) : v;
    n += t * t;
    return t;
  });
  const den = Math.sqrt(n) || 1;
  return row.map((v) => v / den);
}
function probe(m, x) {
  const z = m.w.map((row, i) => {
    let t = m.b[i];
    for (let j = 0; j < row.length; j++) t += row[j] * x[j];
    return t;
  });
  const peak = Math.max(...z);
  const p = z.map((v) => Math.exp(v - peak));
  const total = p.reduce((s, v) => s + v, 0);
  return p.map((v) => v / total);
}
const strength = (scores, cat) =>
  cat ? Math.max(...scores.subarray(23, 28)) : Math.max(...scores.subarray(16, 23));
function pool(frames, cat) {
  const e = new Float64Array(1024),
    a = new Float64Array(90);
  const high = Math.max(...frames.map((p) => p.loudest));
  let total = 0;
  for (const p of frames) {
    const w = (0.18 + strength(p.scores, cat)) * 10 ** (clip(p.loudest - high, -60, 0) / 24);
    total += w;
    for (let j = 0; j < 1024; j++) e[j] += w * p.embedding[j];
    for (let j = 0; j < 90; j++) a[j] += w * p.vector[j];
  }
  return [e.map((v) => v / total), a.map((v) => v / total)];
}
function classify(frames, model, cat) {
  const [e, a] = pool(frames, cat),
    x = unit(e, model.transform === 'root');
  const p = probe(model.linear, x);
  const q = probe(
    model.acoustic,
    a.map((v, i) => (v - model.mean[i]) / model.scale[i]),
  );
  const t = [0, 0, 0];
  for (const rows of model.trees) {
    let j = 0;
    while (rows[j][0] >= 0) {
      const [col, cut, next] = rows[j];
      j = x[col] <= cut ? j + 1 : next;
    }
    const [, b, c] = rows[j];
    t[0] += b;
    t[1] += c;
    t[2] += 1 - b - c;
  }
  return p.map(
    (v, i) => v * model.mix[0] + q[i] * model.mix[1] + (t[i] / model.trees.length) * model.mix[2],
  );
}

// Match 8 kHz CatMeows training spectrum with Hamming-window lowpass.
const catFilter = Float64Array.from({ length: 49 }, (_, i) => {
  const t = i - 24;
  return (
    (t ? Math.sin(0.445 * Math.PI * t) / (Math.PI * t) : 0.445) *
    (0.54 + 0.46 * Math.cos((t * Math.PI) / 24))
  );
});
function catBand(x) {
  const y = new Float32Array(x.length);
  for (let j = 0; j < x.length; j++) {
    let z = 0;
    for (let k = Math.max(0, 24 - j); k < Math.min(catFilter.length, x.length + 24 - j); k++)
      z += x[j + k - 24] * catFilter[k];
    y[j] = z;
  }
  return y;
}
// Time-normalised structure of the strongest uninterrupted burst.
// Discard leading/trailing silence. Never train on clip length or dBFS.
function contour(samples) {
  const { pcm } = clean(catBand(samples));
  const { meta } = spectrum(pcm);
  const T = Math.min(meta.length, Math.ceil(pcm.length / STEP));
  const levels = meta.slice(0, T).map((x) => x.level);
  const dbMax = Math.max(...levels),
    floor = quantile(levels, 0.15);
  const active = dbMax - clip((dbMax - floor) * 0.58, 11, 26);
  const tracks = [];
  let last = -20;
  for (let i = 0; i < T; i++)
    if (levels[i] >= active) {
      if (i - last > 13) tracks.push([]);
      tracks.at(-1).push(i);
      last = i;
    }
  if (!tracks.length) tracks.push([0]);
  const score = (ids) => ids.reduce((s, i) => s + 10 ** ((levels[i] - dbMax) / 20), 0);
  const ids = tracks.sort((a, b) => score(b) - score(a))[0];
  const t0 = ids[0],
    t1 = ids.at(-1),
    len = Math.max(t1 - t0 + 1, 1);
  const sampled = ids.map((i) => {
    const f = meta[i];
    if (!f.pitch) f.pitch = period(pcm, i);
    return [
      levels[i] - dbMax,
      f.pitch[0],
      f.pitch[1],
      Math.log(Math.max(f.freq, 1)),
      ...f.values.slice(0, 7),
    ];
  });
  const out = [Math.log(len), Math.log(ids.length), ids.length / len];
  const columns = sampled[0].length;
  for (let j = 0; j < columns; j++) {
    const points = sampled.map((a) => a[j]);
    const vals = points.filter((v) => j !== 1 || v > 0);
    if (!vals.length) vals.push(0);
    const m = Math.max(1, Math.round(vals.length * 0.25));
    const start = avg(vals.slice(0, m)),
      end = avg(vals.slice(-m));
    const lo = quantile(vals, 0.1),
      hi = quantile(vals, 0.9);
    const delta = vals.slice(1).map((v, i) => v - vals[i]);
    out.push(
      avg(vals),
      std(vals),
      lo,
      quantile(vals, 0.5),
      hi,
      hi - lo,
      start,
      end,
      end - start,
      (start + end) / 2 - avg(vals),
      avg(delta.map(Math.abs)),
      std(delta),
    );
  }
  out.push(avg(sampled.map((f) => +(f[1] > 0))));
  return out;
}
// Each vote describes one call. Long recordings can contain a louder
// door slam, music or a second voice outside the detected vocal events.
function meow(samples, bursts, model) {
  const snippets =
    bursts.length === 1 && samples.length <= 3 * SR
      ? [samples]
      : bursts.map(([a, b]) =>
          samples.subarray(
            Math.max(0, Math.round((a - 0.32) * SR)),
            Math.min(samples.length, Math.round((b + 0.32) * SR)),
          ),
        );
  const predictions = snippets.map((pcm) => {
    const z = contour(pcm).map((v, i) => clip((v - model.mean[i]) / model.scale[i], -4, 4));
    return probe(model.linear, z);
  });
  return [0, 1, 2].map((i) => avg(predictions.map((p) => p[i])));
}

function evidence(frame, detector) {
  const s = frame.scores,
    d = probe(detector, unit(frame.embedding, true));
  const domestic = 0.7 * s[15] + 0.3 * s[14];
  const human = Math.max(s[0], s[1], s[2], s[4], s[5], s[6], s[7]);
  const other = Math.max(human, s[28], s[29], s[30], s[31], s[33], s[37]);
  const mix = (base, aux) => {
    if (frame.count < 5 || frame.loudest < -56 || base < 0.003) return 0;
    const penalty = 1 - 0.75 * clip((other - base - 0.08) * 1.65);
    return base ** 0.4 * aux ** 0.4 * domestic ** 0.2 * penalty;
  };
  return {
    cat: mix(strength(s, true), d[1]),
    dog: mix(strength(s, false), d[2]),
    human,
    other,
    catProbe: d[1],
  };
}
function identify(frames, detector, preference = 'auto') {
  const ev = frames.map((f) => evidence(f, detector));
  const ranking = (key) => ev.map((v, i) => ({ score: v[key], i })).sort((a, b) => b.score - a.score);
  const ranked = { cat: ranking('cat'), dog: ranking('dog') };
  const scores = {};
  for (const key of ['cat', 'dog']) {
    const [f, s] = ranked[key];
    const consistency = frames.length > 2 ? 0.8 * f.score + 0.2 * (s?.score || 0) : f.score;
    const other = ev.reduce(
      (n, x, i) => n + Number(x.other > 0.7 && x[key] < 0.1 && frames[i].scores[37] < 0.5),
      0,
    );
    scores[key] = consistency * (other >= Math.ceil(frames.length * 0.45) ? 0.66 : 1);
  }
  const cat = scores.cat,
    dog = scores.dog;
  const ct = preference === 'cat' ? 0.16 : 0.255,
    dt = preference === 'dog' ? 0.4 : 0.55;
  // One growl-like window among several clear meows is weak evidence of
  // a second animal. Keep true overlapping species unresolved.
  const nCat = ev.filter((x) => x.cat > 0.4).length,
    nDog = ev.filter((x) => x.dog > 0.4).length;
  const catDominant =
    cat > 0.78 &&
    nCat >= 3 &&
    nCat > 2 * nDog &&
    Math.max(...frames.map((f) => f.scores[25])) > 0.4 &&
    Math.max(...frames.map((f) => Math.max(f.scores[17], f.scores[20]))) < 0.22;
  const species = catDominant || cat / ct > dog / dt ? 'cat' : 'dog';
  const best = ranked[species][0].i;
  const humanPeak = Math.max(...ev.map((x) => x.human));
  const speech = ev.filter((x) => x.human > 0.65).length;
  const reply = { scores, best, species, ev };
  if (!catDominant && cat > 0.5 && dog > 0.6 && Math.abs(ranked.cat[0].i - ranked.dog[0].i) >= 2)
    return { ...reply, status: 'mixed' };
  if (cat < ct && dog < dt) return { ...reply, status: humanPeak > 0.67 ? 'speech' : 'unknown' };
  if (preference !== 'auto' && preference !== species) return { ...reply, status: 'mismatch' };
  if (speech > Math.max(1, frames.length * 0.65) && scores[species] < 0.48)
    return { ...reply, status: 'speech' };
  return {
    ...reply,
    status: 'ok',
    weak: scores[species] < (species === 'cat' ? 0.46 : 0.68),
    speech: speech > 0,
  };
}
function kind(frames, det) {
  const f = det.species === 'cat';
  const labels = f
    ? ['purr', 'meow', 'hiss', 'caterwaul']
    : ['bark', 'yip', 'howl', 'bow', 'growl', 'whine'];
  const start = f ? 24 : 17;
  const weights = labels.map((_, k) =>
    Math.max(...frames.map((p, i) => p.scores[start + k] * (0.22 + det.ev[i][det.species]))),
  );
  let ix = weights.indexOf(Math.max(...weights));
  let key = weights[ix] >= 0.11 ? labels[ix] : f ? 'cat' : 'dog';
  if (key === 'bow') key = 'bark';
  return key;
}
function events(analysis, det) {
  const { frames, meta, duration } = analysis;
  const marks = new Uint8Array(meta.length);
  const peak = det.ev[det.best][det.species];
  for (let k = 0; k < frames.length; k++) {
    const f = frames[k];
    if (det.ev[k][det.species] < Math.min(0.09, peak * 0.17)) continue;
    for (let i = f.at; i < f.at + PATCH && i < duration * 100; i++) {
      if (meta[i].level >= Math.max(-52, f.loudest - 19)) marks[i] = 1;
    }
  }
  const intervals = [];
  const freq = [];
  let last = -20;
  for (let i = 0; i < marks.length; i++)
    if (marks[i]) {
      if (i - last > 15) intervals.push([i, i]);
      intervals.at(-1)[1] = i;
      last = i;
      if (meta[i].freq > 0) freq.push(meta[i].freq);
    }
  const bursts = intervals
    .filter((x) => x[1] - x[0] >= 4)
    .map((x) => [x[0] / 100, Math.min(duration, (x[1] + 2) / 100)]);
  const inBand = Math.round(quantile(freq, 0.5));
  return { bursts, peakHz: inBand };
}
function quality(x) {
  if (!Number.isFinite(x.level) || x.duration < 0.35) return 'short';
  if (x.peak < -51 || x.level < -63) return 'quiet';
  if (x.clipped > 0.04) return 'clipped';
  if (x.duration > 30.01) return 'long';
  return null;
}
function analyse(samples, preference, models, predict, onprogress) {
  const reason = quality(clean(samples));
  if (reason) return { status: reason };
  const x = extract(samples, predict, onprogress);
  let det = identify(x.frames, models.detector, preference);
  // A call near a window boundary can be split into weak fragments. For a
  // plausible, uncertain animal event check nearby offsets. Require at least
  // two consistent views. Do not override speech or explicit mismatches.
  if (
    (det.status === 'unknown' || (det.status === 'ok' && det.weak)) &&
    Math.max(det.scores.cat, det.scores.dog) > 0.045
  ) {
    const at = x.frames[det.best].at;
    const patch = new Float32Array(PATCH_SAMPLES);
    const views = [];
    for (const off of [-22, -11, 11, 22]) {
      const j = (at + off) * STEP;
      patch.fill(0);
      patch.set(samples.subarray(Math.max(0, j), Math.max(0, j + PATCH_SAMPLES)), Math.max(0, -j));
      const v = extract(patch, predict).frames[0];
      const info = evidence(v, models.detector);
      views.push({ v, info });
    }
    const key = det.species,
      threshold = key === 'cat' ? 0.36 : 0.69;
    const yes = views.filter((z) => z.info[key] > threshold);
    if (yes.length >= 2) {
      yes.sort((a, b) => b.info[key] - a.info[key]);
      det.status = 'ok';
      if (preference !== 'auto' && preference !== key) det.status = 'mismatch';
      det.weak = yes[1].info[key] < threshold + 0.1;
      det.speech = det.ev.some((z) => z.human > 0.65);
      det.ev[det.best][key] = yes[0].info[key];
    }
  }
  // One extra recall path for subtle meows missed by general AudioSet
  // classes. It cannot produce a context interpretation or overrule speech.
  if (det.status === 'unknown' && preference !== 'dog') {
    const candidates = det.ev
      .map((v, i) => ({ ...v, i }))
      .filter((e) => e.catProbe >= 0.95 && e.cat > 0.06 && e.other < 0.5 && x.frames[e.i].scores[15] > 0.05)
      .sort((a, b) => b.cat - a.cat);
    if (candidates.length) {
      det = { ...det, status: 'ok', species: 'cat', weak: true, speech: false, best: candidates[0].i };
    }
  }
  if (det.status !== 'ok') return { status: det.status, species: det.species };
  const { bursts, peakHz } = events(x, det);
  if (!bursts.length) return { status: 'unknown' };
  const cat = det.species === 'cat';
  const distribution = cat
    ? meow(samples, bursts, models.context)
    : classify(x.frames, models.arousal, false);
  const ranking = [0, 1, 2].sort((a, b) => distribution[b] - distribution[a]);
  const winner = ranking[0],
    v = distribution[winner],
    gap = v - distribution[ranking[1]];
  const label = kind(x.frames, det);
  const regular = cat ? ['meow', 'cat'].includes(label) : ['dog', 'bark', 'yip'].includes(label);
  const usable = regular && !det.weak && (cat ? v >= 0.55 && gap > 0.12 : v >= 0.45 && gap > 0.075);
  return {
    status: 'ok',
    species: det.species,
    weak: det.weak,
    speech: det.speech,
    kind: label,
    bursts,
    peakHz,
    level: Math.round(x.level),
    duration: x.duration,
    label: cat ? ['brush', 'wait', 'alone'][winner] : ['low', 'middle', 'high'][winner],
    usable,
    clipping: x.clipped > 0.004,
  };
}
if (typeof module !== 'undefined')
  Object.assign(module.exports, { identify, contour, meow, classify, analyse, quality });
if (typeof self !== 'undefined' && typeof document === 'undefined') {
  let predict, models;
  self.onmessage = async ({ data }) => {
    try {
      if (data.type === 'load') {
        models = JSON.parse(data.heads);
        if (models.version !== 2) throw Error('version');
        predict = await network(data.weights, WebAssembly.validate(data.fast) ? data.fast : data.portable);
        self.postMessage({ type: 'ready' });
      } else {
        const result = analyse(data.samples, data.preference, models, predict, (progress) =>
          self.postMessage({ type: 'progress', id: data.id, progress }),
        );
        self.postMessage({ type: 'result', id: data.id, result });
      }
    } catch (e) {
      self.postMessage({ type: 'error', id: data.id, message: e.message });
    }
  };
}
