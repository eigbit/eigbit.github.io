// 江南水乡 · 傍晚 —— a pop-up papercraft film (20 s). Built on the papercraft skill's 3D harness (harness.js, kept as is).
//
// PAPER SPEC
// BRIEF    Jiangnan water town at dusk: white-walled, black-tiled old houses lining a river, one stone arch bridge, a
//          wupeng (black-awning) boat rowed slowly along the river, willows on the banks, red lanterns under the eaves
//          that light up as the light falls. 30 s MP4, 1920x1080, 30 fps. Must-not: sky / horizon, gloss, text.
// SUBJECT  a canal junction: the main river runs left-right through the frame (the leading line, bending twice), a side
//          canal opens from the far bank under a high arch bridge whose arch faces the camera; houses terrace back in
//          four rows. First read: the white facades with their red lanterns above the water; then the boat.
// STOCK    cream cardstock, quiet fibre (0.6-0.8 felt); the canal and quays printed into the page.
// PALETTE  ground stone #c9c2b2 / paving #d8d1c1 / coping #a59d8c; water jade-grey #5f8986, deep #46706d; wall cream
//          #efe8da, patina #a3a699; roof ink-slate #474a53 / #5e626c; wood #5a3526, lattice #3c2418; lantern red
//          #c3302a + gold #dcae4c (accent 1); willow #98a45a / catkin #efe3a8 (accent 2); peach blossom #eab2b8;
//          ink #2e2018; shadow tint violet-navy at dusk.
// LIGHT    golden key #ffc48e from the left, 28 deg up -> dusk #ffa682 20 deg -> late dusk (cool sky key); violet fill
//          0.4 of key; lit lattice panes (#ffc45a) and lantern pools (#ffb070) carry the warmth.
// LENS     fov 26, pitch 51 -> 37 deg, sharp band ~0.26-0.30 of the frame, max blur 14 px; near willows and garden
//          pieces overlap the bottom edge; the house rows close the top of the frame (no horizon).
// FORMAT   1920x1080, 30 fps, 30 s, H.264 + AAC (felt piano + paper flaps).
// GROUND   flagstone quays with joints, a moss garden on the near side, the canals printed with a cut stone coping,
//          printed reflections (wall smears, lantern dashes, the arch's ring).
// LAYOUT   river bending twice; far quay with 4 house rows; side canal + arch bridge at x = 8; near quay with willows
//          and small groups; 20 kinds: two house types (firewall / overhanging gable), lanterns, arch bridge, lantern
//          posts, wupeng boat (rowed), moored boats, willow, blossom tree, camphor tree, bush, jars, pots, bench,
//          laundry rack, shop banner, mooring posts, Taihu rock, tufts, ducks, figures with umbrellas.
// MOTION   the page lies flat 0.6 s, the town rises in flat-stack order, lanterns flip down from the eaves (spring,
//          ~12 % overshoot), willows sway, the oar sculls, the boat bobs. Three shots: crane-in, truck with the boat,
//          orbit on the bridge.
// LIFE     peach petals drifting, swallows crossing, kitchen smoke from back-row chimneys, fireflies over the water as
//          it darkens, ducks floating.
// TYPES    box folds (+ stepped firewall cards on the gables, ridge crests, chimneys), full crosses (trees, lanterns),
//          layered cards (bushes), facing cards (props), built bridge, a boat built from folded facets.
// SOUND    flaps on the rise + felt-piano score (pentatonic), paper 18 dB under the music.
// BANNED   look.md 12 tells: gloss, grey shadows, sticker halos, edge-on slivers, colour fog, sky.
// QA       stills at 1.0, 3.2, 6.0, 9.5, 12.5, 16.5, 19.5 s; the full clip.

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, boxFold, layeredCard } from 'papercraft/lib/paperkit-3d.js';
import { bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';

const C = {
  ground: '#c9c2b2', groundB: '#bdb6a5', groundW: '#d3cbb9', paving: '#d8d1c1', paving2: '#cfc7b5', coping: '#a59d8c', moss: '#a6a886', mossB: '#8f956c',
  water: '#5f8986', waterDeep: '#46706d', ripple: '#d6e4dc',
  wall: '#efe8da', patina: '#a3a699', plinth: '#a9a494', roof: '#474a53', roofL: '#5e626c', ridge: '#34363d',
  wood: '#5a3526', lattice: '#3c2418', pane: '#ead2a0', interior: '#e2a85c', indigo: '#33466e', cloth: '#efe9dc',
  red: '#c3302a', redDeep: '#8a1e1a', gold: '#dcae4c',
  willow: '#98a45a', willowB: '#8a9a50', catkin: '#efe3a8', bark: '#5b4434',
  blossom: '#eab2b8', blossomB: '#d98e9a', leaf: '#5f7a4a', camphor: '#5c7448',
  stone: '#b4ad9e', stoneD: '#8f887a', hull: '#6a4a32', awning: '#2f2b28', straw: '#d6b469', skin: '#e6c6a2',
  jar: '#6b4128', pot: '#9a5a3c', ink: '#2e2018',
};
const D = P2.draw2;

// ---- the river (the leading line) and the bridge site ---------------------------------------------------------------
const RZ = (x) => -1 + 1.8 * Math.sin(0.07 * x + 0.6) + 0.9 * Math.sin(0.16 * x + 2.0);
const HALF = (x) => 4.2 + 0.25 * Math.sin(0.11 * x + 1.3);
const RZd = (x) => (RZ(x + 0.1) - RZ(x - 0.1)) / 0.2;
const farEdge = (x) => RZ(x) - HALF(x), nearEdge = (x) => RZ(x) + HALF(x);
const yawAt = (x) => Math.atan2(-RZd(x), 1);
const XB = 8, CANAL = 3.2;                                   // the side canal: x in XB +- CANAL, from the far edge back
const ZB = farEdge(XB) - 1.5;                                 // the bridge's centre line (its span runs along x)
const riverPts = []; for (let x = -80; x <= 80; x += 1) riverPts.push([x, RZ(x)]);
const halfAt = (k) => (t) => HALF(-80 + 160 * t) * k;

// ---- moods: this world's light (golden -> dusk -> late dusk) ---------------------------------------------------------
const golden_jn = { key: '#ffc48e', ki: 3.3, dir: [-0.86, 0.5, 0.42], fill: '#b8bad6', fi: 0.9, sky: '#ffe4cc', skyG: '#8a7c72', si: 0.45, leak: '#7a4a3c', glow: 0.35, lamp: 0,
  post: { exposure: 0.88, tint: [1.02, 0.99, 0.98], saturation: 1.0, haze: '#d6b69a', hazeStart: 30, hazeEnd: 95, hazeAmount: 0.3, vignette: 0.06, shadowTint: '#3a2418' } };
const dusk_jn = { key: '#ffa682', ki: 2.5, dir: [-0.9, 0.36, 0.38], fill: '#7470ae', fi: 1.15, sky: '#a49ccc', skyG: '#4e4870', si: 0.95, leak: '#5a4a86', glow: 1.1, lamp: 5,
  post: { exposure: 1.0, tint: [1.01, 0.97, 1.0], saturation: 0.95, haze: '#8e86a8', hazeStart: 26, hazeEnd: 85, hazeAmount: 0.42, vignette: 0.12, vignetteColor: '#1a1430', shadowTint: '#1e2050' } };
const eve_jn = { key: '#b4b2e8', ki: 1.55, dir: [-0.6, 0.72, 0.42], fill: '#6c7ac0', fi: 0.95, sky: '#5c66b2', skyG: '#2c2a48', si: 1.0, leak: '#2e3a88', wrap: 0.4, glow: 1.45, lamp: 5.5,
  post: { tint: [0.99, 0.98, 1.03], saturation: 1.08, exposure: 1.06, haze: '#3c4178', hazeStart: 22, hazeEnd: 75, hazeAmount: 0.62, vignette: 0.14, vignetteColor: '#0c0e28', shadowTint: '#161c4a', shadowLift: 0.04 } };

const H = createHarness({
  ground: C.ground, stock: '#f6f0e4', bounds: { x0: -76, x1: 76, z0: -64, z1: 42 },
  view: { pitch: 47, dist: 66, target: [-4, 1.5, -3] }, autoOpen: false, roam: true, crossTurn: 40,
  moods: { ...MOODS, golden_jn, dusk_jn, eve_jn }, mood: 'golden_jn',
  light: { leak: '#7a4a3c', shadowExtent: 60, distance: 130 },
});

// ---- the house layout first (pure data), so the ground can print their reflections ---------------------------------
let rnd = P2.rng(11);
const B = (a, b) => a + rnd() * (b - a);
const HOUSES = [];
const ROWS = [
  { front: (x) => farEdge(x) - 3.4, w: [5.0, 6.8], d: [4.0, 4.6], h: [4.4, 5.3], rh: [1.8, 2.3], fire: 0.45, jit: 0.15, gap: [0.0, 0.35], follow: 1 },
  { front: (x) => farEdge(x) - 9.8, w: [5.4, 7.4], d: [4.2, 4.8], h: [5.0, 6.1], rh: [2.0, 2.4], fire: 0.6, jit: 0.5, gap: [0.2, 1.4], follow: 0.6 },
  { front: (x) => farEdge(x) - 16.6, w: [5.8, 7.8], d: [4.2, 4.8], h: [5.4, 6.6], rh: [2.0, 2.5], fire: 0.65, jit: 0.7, gap: [0.6, 2.2], follow: 0.3 },
  { front: (x) => farEdge(x) - 23.6, w: [6.0, 8.0], d: [4.2, 4.8], h: [5.6, 6.8], rh: [2.1, 2.6], fire: 0.6, jit: 0.9, gap: [0.8, 2.6], follow: 0.15 },
];
ROWS.forEach((o, row) => {
  let x = -64 + B(0, 2);
  while (x < 60) {
    const w = B(o.w[0], o.w[1]), xc = x + w / 2;
    if (Math.abs(xc - XB) < CANAL + 1.4 + w / 2) { x = XB + CANAL + 1.4 + B(0.1, 0.6); continue; }
    const set = row === 0 && Math.abs(xc - XB) < 9 ? 1.7 : 0;
    HOUSES.push({ row, x: xc, z: o.front(xc) - set - B(0, o.jit), w, d: B(o.d[0], o.d[1]), wallH: B(o.h[0], o.h[1]), roofH: B(o.rh[0], o.rh[1]),
      fire: rnd() < o.fire, yaw: yawAt(xc) * o.follow + B(-0.03, 0.03), variant: rnd(), seed: 100 + HOUSES.length * 17 });
    x += w + B(o.gap[0], o.gap[1]);
  }
});
for (const h of HOUSES) h.gf = Math.min(2.5, h.wallH * 0.47);
// lanterns under the front row's waist eaves (local x on the facade)
for (const h of HOUSES) h.lx = h.row === 0 ? (h.w > 5.7 ? [-h.w * 0.3, h.w * 0.3] : [h.w * (h.variant < 0.5 ? -0.28 : 0.28)]) : (h.row === 1 && h.variant > 0.55 ? [h.w * 0.25] : []);
const toWorld = (h, lx, lz) => [h.x + lx * Math.cos(h.yaw) + lz * Math.sin(h.yaw), h.z - lx * Math.sin(h.yaw) + lz * Math.cos(h.yaw)];

// ---- the printed page: quays, garden, canals with a cut coping, printed reflections ---------------------------------
const bandBetween = (za, zb, x0 = -80, x1 = 80, step = 1) => { const p = []; for (let x = x0; x <= x1; x += step) p.push([x, za(x)]); for (let x = x1; x >= x0; x -= step) p.push([x, zb(x)]); return p; };
const sideCanal = (() => { const p = [], zt = farEdge(XB) + 0.6; for (let z = zt; z >= -64; z -= 1) p.push([XB - CANAL - 0.15 * Math.sin(z * 0.3), z]); for (let z = -64; z <= zt; z += 1) p.push([XB + CANAL + 0.15 * Math.sin(z * 0.27 + 1), z]); return p; })();
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts, water }) => {
  const G = H.bounds;
  washes([C.ground, C.groundB, C.groundW, C.groundB]);
  // flagstone joints in a band: courses along the quay, staggered cross joints, a few stones a tone lighter or darker
  const flags = (za, zb, x0 = -78, x1 = 78) => {
    g.lineCap = 'round';
    for (let x = x0; x < x1; x += 1.25 + r() * 0.5) {
      const a = za(x), b = zb(x), n = Math.max(2, Math.round(Math.abs(b - a) / 1.1));
      for (let k = 0; k < n; k++) {
        const z0 = a + (b - a) * k / n, z1 = a + (b - a) * (k + 1) / n, xx = x + (k % 2) * 0.6;
        if (r() < 0.35) { g.fillStyle = P2.rgba(r() < 0.5 ? '#f2ecde' : '#9c9484', 0.22); g.fillRect(X(xx) + 1, Z(Math.min(z0, z1)) + 1, 1.2 * ppu, Math.abs(z1 - z0) * ppu - 2); }
        g.strokeStyle = P2.rgba('#6e6656', 0.32); g.lineWidth = 0.06 * ppu;
        g.beginPath(); g.moveTo(X(xx), Z(z0)); g.lineTo(X(xx + (r() - 0.5) * 0.08), Z(z1)); g.stroke();
        g.beginPath(); g.moveTo(X(xx), Z(z1)); g.lineTo(X(xx + 1.25), Z(z1 + (r() - 0.5) * 0.06)); g.stroke();
      }
    }
  };
  // the town floor behind the quay: lanes and courtyards, a little darker
  torn(bandBetween((x) => farEdge(x) - 3.2, () => G.z0 - 1), C.paving2);
  flags((x) => farEdge(x) - 30, (x) => farEdge(x) - 3.2);
  // the far quay and the near quay: pale flagstones
  torn(bandBetween((x) => farEdge(x) + 0.3, (x) => farEdge(x) - 3.6), C.paving); flags((x) => farEdge(x) - 3.5, (x) => farEdge(x) + 0.2);
  torn(bandBetween((x) => nearEdge(x) - 0.3, (x) => nearEdge(x) + 4.0), C.paving); flags((x) => nearEdge(x) - 0.2, (x) => nearEdge(x) + 3.9);
  // the garden on the near side: moss with torn edges, a stepping-stone path that bends down to a landing
  torn(bandBetween((x) => nearEdge(x) + 4.2, () => G.z1 + 1), C.moss);
  for (const [cx, cz, rr] of [[-30, 14, 7], [-6, 18, 9], [20, 15, 8], [42, 19, 9]]) { const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; p.push([cx + Math.cos(a) * rr * (1 + 0.12 * Math.sin(a * 3)), nearEdge(cx) + cz - 8 + Math.sin(a) * rr * 0.55]); } torn(p, P2.rgba(C.mossB, 0.55)); }
  const lane = P2.pathLine([[-18, nearEdge(-18) + 3.4], [-15, nearEdge(-15) + 8], [-19, nearEdge(-19) + 13], [-14, nearEdge(-14) + 19], [-17, 40]]);
  for (let i = 0; i < lane.pts.length; i += 3) { const [x, z] = lane.pts[i], s = 0.55 + r() * 0.2; const p = []; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; p.push([x + Math.cos(a) * s * 1.3, z + Math.sin(a) * s]); } torn(p, '#d9d2c2'); }
  drifts((px, py) => {                                     // grass ticks and tiny flowers in the garden only
    const x = px / ppu + G.x0, z = py / ppu + G.z0; if (z < nearEdge(x) + 4.6) return;
    if (r() < 0.78) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#6c7448' : '#8c9460', 0.8); g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (r() - 0.5) * 3, py - 5 - r() * 5); g.stroke(); }
    else { g.fillStyle = r() < 0.5 ? '#f1e6d4' : '#d98e9a'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(px + Math.cos(t) * 2.2, py + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
  // the canals: a cut stone coping, jade-grey water, a deeper channel, sparse ripples running with the flow
  const river = bandOf(riverPts, halfAt(1));
  water(river, { colors: [C.water, C.waterDeep], rim: C.coping, rimPts: bandOf(riverPts, (t) => HALF(-80 + 160 * t) + 0.55), deepPts: bandOf(riverPts, halfAt(0.42)), edge: 'cut', marks: 'ripples', markColor: P2.rgba(C.ripple, 0.6), flow: 0, density: 0.75 });
  water(sideCanal, { colors: [C.water, C.waterDeep], rim: C.coping, rimPts: sideCanal.map(([x, z]) => [XB + (x - XB) * 1.16, z]), deepPts: sideCanal.map(([x, z]) => [XB + (x - XB) * 0.45, z]), edge: 'cut', marks: 'ripples', markColor: P2.rgba(C.ripple, 0.5), flow: Math.PI / 2, density: 0.7 });
  // coping joints along both river edges
  g.strokeStyle = P2.rgba('#4e4638', 0.4); g.lineWidth = 0.05 * ppu;
  for (let x = -78; x < 78; x += 0.9) for (const [e, s] of [[farEdge, -1], [nearEdge, 1]]) { const z = e(x); g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x), Z(z + s * 0.55)); g.stroke(); }
  // landings (河埠头): stone steps running down into the water
  for (const [x, e, s] of [[-26, nearEdge, 1], [21, nearEdge, 1], [-40, farEdge, -1], [-8, farEdge, -1], [30, farEdge, -1]]) {
    const z = e(x);
    for (let k = 0; k < 4; k++) { const z0 = z - s * (k * 0.42), z1 = z0 - s * 0.42; g.fillStyle = P2.shade(C.coping, 0.12 - k * 0.07); g.fillRect(X(x - 1.1), Z(Math.min(z0, z1)), 2.2 * ppu, 0.42 * ppu); g.fillStyle = P2.rgba('#3e382e', 0.45); g.fillRect(X(x - 1.1), Z(s > 0 ? z1 : z0) - 1, 2.2 * ppu, 0.05 * ppu); }
  }
  // printed reflections (never a mirror render): broken dashes of the white walls and dark roofs, lantern red, the arch
  g.save(); g.beginPath(); river.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.clip();
  for (const h of HOUSES) {
    if (h.row !== 0) continue;
    const e = farEdge(h.x) + 0.15, wallL = h.wallH * 0.62, roofL = h.roofH * 0.7;
    for (let z = e; z < e + wallL + roofL; z += 0.2) {
      if (r() < 0.3) continue;
      const roof = z > e + wallL, j = (r() - 0.5) * 0.4, fade = 1 - (z - e) / (wallL + roofL) * 0.6;
      g.strokeStyle = roof ? P2.rgba('#2a3436', 0.22 * fade) : P2.rgba('#eef2ea', 0.2 * fade); g.lineWidth = 0.1 * ppu;
      g.beginPath(); g.moveTo(X(h.x - h.w / 2 + 0.2 + j), Z(z)); g.lineTo(X(h.x + h.w / 2 - 0.2 + j), Z(z)); g.stroke();
    }
    for (const lx of h.lx) {
      const [wx] = toWorld(h, lx, 0);
      for (let z = e + (h.gf - 1.0) * 0.9; z < e + h.gf * 1.05; z += 0.17) {
        const ww = 0.12 + r() * 0.3;
        g.strokeStyle = P2.rgba(r() < 0.5 ? '#c8452e' : '#e59a52', 0.6); g.lineWidth = 0.09 * ppu;
        g.beginPath(); g.moveTo(X(wx - ww), Z(z)); g.lineTo(X(wx + ww), Z(z)); g.stroke();
      }
    }
  }
  // the arch bridge's reflection closes its arch into a ring
  { const e = farEdge(XB) + 0.2, aw = 2.73, ah = 3.1;
    for (let i = 0; i < 26; i++) { const a = Math.PI * i / 25, x = XB + Math.cos(a) * aw, z = e + Math.sin(a) * ah * 0.95; g.strokeStyle = P2.rgba('#e6e0d2', 0.42); g.lineWidth = 0.18 * ppu; g.beginPath(); g.moveTo(X(x - 0.25), Z(z)); g.lineTo(X(x + 0.25), Z(z)); g.stroke(); }
    for (let z = e; z < e + ah * 1.5; z += 0.2) { if (r() < 0.25) continue; g.strokeStyle = P2.rgba('#e9e3d6', 0.16); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(XB - 6.2), Z(z)); g.lineTo(X(XB - aw - 0.4), Z(z)); g.moveTo(X(XB + aw + 0.4), Z(z)); g.lineTo(X(XB + 6.2), Z(z)); g.stroke(); } }
  g.restore();
});

// ---- prints: every piece a small layered paper collage, designed for this town ---------------------------------------
const stains = (P, x0, x1, ytop, n) => P.draw((g) => {     // soft grey-green rain streaks running down from the eaves
  for (let i = 0; i < n; i++) {
    const x = x0 + P.r() * (x1 - x0), w = 0.25 + P.r() * 0.8, L = 0.8 + P.r() * ytop * 0.55;
    const gr = g.createLinearGradient(0, ytop, 0, ytop - L); gr.addColorStop(0, P2.rgba(C.patina, 0.34)); gr.addColorStop(1, P2.rgba(C.patina, 0));
    g.fillStyle = gr; g.fillRect(x, ytop - L, w, L);
  }
});
const latticeWindow = (P, cx, cy, ww, wh) => {
  const x0 = cx - ww / 2, y0 = cy - wh / 2, t = 0.075, nx = 4, ny = 3;
  P.layer((g) => g.fillRect(x0 - 0.11, y0 - 0.11, ww + 0.22, wh + 0.22), C.lattice, { lip: 0.8, depth: 0.8 });
  P.layer((g) => g.fillRect(x0, y0, ww, wh), C.pane, { lip: 0, shadow: 0.8, depth: 0.5 });
  P.glow((gc) => gc.fillRect(x0, y0, ww, wh));
  const bars = (g) => {
    for (let i = 1; i < nx; i++) g.fillRect(x0 + ww * i / nx - t / 2, y0, t, wh);
    for (let j = 1; j < ny; j++) g.fillRect(x0, y0 + wh * j / ny - t / 2, ww, t);
    const s = Math.min(ww, wh) * 0.3; g.fillRect(cx - s / 2, cy - s / 2, s, t); g.fillRect(cx - s / 2, cy + s / 2 - t, s, t); g.fillRect(cx - s / 2, cy - s / 2, t, s); g.fillRect(cx + s / 2 - t, cy - s / 2, t, s);
  };
  P.layer(bars, C.lattice, { lip: 0.5, shadow: 0.7, depth: 0.45 });
  P.glow((gc) => { gc.fillStyle = '#000'; bars(gc); });
  P.layer((g) => g.fillRect(x0 - 0.2, y0 - 0.24, ww + 0.4, 0.13), C.wood, { lip: 0.8, depth: 0.6 });
};
const paintFacade = (h) => (P) => {
  const { box } = P, w = h.w, gf = h.gf, top = h.wallH, r = P.r;
  P.gradient(P2.shade(C.wall, 0.04), P2.shade(C.wall, -0.06), 0.5); P.felt(0.7);
  stains(P, box.x0, box.x1, top, 4 + Math.floor(r() * 4));
  P.layer((g) => g.fillRect(box.x0 - 1, -1, box.w + 2, 1.42), C.plinth, { lip: 0.8, depth: 0.8 });
  P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(C.plinth, -0.45), 0.5); g.lineWidth = 0.035; for (let x = box.x0 + 0.4 * r(); x < box.x1; x += 0.7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 0.42); g.stroke(); } g.beginPath(); g.moveTo(box.x0, 0.21); g.lineTo(box.x1, 0.21); g.stroke(); });
  if (h.row === 0 && h.variant < 0.55) {                    // a shop: plank shutters (排门板) with one bay open and lit
    const x0 = box.x0 + 0.3, x1 = box.x1 - 0.3, y0 = 0.42, y1 = gf - 0.14, pw = 0.44;
    P.layer((g) => g.fillRect(x0 - 0.09, y0, x1 - x0 + 0.18, y1 - y0 + 0.09), C.lattice, { lip: 0.7, depth: 0.7 });
    const openW = Math.min(1.7, (x1 - x0) * 0.32), open0 = x0 + (x1 - x0 - openW) * (0.2 + r() * 0.6);
    P.layer((g) => g.fillRect(open0, y0, openW, y1 - y0), C.interior, { lip: 0, shadow: 1, depth: 0.7 });
    P.glow((gc) => { gc.globalAlpha = 0.9; gc.fillRect(open0, y0, openW, y1 - y0); });
    P.draw((g) => { g.fillStyle = P2.rgba('#6a3a1c', 0.6); g.fillRect(open0 + 0.1, y0 + 0.75, openW - 0.2, 0.07); g.fillRect(open0 + 0.1, y0 + 1.25, openW - 0.2, 0.07);
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(open0 + 0.25 + k * (openW - 0.4) / 3, y0 + 0.95, 0.11, 0.14, 0, 0, 7); g.fill(); } });
    P.layer((g) => { for (let x = x0; x < x1 - 0.05; x += pw) { if (x + pw > open0 - 0.02 && x < open0 + openW + 0.02) continue; g.fillRect(x + 0.025, y0 + 0.02, Math.min(pw, x1 - x) - 0.05, y1 - y0 - 0.05); } }, P2.shade(C.wood, 0.06), { lip: 0.7, depth: 0.6 });
    P.layer((g) => g.fillRect(open0 - 0.06, y1 - 0.66, openW + 0.12, 0.66), C.indigo, { lip: 0.8, depth: 0.7 });   // blue print cloth
    P.draw((g) => { g.fillStyle = P2.rgba(C.cloth, 0.85); for (let x = open0 + 0.12; x < open0 + openW - 0.05; x += 0.26) for (let y = y1 - 0.56; y < y1 - 0.08; y += 0.2) { g.beginPath(); g.arc(x + ((Math.round((y - y1) / 0.2) & 1) ? 0.13 : 0), y, 0.035, 0, 7); g.fill(); } });
  } else {                                                   // a house door in a stone frame, red couplets, a lattice window
    const dx = box.x0 + w * (0.28 + r() * 0.44), dw = 1.1, dh = Math.min(2.0, gf - 0.6);
    P.layer((g) => g.fillRect(dx - dw / 2 - 0.2, 0.42, dw + 0.4, dh + 0.2), C.stone, { lip: 0.8, depth: 0.8 });
    P.layer((g) => { g.fillRect(dx - dw / 2, 0.42, dw / 2 - 0.025, dh); g.fillRect(dx + 0.025, 0.42, dw / 2 - 0.025, dh); }, C.wood, { lip: 0.7, depth: 0.7 });
    P.layer((g) => { g.fillRect(dx - dw / 2 - 0.42, 0.75, 0.18, dh - 0.4); g.fillRect(dx + dw / 2 + 0.24, 0.75, 0.18, dh - 0.4); }, C.red, { lip: 0.7, depth: 0.5 });
    P.draw((g) => { g.strokeStyle = C.gold; g.lineWidth = 0.035; for (const sx of [-0.14, 0.14]) { g.beginPath(); g.arc(dx + sx, 0.42 + dh * 0.55, 0.07, 0, 7); g.stroke(); } });
    const wx = dx < (box.x0 + box.x1) / 2 ? dx + 1.75 : dx - 1.75;
    if (Math.abs(wx) < w / 2 - 0.65) latticeWindow(P, wx, 0.42 + dh * 0.58, 0.95, 0.85);
  }
  // the waist eave (腰檐): a band of tiles with round drip ends and the soft shadow it casts on the wall
  P.draw((g) => { const gr = g.createLinearGradient(0, gf - 0.05, 0, gf - 0.6); gr.addColorStop(0, 'rgba(40,28,30,0.32)'); gr.addColorStop(1, 'rgba(40,28,30,0)'); g.fillStyle = gr; g.fillRect(box.x0 - 1, gf - 0.6, box.w + 2, 0.56); });
  P.layer((g) => g.fillRect(box.x0 - 1, gf - 0.04, box.w + 2, 0.42), C.roof, { lip: 0.9, depth: 0.9 });
  P.layer((g) => { for (let x = box.x0 + 0.12; x < box.x1; x += 0.27) { g.beginPath(); g.arc(x, gf - 0.03, 0.1, 0, 7); g.fill(); } }, C.roofL, { lip: 0.7, depth: 0.5 });
  P.draw((g) => { g.fillStyle = P2.rgba('#8f939c', 0.5); for (let x = box.x0 + 0.1; x < box.x1; x += 0.27) g.fillRect(x, gf + 0.05, 0.12, 0.3); });
  // upper floor: lattice windows (some behind a wooden railing)
  const n = Math.max(1, Math.round((w - 0.8) / 1.75)), ww = Math.min(1.3, (w - 0.8) / n - 0.42), wh = Math.min(1.35, top - gf - 1.25), cy = gf + 0.38 + (top - gf - 0.38) * 0.5;
  for (let i = 0; i < n; i++) latticeWindow(P, box.x0 + 0.4 + (i + 0.5) * (w - 0.8) / n, cy, ww, wh);
  if (h.variant > 0.4 && h.row < 2) {
    const y0 = cy - wh / 2 - 0.32, y1 = y0 + 0.5;
    P.layer((g) => { g.fillRect(box.x0 + 0.25, y1 - 0.08, box.w - 0.5, 0.1); g.fillRect(box.x0 + 0.25, y0, box.w - 0.5, 0.08); for (let x = box.x0 + 0.3; x < box.x1 - 0.3; x += 0.2) g.fillRect(x, y0, 0.07, y1 - y0); }, C.wood, { lip: 0.7, shadow: 1, depth: 0.6 });
  }
  P.draw((g) => { const gr = g.createLinearGradient(0, top, 0, top - 0.6); gr.addColorStop(0, 'rgba(40,28,30,0.3)'); gr.addColorStop(1, 'rgba(40,28,30,0)'); g.fillStyle = gr; g.fillRect(box.x0 - 1, top - 0.6, box.w + 2, 0.61); });
  P.innerShade(P2.shade(C.wall, -0.6), { alpha: 0.26, blurPx: 10 });
};
const paintGable = (h) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.wall, 0.02), P2.shade(C.wall, -0.08), 0.5); P.felt(0.7);
  stains(P, box.x0, box.x1, h.wallH + h.roofH * 0.5, 4);
  P.layer((g) => g.fillRect(box.x0 - 1, -1, box.w + 2, 1.42), C.plinth, { lip: 0.8, depth: 0.8 });
  const cx = (box.x0 + box.x1) / 2, cy = h.wallH * 0.72;
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, 0.42, 0, 7); g.fill(); }, C.lattice, { lip: 0.8 });
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, 0.3, 0, 7); g.fill(); }, C.pane, { lip: 0, shadow: 0.8 });
  P.glow((gc) => { gc.beginPath(); gc.arc(cx, cy, 0.3, 0, 7); gc.fill(); });
  P.layer((g) => { g.fillRect(cx - 0.3, cy - 0.035, 0.6, 0.07); g.fillRect(cx - 0.035, cy - 0.3, 0.07, 0.6); }, C.lattice, { lip: 0.5, depth: 0.4 });
  P.innerShade(P2.shade(C.wall, -0.6), { alpha: 0.3, blurPx: 10 });
};
const paintRoof = (h) => (P) => {   // slate-ink tiles laid in vertical channels, round drip tiles at the eave, a little moss
  const { box } = P;
  P.gradient(P2.shade(C.roof, 0.06), P2.shade(C.roof, -0.1), 0); P.felt(0.6);
  P.layer((g) => { for (let x = box.x0 + 0.04; x < box.x1; x += 0.3) g.fillRect(x, box.y0 - 1, 0.15, box.h + 2); }, C.roofL, { lip: 0.8, shadow: 1, depth: 0.55 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#1e2026', 0.3); g.lineWidth = 0.03; for (let y = box.y0 + 0.3; y < box.y1; y += 0.3) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); } });
  P.layer((g) => { for (let x = box.x0 + 0.115; x < box.x1; x += 0.3) { g.beginPath(); g.arc(x, box.y0 + 0.08, 0.11, 0, 7); g.fill(); } }, P2.shade(C.roofL, 0.12), { lip: 0.8, depth: 0.5 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - 0.14, box.w + 2, 0.2), C.ridge, { lip: 0.7 });
  P.marks('dab', { color: '#7d8a56', alpha: 0.5, size: 0.07, density: 0.06 });
  P.innerShade('#15161a', { alpha: 0.25, blurPx: 8 });
};
// the stepped firewall (马头墙) in a gable's own frame: x from the front edge (0) to the back (d), mirrored for the left
function screenWallPts(h) {
  const W = h.w + 0.16, y0 = h.wallH - 0.18, lv = [h.wallH + 0.42, h.wallH + h.roofH * 0.5 + 0.4, h.wallH + h.roofH * 0.86 + 0.4], us = [0, 0.17, 0.35];
  const L = [[0, y0], [0, lv[0]]];
  for (let i = 0; i < 3; i++) { const xs = us[i] * W, xe = (i < 2 ? us[i + 1] : 0.5) * W; L.push([xs, lv[i] + 0.38], [xs + 0.24, lv[i] + 0.15], [xe, lv[i] + 0.15]); }
  const R = L.slice(0, -1).reverse().map(([x, y]) => [W - x, y]);
  return L.concat(R).map(([x, y]) => [x - W / 2, y]).reverse();
}
function firewallPts(d, h) {
  const lv = [h.wallH + 0.45, h.wallH + h.roofH * 0.6 + 0.45, h.wallH + h.roofH + 0.55], us = [0, 0.19, 0.37];
  const L = [[0, 0], [0, lv[0]]];
  for (let i = 0; i < 3; i++) { const xs = us[i] * d, xe = (i < 2 ? us[i + 1] : 0.5) * d; L.push([xs, lv[i] + 0.36], [xs + 0.22, lv[i] + 0.14], [xe, lv[i] + 0.14]); }
  const R = L.slice(0, -1).reverse().map(([x, y]) => [d - x, y]);
  return { pts: L.concat(R), lv };
}
const paintFirewall = (pts) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.wall, 0.03), P2.shade(C.wall, -0.07), 0.3); P.felt(0.7);
  stains(P, box.x0, box.x1, box.y1 - 0.4, 6);
  P.layer((g) => { g.save(); P2.tracePath(g, pts); g.fill(); g.globalCompositeOperation = 'destination-out'; g.translate(0, -0.36); P2.tracePath(g, pts); g.fill(); g.restore(); }, C.roof, { lip: 0.9, depth: 0.8 });
  P.draw((g) => { const gr = g.createLinearGradient(0, box.y0, 0, box.y0 + 0.5); gr.addColorStop(0, 'rgba(40,28,30,0.28)'); gr.addColorStop(1, 'rgba(40,28,30,0)'); g.fillStyle = gr; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.5); });
  P.innerShade(P2.shade(C.wall, -0.6), { alpha: 0.28, blurPx: 10 });
};
const crestPts = (L) => [[-L / 2, 0], [L / 2, 0], [L / 2 + 0.16, 0.56], [L / 2 - 0.2, 0.3], [-L / 2 + 0.2, 0.3], [-L / 2 - 0.16, 0.56]];
const paintCrest = (P) => { P.gradient(P2.shade(C.ridge, 0.1), P2.shade(C.ridge, -0.05), 0); P.felt(0.5); P.layer((g) => { for (let x = P.box.x0 + 0.3; x < P.box.x1 - 0.3; x += 0.36) { g.beginPath(); g.arc(x, 0.16, 0.08, 0, 7); g.fill(); } }, C.roofL, { lip: 0.7, depth: 0.4 }); };
const paintChimney = (P) => { P.gradient('#b9b2a4', '#948c7e', 0.4); P.felt(0.6); P.marks('brick', { color: '#5a5246', alpha: 0.45, size: 0.12 }); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - 0.14, P.box.w + 2, 0.2), C.ridge, { lip: 0.7 }); };

// ---- the red lantern: a slotted cross (two printed planes), its paper body glows ------------------------------------
const lanternPts = P2.fromDrawing((g) => {
  D.rect(g, -0.035, 1.02, 0.07, 0.3); D.rect(g, -0.16, 0.93, 0.32, 0.12, 0.02); D.ell(g, 0, 0.62, 0.31, 0.34); D.rect(g, -0.16, 0.21, 0.32, 0.12, 0.02);
  D.poly(g, [[-0.06, 0.22], [0.06, 0.22], [0.1, 0.0], [-0.1, 0.0]]);
}, { w: 0.72, h: 1.34, res: 160, name: 'lantern' });
const paintLantern = (P) => {
  P.parts((g, ink) => {
    g.fillStyle = ink(C.redDeep); g.beginPath(); g.ellipse(0, 0.62, 0.31, 0.34, 0, 0, 7); g.fill();
    g.fillStyle = ink(C.red); g.beginPath(); g.ellipse(-0.02, 0.63, 0.25, 0.31, 0, 0, 7); g.fill();
    g.fillStyle = ink('#2a1a12'); g.fillRect(-0.16, 0.93, 0.32, 0.12); g.fillRect(-0.16, 0.21, 0.32, 0.12);
    g.fillStyle = ink(C.gold); g.fillRect(-0.12, 0.96, 0.24, 0.05); g.fillRect(-0.12, 0.25, 0.24, 0.05);
    g.fillStyle = ink(C.red); g.beginPath(); g.moveTo(-0.06, 0.22); g.lineTo(0.06, 0.22); g.lineTo(0.1, 0); g.lineTo(-0.1, 0); g.closePath(); g.fill();
    g.fillStyle = ink(C.gold, 'print'); g.fillRect(-0.07, 0.15, 0.14, 0.035);
    g.fillStyle = ink('#3a2416', 'print'); g.fillRect(-0.035, 1.05, 0.07, 0.28);
  }, { depth: 0.35 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#5a0e0a', 0.55); g.lineWidth = 0.022; for (const k of [-0.62, -0.25, 0.12, 0.5]) { g.beginPath(); g.ellipse(0, 0.62, Math.abs(k) * 0.32 + 0.02, 0.33, 0, -Math.PI / 2, Math.PI / 2, k < 0); g.stroke(); } });
  P.glow((gc) => { gc.globalAlpha = 0.95; gc.beginPath(); gc.ellipse(-0.02, 0.63, 0.27, 0.32, 0, 0, 7); gc.fill(); gc.globalAlpha = 0.35; gc.beginPath(); gc.ellipse(0, 0.62, 0.31, 0.34, 0, 0, 7); gc.fill();
    gc.globalAlpha = 1; gc.strokeStyle = '#000'; gc.lineWidth = 0.03; for (const k of [-0.62, -0.25, 0.12, 0.5]) { gc.beginPath(); gc.ellipse(0, 0.62, Math.abs(k) * 0.32 + 0.02, 0.33, 0, -Math.PI / 2, Math.PI / 2, k < 0); gc.stroke(); } });
};
let lanternSeed = 900;
const LANTERNS = [];
function makeLantern(sc = 1) {
  const node = crossCard(lanternPts, { paper: H.paper, seed: lanternSeed++, thickness: 0.035, edgeWidth: 0.03, pxPerUnit: 120, paint: paintLantern, glowColor: '#ff5a2e', glow: 0, folds: [], contact: null });
  node.scale.setScalar(sc); node.position.y = -1.32 * sc;
  node.rotation.y = 0.45;
  const glows = []; node.traverse((o) => { if (o.userData.setGlow) glows.push(o.userData.setGlow); });
  return { node, glows };
}

// ---- the houses: box folds with this town's prints; firewalls or a curled ridge crest; lanterns under the eaves -------
const CHIMNEYS = [], HOUSE_H = [];
const igniteAt = (x) => 8.0 + THREE.MathUtils.clamp((x + 40) / 80, 0, 1) * 4.6;
function buildHouse(h) {
  const ov = h.fire ? 0.06 : 0.42, print = H.cardOpts(h.x, h.z);
  const node = boxFold({ w: h.w, d: h.d, wallH: h.wallH, roofH: h.roofH, overhang: ov, paper: H.paper, seed: h.seed,
    paints: { front: paintFacade(h), gable: paintGable(h), roof: paintRoof(h) }, print });
  const parts = node.userData.parts, base = { paper: H.paper, thickness: 0.09, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit, effects: print.effects, back: 'mirror', folds: ['bottom'] };
  if (h.fire) {
    const pts = screenWallPts(h);
    const fw = makeCard(pts, { ...base, seed: h.seed + 41, back: 'kraft', paint: paintFirewall(pts) });
    fw.position.z = 0.15; node.add(fw);
  } else {
    const crest = makeCard(crestPts(h.w + 2 * ov + 0.1), { ...base, seed: h.seed + 47, paint: paintCrest });
    crest.position.set(0, -0.12, 0.02); node.userData.ridge.add(crest);
  }
  if (h.row >= 1 && h.variant > 0.62) {
    const ch = makeCard(P2.shape.rect(0.5, 1.05), { ...base, seed: h.seed + 53, paint: paintChimney });
    ch.position.set(h.w * (h.variant > 0.8 ? 0.26 : -0.26), -0.4, 0.04); node.userData.ridge.add(ch);
    CHIMNEYS.push({ object: ch, offset: [0, 1.1, 0] });
  }
  const hinge = H.popup(null, null, { node, height: h.wallH + h.roofH, x: h.x, z: h.z, yaw: h.yaw });
  H.glowing(parts.front); H.glowing(parts.right); H.glowing(parts.left);
  for (const lx of h.lx) {
    const L = makeLantern(1.32), pivot = new THREE.Group();
    pivot.position.set(lx, h.gf + 0.02, 0.6); pivot.add(L.node); node.add(pivot);
    const [wx, wz] = toWorld(h, lx, 0.6);
    LANTERNS.push({ ...L, pivot, x: wx, z: wz, y: h.gf - 0.75, t0: igniteAt(wx) + (rnd() - 0.5) * 0.5, flipAt: 2.75 + (h.x + 64) / 124 * 0.9 + rnd() * 0.25, ph: rnd() * 6.28, row: h.row });
  }
  HOUSE_H.push(hinge);
}

// ---- the arch bridge: the kit's built bridge (ramps + crown, leaning sides with the arch cut) in this town's granite ---
const paintTreads = (P) => {
  const { box } = P, n = Math.max(3, Math.round(box.h / 0.4));
  P.gradient(P2.shade(C.stone, 0.06), P2.shade(C.stone, -0.1), 0); P.felt(0.7);
  P.layer((g) => { for (let i = 0; i < n; i++) g.fillRect(box.x0 - 1, box.y0 + box.h * i / n + 0.035, box.w + 2, box.h / n - 0.08); }, P2.shade(C.stone, 0.1), { lip: 0.8, depth: 0.6 });
  P.marks('dab', { color: '#7f8c5a', alpha: 0.45, size: 0.06, density: 0.08 });
  P.innerShade('#3a3428', { alpha: 0.25, blurPx: 8 });
};
const paintBridgeSide = (deckH, arch) => (P) => {
  const { box, U } = P, c = C.stone;
  P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0); P.felt(0.9);
  P.marks('brick', { color: P2.shade(c, -0.42), alpha: 0.42, size: 0.055, width: 1.3 });
  if (arch) {
    P.layer((g) => { const n = 17; for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n + 0.008, a1 = Math.PI * (i + 1) / n - 0.008, R0 = 1, R1 = 1.2;
      g.beginPath(); g.moveTo(Math.cos(a0) * arch.w / 2 * R0, Math.sin(a0) * arch.h * R0); g.lineTo(Math.cos(a0) * arch.w / 2 * R1, Math.sin(a0) * arch.h * R1);
      g.lineTo(Math.cos(a1) * arch.w / 2 * R1, Math.sin(a1) * arch.h * R1); g.lineTo(Math.cos(a1) * arch.w / 2 * R0, Math.sin(a1) * arch.h * R0); g.closePath(); g.fill(); } }, P2.shade(c, 0.14), { lip: 0.8, rim: 0.4, depth: 0.7 });
    P.layer((g) => g.fillRect(-0.32, arch.h * 1.24, 0.64, 0.52), P2.shade(c, 0.2), { lip: 0.8, depth: 0.6 });
    P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(c, -0.5), 0.6); g.lineWidth = 0.04; g.strokeRect(-0.24, arch.h * 1.24 + 0.08, 0.48, 0.36); });
  }
  P.layer((g) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const x = box.x0 + box.w * i / 48; (i ? g.lineTo : g.moveTo).call(g, x, deckH(x) - U * 0.025); } for (let i = 48; i >= 0; i--) { const x = box.x0 + box.w * i / 48; g.lineTo(x, deckH(x) + U * 0.06); } g.closePath(); g.fill(); }, P2.shade(c, -0.2), { lip: 0.6, depth: 0.7 });
  P.layer((g) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const x = box.x0 + box.w * i / 48; (i ? g.lineTo : g.moveTo).call(g, x, deckH(x) + U * 0.06); } g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x0 - 1, box.y1 + 1); g.closePath(); g.fill(); }, P2.shade(c, 0.12), { rim: 0.9, lip: 0.8 });
  P.layer((g) => { for (let x = box.x0 + 0.5; x < box.x1 - 0.9; x += 1.15) { const y = Math.max(deckH(x), deckH(x + 0.8)) + U * 0.06 + 0.16; g.fillRect(x, y, 0.8, 0.34); } }, P2.shade(c, -0.04), { lip: 0.5, shadow: 0.6, shade: 1.2, depth: 0.5 });
  P.layer((g) => { const r = P.r; for (const x0 of [box.x0 + box.w * 0.18, box.x0 + box.w * 0.74]) for (let k = 0; k < 16; k++) { const x = x0 + (r() - 0.5) * 1.3, y = deckH(x) + U * 0.06 - r() * 1.3; g.beginPath(); g.ellipse(x, y, 0.13, 0.085, r() * 3, 0, 7); g.fill(); } }, '#6f8a48', { lip: 0.8, depth: 0.5 });
  P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 10 });
};

// ---- the wupeng boat: hull sides folded in three facets, a plank deck, a black woven awning of bent facets, a
// boatman sculling a long oar (橹) at the stern ---------------------------------------------------------------------
const paintHull = (P) => {
  const { box, pts } = P;
  P.gradient(P2.shade(C.hull, 0.1), P2.shade(C.hull, -0.14), 0); P.felt(0.7);
  P.layer((g) => { for (let y = box.y0 + 0.14; y < box.y1; y += 0.17) g.fillRect(box.x0 - 1, y, box.w + 2, 0.1); }, P2.shade(C.hull, 0.09), { lip: 0.6, depth: 0.4 });
  P.layer((g) => { g.save(); P2.tracePath(g, pts); g.fill(); g.globalCompositeOperation = 'destination-out'; g.translate(0, -0.11); P2.tracePath(g, pts); g.fill(); g.restore(); }, '#a8432e', { lip: 0.8, depth: 0.5 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.12), '#2c2420', { lip: 0.3, depth: 0.4 });
  P.innerShade('#1a1008', { alpha: 0.3, blurPx: 8 });
};
const paintDeck = (P) => { const { box } = P; P.gradient('#8a6a4a', '#6e523a', 0.3); P.felt(0.6); P.layer((g) => { for (let y = box.y0; y < box.y1; y += 0.22) g.fillRect(box.x0 - 1, y + 0.02, box.w + 2, 0.18); }, '#97785a', { lip: 0.5, depth: 0.4 }); };
const paintAwning = (P) => {
  const { box } = P;
  P.gradient(P2.shade(C.awning, 0.12), P2.shade(C.awning, -0.05), 0); P.felt(0.5);
  P.marks('hatch', { color: '#8a8070', alpha: 0.32, size: 0.06, angle: 0.7, width: 1.4 });
  P.marks('hatch', { color: '#8a8070', alpha: 0.26, size: 0.06, angle: -0.7, width: 1.4 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, 0.12 + 1, box.h + 2); g.fillRect(box.x1 - 0.12, box.y0 - 1, 1.12, box.h + 2); }, '#4a3a2c', { lip: 0.6, depth: 0.4 });
};
const manPts = P2.fromDrawing((gg) => {
  D.poly(gg, [[-0.2, 0], [0.18, 0], [0.22, 0.85], [0.16, 1.42], [-0.2, 1.42], [-0.24, 0.85]]);
  D.ell(gg, 0.03, 1.57, 0.14, 0.16);
  D.poly(gg, [[-0.48, 1.66], [0.52, 1.66], [0.03, 1.96]]);
  D.poly(gg, [[0.08, 1.3], [0.6, 1.08], [0.66, 1.17], [0.13, 1.42]]);
}, { w: 1.3, h: 2.0, res: 120, name: 'boatman' });
const paintMan = (P) => {
  P.parts((g, ink) => {
    g.fillStyle = ink('#26324e'); g.beginPath(); g.moveTo(-0.2, 0); g.lineTo(0.18, 0); g.lineTo(0.2, 0.75); g.lineTo(-0.22, 0.75); g.closePath(); g.fill();
    g.fillStyle = ink(C.indigo); g.beginPath(); g.moveTo(-0.24, 0.72); g.lineTo(0.22, 0.72); g.lineTo(0.16, 1.42); g.lineTo(-0.2, 1.42); g.closePath(); g.fill();
    g.fillStyle = ink('#e9e2d2'); g.fillRect(-0.23, 0.78, 0.45, 0.07);
    g.fillStyle = ink(C.skin); g.beginPath(); g.ellipse(0.03, 1.57, 0.14, 0.16, 0, 0, 7); g.fill();
    g.fillStyle = ink(C.indigo); g.beginPath(); g.moveTo(0.08, 1.3); g.lineTo(0.6, 1.08); g.lineTo(0.66, 1.17); g.lineTo(0.13, 1.42); g.closePath(); g.fill();
    g.fillStyle = ink(C.straw); g.beginPath(); g.moveTo(-0.48, 1.66); g.lineTo(0.52, 1.66); g.lineTo(0.03, 1.96); g.closePath(); g.fill();
    g.fillStyle = ink('#3a2a1a', 'print'); g.beginPath(); g.arc(0.11, 1.58, 0.022, 0, 7); g.fill();
  }, { depth: 0.4 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#8a6a32', 0.7); g.lineWidth = 0.025; for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(-0.48 + k * 0.51, 1.66 + k * 0.3); g.lineTo(0.52 - k * 0.49, 1.66 + k * 0.3); g.stroke(); } });
};
const paintWood = (col) => (P) => { const { box } = P; P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.12), 0.4); P.felt(0.6); P.marks('hatch', { color: P2.shade(col, -0.35), alpha: 0.3, size: 0.05, angle: 0.05 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); };
function makeBoat(seed, { man = true, s = 1 } = {}) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.scale.setScalar(s);
  const L = 2.8, BW = 0.8, base = { paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 64 };
  const yt = (x) => 0.6 + 0.42 * Math.pow(Math.abs(x) / L, 2.4), yb = (x) => 0.03 + 0.44 * Math.pow(Math.abs(x) / L, 3);
  const prof = (xa, xb, len) => { const top = [], bot = []; for (let i = 0; i <= 14; i++) { const x = xa + (xb - xa) * i / 14, u = len * i / 14; top.push([u, yt(x)]); bot.push([u, yb(x)]); } return bot.concat(top.reverse()); };
  const segs = [[-L, -1.5, 0, BW], [-1.5, 1.6, BW, BW], [1.6, L, BW, 0]];
  let k = 0;
  for (const side of [1, -1]) for (const [xa, xb, za, zb] of segs) {
    const dx = xb - xa, dz = (zb - za) * side, len = Math.hypot(dx, dz);
    const m = makeCard(prof(xa, xb, len), { ...base, seed: seed + k++, paint: paintHull, back: 'mirror', folds: [] });
    m.position.set(xa, 0, za * side); m.rotation.y = -Math.atan2(dz, dx); inner.add(m);
  }
  const foot = [[-L + 0.12, 0], [-1.5, BW], [1.6, BW], [L - 0.12, 0], [1.6, -BW], [-1.5, -BW]].map(([x, z]) => [x, -z * 0.97]);
  const deck = makeCard(foot, { ...base, seed: seed + 20, paint: paintDeck, folds: [] }); deck.rotation.x = -Math.PI / 2; deck.position.y = 0.44; inner.add(deck);
  const awning = (x0, x1, rz, ry, y0, n = 7) => {
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n, p0 = new THREE.Vector3(0, y0 + ry * Math.sin(a0), rz * Math.cos(a0)), p1 = new THREE.Vector3(0, y0 + ry * Math.sin(a1), rz * Math.cos(a1));
      const ey = p1.clone().sub(p0), len = ey.length(); ey.normalize();
      const ex = new THREE.Vector3(1, 0, 0), ez = new THREE.Vector3().crossVectors(ex, ey);
      const m = makeCard(P2.shape.rect(x1 - x0, len + 0.02), { ...base, seed: seed + 30 + i, paint: paintAwning, back: 'kraft', folds: [] });
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, ez)); m.position.set((x0 + x1) / 2, p0.y, p0.z); inner.add(m);
    }
  };
  awning(-1.15, 0.95, 0.78, 0.92, 0.5); awning(1.05, 1.55, 0.7, 0.72, 0.5, 6);
  const parts = { inner };
  if (man) {
    const mg = new THREE.Group(); mg.position.set(-1.95, 0.44, 0.05); inner.add(mg);
    const fig = crossCard(manPts, { ...base, seed: seed + 50, pxPerUnit: 110, paint: paintMan, angle: 90, folds: ['bottom'] }); mg.add(fig);
    const op = new THREE.Group(); op.position.set(-2.72, 0.86, 0.0); inner.add(op);
    const dir = new THREE.Vector2(-1.35, -0.8).normalize(), nrm = new THREE.Vector2(-dir.y, dir.x), A = [1.18, 0.5], blade = 1.55, tip = 1.95;
    const P = (u, w) => [A[0] + dir.x * u + nrm.x * w, A[1] + dir.y * u + nrm.y * w];
    const oar = [P(0, -0.045), P(blade, -0.045), P(blade + 0.1, -0.12), P(tip + 1.0, -0.1), P(tip + 1.05, 0.1), P(blade + 0.1, 0.12), P(blade, 0.045), P(0, 0.045)];
    const om = makeCard(oar, { ...base, seed: seed + 60, paint: paintWood('#8a6440'), back: 'mirror', folds: [] }); op.add(om);
    Object.assign(parts, { man: mg, oar: op });
  }
  g.userData.parts = parts;
  return g;
}

// ---- trees, bushes and props: outlines traced from drawings, printed as collages ------------------------------------
function willowPts(r) {
  // a rounded crown over a curtain of hanging strands: overlapping lobes of different lengths, no gaps (gaps and points read as a palm)
  const lobes = [];
  for (let i = 0; i < 9; i++) { const x = -2.35 + i * 0.59, yb = 2.7 + r() * 1.1 + Math.abs(x) * 0.25 + (i % 2) * 0.35; lobes.push([x, yb]); }
  const pts = P2.fromDrawing((gg) => {
    D.poly(gg, [[-0.32, 0], [0.32, 0], [0.24, 3.2], [-0.2, 3.2]]);
    D.ell(gg, 0, 6.0, 2.6, 1.3);
    for (const [x, yb] of lobes) { D.rect(gg, x - 0.36, yb, 0.72, 6.1 - yb); D.ell(gg, x, yb, 0.36, 0.42); }
  }, { w: 6.4, h: 7.4, name: 'willow' });
  return { pts, lobes };
}
const paintWillow = (col, lobes) => (P) => {
  const { r } = P;
  P.gradient(P2.shade(col, 0.16), P2.shade(col, -0.18), 0); P.felt(0.6);
  P.layer((g) => { g.beginPath(); g.moveTo(-0.32, 0); g.lineTo(0.32, 0); g.lineTo(0.24, 3.4); g.lineTo(-0.2, 3.4); g.closePath(); g.fill(); }, C.bark, { lip: 0.8, depth: 0.8 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#2e2018', 0.45); g.lineWidth = 0.05; for (let k = 0; k < 5; k++) { const y = 0.35 + k * 0.5; g.beginPath(); g.moveTo(-0.2, y); g.lineTo(0.15, y + 0.12); g.stroke(); } });
  // strands: ribbons hanging from the crown, every other one a step darker, ending at different lengths
  P.layer((g) => { for (let k = 0; k < 15; k++) { if (k % 2) continue; const x = -2.6 + k * 0.37, yb = 3.0 + r() * 1.4 + Math.abs(x) * 0.2; g.beginPath(); g.roundRect ? g.roundRect(x - 0.13, yb, 0.26, 6.2 - yb, 0.13) : g.rect(x - 0.13, yb, 0.26, 6.2 - yb); g.fill(); } }, P2.shade(col, -0.12), { lip: 0.6, depth: 0.5 });
  P.layer((g) => { for (let k = 0; k < 15; k++) { if (!(k % 2)) continue; const x = -2.6 + k * 0.37, yb = 3.3 + r() * 1.2 + Math.abs(x) * 0.2; g.beginPath(); g.roundRect ? g.roundRect(x - 0.12, yb, 0.24, 6.3 - yb, 0.12) : g.rect(x - 0.12, yb, 0.24, 6.3 - yb); g.fill(); } }, P2.shade(col, 0.2), { lip: 0.8, depth: 0.5 });
  P.layer((g) => { g.beginPath(); g.ellipse(0, 6.15, 2.45, 1.05, 0, 0, 7); g.fill(); }, P2.shade(col, 0.1), { lip: 0.9, depth: 0.7 });
  P.layer((g) => { for (let k = 0; k < 22; k++) { const a = r() * 6.28, rr = Math.sqrt(r()); g.beginPath(); g.ellipse(Math.cos(a) * rr * 2.2, 6.2 + Math.sin(a) * rr * 0.9, 0.32, 0.11, 1.35 + (r() - 0.5) * 0.5, 0, 7); g.fill(); } }, P2.shade(col, 0.34), { lip: 0.7, depth: 0.45 });
  P.marks('leaf', { color: P2.shade(col, -0.32), alpha: 0.5, size: 0.04, angle: 1.57, density: 0.3 });
  P.layer((g) => { for (let k = 0; k < 18; k++) { const x = (r() - 0.5) * 4.6, y = 3.6 + r() * 3.0; g.beginPath(); g.ellipse(x, y, 0.06, 0.13, 0, 0, 7); g.fill(); } }, C.catkin, { lip: 0.5, depth: 0.3 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 10 });
};
const willow = (x, z, col, s) => { const { pts, lobes } = willowPts(rnd); return H.popup(pts, paintWillow(col, lobes), { x, z, cross: true, sway: 0.8, scale: s }); };
function crownTreePts(r, w, h) {
  const lobes = Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (0.05 + 0.9 * i / 7); return [Math.cos(a) * w * 0.34, h * 0.62 + Math.sin(a) * h * 0.22 * (0.7 + r() * 0.3), w * (0.18 + r() * 0.06), h * (0.15 + r() * 0.05)]; });
  return { pts: P2.fromDrawing((gg) => { D.poly(gg, [[-w * 0.06, 0], [w * 0.06, 0], [w * 0.04, h * 0.55], [-w * 0.04, h * 0.55]]); D.ell(gg, 0, h * 0.6, w * 0.4, h * 0.25); for (const [x, y, rx, ry] of lobes) D.ell(gg, x, y, rx, ry); }, { w: w * 1.3, h: h + 0.6, name: 'tree' }), lobes };
}
const paintCrownTree = (w, h, kind) => (P) => {
  const { r } = P, blossom = kind === 'blossom', base = blossom ? C.blossom : C.camphor;
  P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.16), 0.3); P.felt(0.6);
  P.layer((g) => { g.beginPath(); g.moveTo(-w * 0.06, 0); g.lineTo(w * 0.06, 0); g.lineTo(w * 0.04, h * 0.5); g.lineTo(-w * 0.04, h * 0.5); g.closePath(); g.fill();
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.15 + 0.7 * k / 4); P2.fillLimb(g, 0, h * 0.45, Math.cos(a) * w * 0.12, h * 0.6, Math.cos(a) * w * 0.3, h * 0.6 + Math.sin(a) * h * 0.18, w * 0.035, w * 0.012); } }, C.bark, { lip: 0.8, depth: 0.7 });
  if (blossom) {
    P.layer((g) => { for (let k = 0; k < 22; k++) { const a = r() * 6.28, rr = Math.sqrt(r()); P2.motif.flower(g, Math.cos(a) * rr * w * 0.4, h * 0.62 + Math.sin(a) * rr * h * 0.24, w * 0.045, r() < 0.5 ? '#fbe8e6' : C.blossomB, '#c8455a'); } }, '#fbe8e6', { lip: 0.7, depth: 0.5 });
    P.marks('leaf', { color: '#7c8f4e', alpha: 0.75, size: 0.06, density: 0.12 });
  } else {
    P.layer((g) => { for (let k = 0; k < 24; k++) { const a = r() * 6.28, rr = Math.sqrt(r()); P2.fillLeaf(g, Math.cos(a) * rr * w * 0.4, h * 0.62 + Math.sin(a) * rr * h * 0.24, w * 0.13, r() * 6.28, 0.36); } }, '#a9b86a', { lip: 0.7, depth: 0.5 });
    P.marks('leaf', { color: P2.shade(C.camphor, -0.3), alpha: 0.6, size: 0.05, density: 0.2 });
    P.layer((g) => { for (let k = 0; k < 7; k++) { g.beginPath(); g.arc((r() - 0.5) * w * 0.6, h * (0.5 + r() * 0.3), w * 0.025, 0, 7); g.fill(); } }, '#e2b35a', { lip: 0.5, depth: 0.3 });
  }
  P.innerShade('#1e1a10', { alpha: 0.35, blurPx: 10 });
};

const PROPS = {
  jars: () => [P2.fromDrawing((gg) => { for (const [x, s] of [[-0.55, 0.9], [0.1, 1], [0.62, 0.8]]) { D.ell(gg, x, 0.42 * s, 0.32 * s, 0.42 * s); D.rect(gg, x - 0.13 * s, 0.7 * s, 0.26 * s, 0.22 * s); D.ell(gg, x, 0.93 * s, 0.2 * s, 0.07 * s); } D.rect(gg, -0.85, 0, 1.75, 0.2); }, { w: 2.0, h: 1.1, name: 'jars' }),
    (P) => { P.gradient(P2.shade(C.jar, 0.12), P2.shade(C.jar, -0.12), 0.5); P.felt(0.5);
      P.layer((g) => { for (const [x, s] of [[-0.55, 0.9], [0.1, 1], [0.62, 0.8]]) g.fillRect(x - 0.13 * s, 0.32 * s, 0.26 * s, 0.26 * s); }, C.red, { lip: 0.7, depth: 0.4 });
      P.layer((g) => { for (const [x, s] of [[-0.55, 0.9], [0.1, 1], [0.62, 0.8]]) { g.beginPath(); g.ellipse(x, 0.93 * s, 0.22 * s, 0.09 * s, 0, 0, 7); g.fill(); } }, '#c9b28a', { lip: 0.7, depth: 0.4 });
      P.draw((g) => { g.strokeStyle = P2.rgba('#f3e2c4', 0.5); g.lineWidth = 0.04; for (const [x, s] of [[-0.55, 0.9], [0.1, 1], [0.62, 0.8]]) { g.beginPath(); g.arc(x - 0.08 * s, 0.45 * s, 0.24 * s, 2.3, 3.0); g.stroke(); } });
      P.innerShade('#1e1008', { alpha: 0.3, blurPx: 6 }); }],
  pot: () => [P2.fromDrawing((gg) => { D.poly(gg, [[-0.4, 0], [0.4, 0], [0.5, 0.6], [-0.5, 0.6]]); D.ell(gg, 0, 0.95, 0.62, 0.45); D.ell(gg, -0.3, 1.05, 0.3, 0.35); D.ell(gg, 0.32, 1.1, 0.28, 0.33); }, { w: 1.4, h: 1.5, name: 'pot' }),
    (P) => { P.gradient('#7f9a5a', '#5f7a44', 0.3); P.felt(0.5);
      P.layer((g) => { g.beginPath(); g.moveTo(-0.4, 0); g.lineTo(0.4, 0); g.lineTo(0.5, 0.6); g.lineTo(-0.5, 0.6); g.closePath(); g.fill(); }, '#8d8a80', { lip: 0.8, depth: 0.6 });
      P.layer((g) => g.fillRect(-0.53, 0.5, 1.06, 0.12), '#a7a398', { lip: 0.8, depth: 0.4 });
      P.layer((g) => { for (let k = 0; k < 6; k++) P2.motif.flower(g, (P.r() - 0.5) * 0.9, 0.9 + P.r() * 0.45, 0.09, k % 2 ? '#e7a0aa' : '#f4ead8', '#d9a23a'); }, '#f4ead8', { lip: 0.6, depth: 0.4 });
      P.innerShade('#1e1a10', { alpha: 0.3, blurPx: 6 }); }],
  bench: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.95, 0.48, 1.9, 0.16); D.rect(gg, -0.82, 0, 0.16, 0.55); D.rect(gg, 0.66, 0, 0.16, 0.55); }, { w: 2.1, h: 0.7, name: 'bench' }), paintWood('#7a5236')],
  rack: () => [P2.fromDrawing((gg) => { D.rect(gg, -1.2, 0, 0.12, 2.1); D.rect(gg, 1.08, 0, 0.12, 2.1); D.rect(gg, -1.35, 1.9, 2.7, 0.1); D.rect(gg, -0.95, 0.85, 0.55, 1.1); D.rect(gg, -0.3, 1.0, 0.6, 0.95); D.rect(gg, 0.42, 0.75, 0.5, 1.2); }, { w: 2.8, h: 2.1, name: 'rack' }),
    (P) => { P.gradient('#c4b47a', '#a8985e', 0); P.felt(0.5);
      P.layer((g) => g.fillRect(-0.95, 0.85, 0.55, 1.1), C.indigo, { lip: 0.8, depth: 0.5 });
      P.draw((g) => { g.fillStyle = P2.rgba(C.cloth, 0.85); for (let y = 1.0; y < 1.9; y += 0.2) for (let x = -0.85; x < -0.45; x += 0.18) { g.beginPath(); g.arc(x, y, 0.035, 0, 7); g.fill(); } });
      P.layer((g) => g.fillRect(-0.3, 1.0, 0.6, 0.95), '#f1ebde', { lip: 0.8, depth: 0.5 });
      P.layer((g) => g.fillRect(0.42, 0.75, 0.5, 1.2), '#b8423a', { lip: 0.8, depth: 0.5 });
      P.innerShade('#1e1a10', { alpha: 0.25, blurPx: 6 }); }],
  banner: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.7, 0, 0.12, 3.3); D.rect(gg, -0.7, 3.12, 1.4, 0.1); const pts = [[-0.62, 3.16], [0.6, 3.16]]; for (let i = 0; i <= 6; i++) pts.push([0.6 - i * 1.22 / 6, 1.35 + (i % 2) * 0.16]); D.poly(gg, pts); }, { w: 1.6, h: 3.35, name: 'banner' }),
    (P) => { P.gradient('#5a3a28', '#3e2818', 0); P.felt(0.4);
      P.layer((g) => { g.beginPath(); g.moveTo(-0.5, 3.1); g.lineTo(0.6, 3.1); for (let i = 0; i <= 6; i++) g.lineTo(0.6 - i * 1.1 / 6, 1.35 + (i % 2) * 0.16); g.closePath(); g.fill(); }, '#f0e8d6', { lip: 0.8, depth: 0.7 });
      P.layer((g) => g.fillRect(-0.38, 1.6, 0.86, 1.35), C.indigo, { lip: 0.7, depth: 0.5 });
      P.layer((g) => { g.beginPath(); g.arc(0.05, 2.3, 0.27, 0, 7); g.fill(); }, C.red, { lip: 0.7, depth: 0.5 });
      P.layer((g) => { g.beginPath(); g.arc(0.05, 2.3, 0.13, 0, 7); g.fill(); }, C.gold, { lip: 0.6, depth: 0.3 }); }],
  mpost: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.17, 0, 0.34, 0.62); D.ell(gg, 0, 0.62, 0.17, 0.1); }, { w: 0.5, h: 0.75, name: 'post' }), (P) => { P.gradient('#b4ad9e', '#8c8576', 0.4); P.felt(0.6); P.layer((g) => g.fillRect(-0.2, 0.42, 0.4, 0.08), '#5a4a38', { lip: 0.6 }); P.innerShade('#2a2418', { alpha: 0.3, blurPx: 5 }); }],
  tuft: () => [P2.shape.mound(rnd, { w: 1.5, h: 1.2, lobes: 9, depth: 0.5 }), (P) => { P.gradient('#8f9a58', '#5d6c3a', 0); P.felt(0.5); P.marks('tick', { color: '#c4c47e', alpha: 0.6, size: 0.12, angle: 0.15 }); P.innerShade('#1e1a10', { alpha: 0.3, blurPx: 5 }); }],
  duck: () => [P2.fromDrawing((gg) => { D.ell(gg, 0, 0.26, 0.5, 0.26); D.ell(gg, 0.4, 0.62, 0.15, 0.15); D.rect(gg, 0.33, 0.35, 0.12, 0.3); D.poly(gg, [[0.5, 0.66], [0.78, 0.6], [0.5, 0.56]]); D.poly(gg, [[-0.5, 0.3], [-0.68, 0.48], [-0.36, 0.42]]); }, { w: 1.6, h: 0.85, name: 'duck' }),
    (P) => { P.gradient('#f6f1e4', '#d8cfbe', 0.4); P.felt(0.4); P.layer((g) => { g.beginPath(); g.ellipse(-0.08, 0.3, 0.3, 0.13, 0.15, 0, 7); g.fill(); }, '#e4dccb', { lip: 0.7, depth: 0.4 });
      P.layer((g) => { g.beginPath(); g.moveTo(0.5, 0.66); g.lineTo(0.78, 0.6); g.lineTo(0.5, 0.56); g.closePath(); g.fill(); }, '#e08a2e', { lip: 0.5, depth: 0.3 }); P.draw((g) => { g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(0.44, 0.66, 0.025, 0, 7); g.fill(); }); }],
  figure: () => [P2.fromDrawing((gg) => { D.poly(gg, [[-0.28, 0], [0.28, 0], [0.19, 1.2], [-0.19, 1.2]]); D.ell(gg, 0, 1.36, 0.14, 0.16); D.rect(gg, 0.05, 1.15, 0.045, 0.78); D.poly(gg, [[-0.78, 1.85], [0.88, 1.85], [0.05, 2.32]]); }, { w: 1.9, h: 2.4, name: 'figure' }),
    (P) => { P.parts((g, ink) => {
      g.fillStyle = ink(P.r() < 0.5 ? '#8aa3bf' : '#d9c9a8'); g.beginPath(); g.moveTo(-0.28, 0); g.lineTo(0.28, 0); g.lineTo(0.19, 1.2); g.lineTo(-0.19, 1.2); g.closePath(); g.fill();
      g.fillStyle = ink(C.skin); g.beginPath(); g.ellipse(0, 1.36, 0.14, 0.16, 0, 0, 7); g.fill();
      g.fillStyle = ink('#2a2020'); g.beginPath(); g.ellipse(-0.03, 1.44, 0.15, 0.1, 0, 0, 7); g.fill();
      g.fillStyle = ink('#5a3a28'); g.fillRect(0.05, 1.15, 0.045, 0.78);
      g.fillStyle = ink('#c8453a'); g.beginPath(); g.moveTo(-0.78, 1.85); g.lineTo(0.88, 1.85); g.lineTo(0.05, 2.32); g.closePath(); g.fill();
    }, { depth: 0.4 });
      P.draw((g) => { g.strokeStyle = P2.rgba('#f3d9b0', 0.6); g.lineWidth = 0.03; for (const k of [-0.6, -0.3, 0.38, 0.68]) { g.beginPath(); g.moveTo(0.05, 2.3); g.lineTo(k + 0.05, 1.86); g.stroke(); } }); }],
};
const rockPiece = () => [P2.roughen(P2.shape.mound(rnd, { w: 1.5, h: 2.1, lobes: 5, depth: 0.28 }), rnd),
  (P) => { P.gradient('#9e998d', '#76716a', 0.6); P.felt(0.7); P.layer((g) => { g.beginPath(); g.ellipse(0.25, 0.9, 0.35, 0.7, 0.3, 0, 7); g.fill(); }, '#8a8579', { lip: 0.8, depth: 0.6 }); P.marks('dot', { color: '#6a665c', alpha: 0.5, size: 0.08, density: 0.5 }); P.innerShade('#2a2620', { alpha: 0.4, blurPx: 8 }); }];
const rockHoles = [[[0.05, 1.15], [0.28, 1.2], [0.3, 1.4], [0.08, 1.45]], [[-0.38, 0.6], [-0.18, 0.58], [-0.2, 0.78], [-0.4, 0.78]]];
const place = (kind, x, z, o = {}) => (kind === 'rock' ? H.popup(...rockPiece(), { x, z, holes: rockHoles, ...o }) : H.popup(...PROPS[kind](), { x, z, ...o }));
const bush = (x, z, s = 1) => {
  const w = 2.6 * s, col = rnd() < 0.5 ? '#5f7a4a' : '#6e8450';
  const node = layeredCard([
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.62, lobes: 7, depth: 0.2 }), rnd), paint: (P) => { P.gradient(P2.shade(col, 0.02), P2.shade(col, -0.18), 0.3); P.felt(0.6); P.marks('leaf', { color: P2.shade(col, -0.3), alpha: 0.5, size: 0.06, density: 0.4 }); P.innerShade('#1a1a0e', { alpha: 0.35, blurPx: 8 }); } },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.72, h: w * 0.42, lobes: 6, depth: 0.16 }), rnd), z: 0.35, paint: (P) => { P.gradient(P2.shade(col, 0.2), P2.shade(col, 0.02), 0.3); P.felt(0.5);
      P.layer((g) => { for (let k = 0; k < 9; k++) P2.motif.flower(g, (P.r() - 0.5) * w * 0.6, 0.2 + P.r() * w * 0.32, 0.1 * s, P.r() < 0.6 ? '#e48a9a' : '#f4ead8', '#d9a23a'); }, '#e48a9a', { lip: 0.6, depth: 0.4 }); P.innerShade('#1a1a0e', { alpha: 0.3, blurPx: 8 }); } },
  ], H.cardOpts(x, z));
  return H.popup(null, null, { node, height: w * 0.62, x, z, sway: 0.4 });
};
const crownTree = (x, z, kind, s = 1, res = 1) => { const w = 4.6, h = 6.2, { pts } = crownTreePts(rnd, w, h); return H.popup(pts, paintCrownTree(w, h, kind), { x, z, cross: true, sway: 0.5, scale: s, res }); };

// ---- build the town -------------------------------------------------------------------------------------------------
rnd = P2.rng(77);
for (const h of HOUSES) buildHouse(h);
{
  const br = bridge({ span: 13, width: 3.0, rampAngle: 45, crownAngle: 15, arch: 0.42, railH: 0.85, lean: 14, posts: true, double: true, style: 'stone',
    colors: { stone: C.stone, wood: C.stoneD }, paper: H.paper, seed: 91, paints: { deck: paintTreads, side: (deckH, arch) => paintBridgeSide(deckH, arch) }, print: H.cardOpts(XB, ZB) });
  H.popup(null, null, { node: br, height: 4, x: XB, z: ZB, yaw: Math.PI / 2, self: true });
}
const postPaint = (P) => { P.gradient('#4e3424', '#36231a', 0.3); P.felt(0.4); P.layer((g) => g.fillRect(-0.2, 0, 0.4, 0.3), '#a39c8c', { lip: 0.7 }); P.layer((g) => g.fillRect(-0.13, 2.2, 0.26, 0.08), C.gold, { lip: 0.6, depth: 0.3 }); };
for (const [px, dir] of [[XB - 7.7, -1], [XB + 7.7, 1]]) {
  const g = new THREE.Group(), pz = farEdge(px) - 0.95;
  const pts = P2.fromDrawing((gg) => { D.rect(gg, -0.11, 0, 0.22, 2.9); D.rect(gg, dir < 0 ? -0.8 : -0.11, 2.62, 0.91, 0.13); D.rect(gg, -0.2, 0, 0.4, 0.3); }, { w: 1.9, h: 3.0, name: 'lamppost' });
  g.add(makeCard(pts, { paper: H.paper, seed: 700 + px, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 60, back: 'mirror', paint: postPaint }));
  const L = makeLantern(1.3), pivot = new THREE.Group(); pivot.position.set(dir * 0.66, 2.62, 0); pivot.add(L.node); g.add(pivot);
  H.popup(null, null, { node: g, height: 3, x: px, z: pz, yaw: 0 });
  LANTERNS.push({ ...L, pivot, x: px + dir * 0.66, z: pz, y: 2.0, t0: igniteAt(px) - 0.3, flipAt: -10, ph: rnd() * 6.28, row: 0, post: true });
}
// lantern pools: a dozen practical lights along the front row and at the bridge
{ let last = -1e9, NL = 0; const cand = LANTERNS.filter((L) => L.row === 0 && Math.abs(L.x) < 46).sort((a, b) => a.x - b.x);
  for (const L of cand) if (L.post || L.x - last > 6.5) { H.lamp(L.x, L.y, L.z + 0.5, L.post ? 0.7 : 0.55, 7.5); L.lampIdx = NL++; if (!L.post) last = L.x; } }
const LAMPED = LANTERNS.filter((L) => L.lampIdx != null);

// the near bank: willows over the water, small groups on the quay, mooring posts and tufts at the edge
const willowXs = [-44, -35, -26.5, -17.5, -9, 0.5, 11, 19.5, 28.5, 37, 46];
willowXs.forEach((wx, i) => { const x = wx + (rnd() - 0.5) * 1.6; willow(x, nearEdge(x) + 1.9 + rnd() * 0.5, i % 2 ? C.willow : C.willowB, 0.8 + rnd() * 0.12); });
for (const x of [-21.5, 25.5]) willow(x, farEdge(x) - 0.9, C.willow, 0.8);
const NEAR = ['jars', 'pot', 'bench', 'rock', 'tuft', 'rack', 'pot', 'jars'], FAR = ['jars', 'pot', 'bench', 'tuft', 'rack', 'pot', 'jars', 'rock'];
const used = { rack: 0, figure: 0 };
const pick = (list, n) => { const out = []; let guard = 0; while (out.length < n && guard++ < 40) { const k = list[Math.floor(rnd() * list.length)]; if (out.includes(k) || (k === 'rack' && used.rack >= 4)) continue; out.push(k); if (k === 'rack') used.rack++; } return out; };
for (let x = -52; x < 52; x += 4.4 + rnd() * 1.2) {
  if (willowXs.some((w) => Math.abs(x - w) < 2.0) || [-26, 21].some((l) => Math.abs(x - l) < 1.8)) continue;
  pick(NEAR, 1 + Math.floor(rnd() * 2.2)).forEach((k, i) => place(k, x + i * 1.6 + (rnd() - 0.5) * 0.6, nearEdge(x) + 1.6 + rnd() * 1.6, { scale: 0.9 + rnd() * 0.25 }));
}
for (const x of [-40, -30.5, -13, 3, 15.5, 33]) place('mpost', x, nearEdge(x) + 0.75);
for (let k = 0; k < 18; k++) { const x = -50 + rnd() * 100; if ([-26, 21].some((l) => Math.abs(x - l) < 1.8)) continue; place('tuft', x, nearEdge(x) + 0.7, { scale: 0.6 + rnd() * 0.4, sway: 0.5 }); }
// the far quay: life in front of the houses
for (let x = -58; x < 56; x += 5.0 + rnd() * 1.4) {
  if (Math.abs(x - XB) < 9.2 || [-40, -8, 30].some((l) => Math.abs(x - l) < 1.8) || [-21.5, 25.5].some((l) => Math.abs(x - l) < 1.6)) continue;
  pick(FAR, 1 + Math.floor(rnd() * 1.8)).forEach((k, i) => place(k, x + i * 1.5, farEdge(x) - 1.15 - rnd() * 1.4, { scale: 0.9 + rnd() * 0.2 }));
}
{ let nb = 0; for (const h of HOUSES) if (h.row === 0 && h.variant < 0.55 && nb < 5 && Math.abs(h.x - XB) > 9.5 && rnd() < 0.6) { const [bx, bz] = toWorld(h, h.w / 2 - 0.35, 0.85); place('banner', bx, bz, { scale: 0.95 }); nb++; } }
for (const x of [-15.5, 21.8, -33]) place('figure', x, farEdge(x) - 1.6, { scale: 0.95 });
place('figure', -4.5, nearEdge(-4.5) + 2.4, { scale: 1.0 });
for (const x of [-38, -24, -12, 14, 30, 42]) place('mpost', x, farEdge(x) - 0.75);
// the garden on the near side: blossom and camphor trees, bushes, rocks; big blurred pieces at the bottom edge
const laneX = (z) => -17 + 2 * Math.sin(z * 0.3);
for (let gx = -58; gx <= 58; gx += 5.0) for (let gz = 6.0; gz <= 22; gz += 4.2) {
  const x = gx + (rnd() - 0.5) * 3, z = nearEdge(x) + gz + (rnd() - 0.5) * 2; if (Math.abs(x - laneX(z)) < 2.4) continue;
  const v = rnd();
  if (v < 0.3) crownTree(x, z, 'blossom', 0.9 + rnd() * 0.25); else if (v < 0.5) crownTree(x, z, 'camphor', 0.95 + rnd() * 0.25);
  else { bush(x, z, 0.9 + rnd() * 0.4); if (rnd() < 0.5) bush(x + 1.8, z + 0.8, 0.7 + rnd() * 0.3); if (rnd() < 0.4) place('rock', x - 1.6, z + 0.6); }
}
// trees in the gaps between the back rows, and a tree line beyond the town
for (let row = 1; row < 4; row++) { const hs = HOUSES.filter((h) => h.row === row).sort((a, b) => a.x - b.x);
  for (let i = 0; i + 1 < hs.length; i++) { const a = hs[i], b = hs[i + 1], gap = (b.x - b.w / 2) - (a.x + a.w / 2); if (gap > 0.9 && rnd() < 0.8) crownTree((a.x + a.w / 2 + b.x - b.w / 2) / 2, Math.min(a.z, b.z) - 1.6, rnd() < 0.45 ? 'blossom' : 'camphor', 0.85 + rnd() * 0.3, 0.8); } }
for (let x = -66; x < 64; x += 3.6 + rnd() * 1.5) crownTree(x, farEdge(x) - 31 - rnd() * 4, 'camphor', 1.25 + rnd() * 0.3, 0.6);
// the water: the main boat, moored boats, ducks
const boatNode = makeBoat(301, { man: true, s: 1.15 });
const BOAT = H.popup(null, null, { node: boatNode, height: 2.8, x: -25, z: RZ(-25) + 0.6, yaw: 0 });
for (const [x, z, yaw, s] of [[-12, nearEdge(-12) - 1.35, yawAt(-12), 0.78], [XB + 2.05, farEdge(XB) - 13, Math.PI / 2 - 0.04, 0.68], [-35, farEdge(-35) + 1.3, yawAt(-35) + 0.05, 0.75]])
  H.popup(null, null, { node: makeBoat(400 + Math.round(x), { man: false, s }), height: 1.4, x, z, yaw });
const DUCKS = [[-19, -2.2], [-4, 2.9], [24, -1.2]].map(([x, dz], i) => place('duck', x, RZ(x) + dz, { scale: 0.8 + i * 0.08 }));

// ---- a living world: peach petals, swallows, kitchen smoke, fireflies over the water, ducks -------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.92, 0.3] });
life.fallers({ count: 46, cut: 'petal', colors: ['#f2c4c8', '#f7e4dc', '#e6a2ac'], size: [0.16, 0.24], land: 9 });
life.flock({ size: 5, every: 8, cross: 11, height: 7.5, colors: ['#2c2a33', '#3b3844'] });
life.puffs({ at: CHIMNEYS, perEmitter: 3, life: 5, rise: 0.42, size: [0.25, 0.5], colors: ['#ece6dc', '#ddd6cc'], night: 0.7 });
life.motes({ count: 46, colors: ['#ffe7a0', '#fff2c4'], glow: 1.6, height: [0.3, 1.8], near: 12, day: 0, night: 1 });
for (const d of DUCKS) life.critter(d.group, { behaviour: 'float', roam: 0.7 });
const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
life.reset(H.target);
H.onRestart(() => life.reset(H.target));

// ---- motion on the clock: the boat sculls along the river, the lanterns flip down from the eaves and sway ------------
const PATH = (() => {
  const p = []; for (let x = -30; x <= XB - 7; x += 1) p.push(new THREE.Vector3(x, 0, RZ(x) + 0.6));
  p.push(new THREE.Vector3(XB - 5, 0, RZ(XB - 5) + 0.45), new THREE.Vector3(XB - 3, 0, RZ(XB - 3) + 0.0), new THREE.Vector3(XB - 1.5, 0, RZ(XB - 1.5) - 1.2),
    new THREE.Vector3(XB - 0.9, 0, farEdge(XB) + 0.2), new THREE.Vector3(XB - 0.7, 0, farEdge(XB) - 2.0));
  for (let z = farEdge(XB) - 4; z >= farEdge(XB) - 28; z -= 2) p.push(new THREE.Vector3(XB - 0.7, 0, z));
  return new THREE.CatmullRomCurve3(p, false, 'centripetal');
})();
const PATH_L = PATH.getLength();
let U_ARCH = 0.7; for (let i = 0; i <= 3000; i++) { const q = PATH.getPointAt(i / 3000); if (q.x > XB - 2.5 && q.z < ZB) { U_ARCH = i / 3000; break; } }
const T_ARCH = 24.5, V_BOAT = U_ARCH * PATH_L / ((T_ARCH - 1.6) - (1 - Math.exp(-(T_ARCH - 1.6))));
const _bp = new THREE.Vector3(), _bt = new THREE.Vector3();
const boatAt = (t) => { const tau = Math.max(0, t - 1.6), u = Math.min(1, V_BOAT * (tau - (1 - Math.exp(-tau))) / PATH_L); PATH.getPointAt(u, _bp); PATH.getTangentAt(u, _bt); return { x: _bp.x, z: _bp.z, yaw: Math.atan2(-_bt.z, _bt.x) }; };
const flipS = (t, t0) => { const u = t - t0; return u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(9 * u); };
const ign = (t, t0) => { const u = (t - t0) / 0.8; if (u <= 0) return 0; if (u >= 1) return 1; const b = u * u * (3 - 2 * u); return u < 0.5 ? b * (Math.sin(u * 47) > -0.25 ? 1 : 0.3) : b; };
H.onStep((t, dt) => {
  life.setNight(smooth(11, 25, t) * 0.85);
  life.update(dt, H.target);
  const b = boatAt(t), g = BOAT.group;
  g.position.set(b.x, 0.02 + 0.025 * Math.sin(t * 2.1), b.z); g.rotation.y = b.yaw + 0.025 * Math.sin(t * 0.55);
  const duck = b.x > XB - 2.5 ? 1 - smooth(1.6, 3.8, Math.abs(b.z - ZB)) : 0;   // the boatman bows under the arch
  boatNode.rotation.z = 0.018 * Math.sin(t * 1.7 + 1); boatNode.rotation.x = 0.012 * Math.sin(t * 1.3);
  const { man, oar } = boatNode.userData.parts, row = Math.sin(t * Math.PI * 2 * 0.52);
  oar.rotation.y = 0.34 * row; man.rotation.y = -0.16 * row; man.rotation.z = 0.035 * Math.sin(t * Math.PI * 2 * 0.52 + 0.6) - 0.4 * duck;
  for (const L of LANTERNS) { const s = L.flipAt < 0 ? 1 : flipS(t, L.flipAt); L.pivot.rotation.x = -Math.PI * (1 - s) + 0.05 * Math.sin(t * 1.25 + L.ph) * Math.min(1, s); L.pivot.rotation.z = 0.04 * Math.sin(t * 0.9 + L.ph * 1.3); }
});
H.cue(2.85, () => H.recordFlap({ size: 0.22, up: true, key: 'lanterns-a', pan: -0.3 }));
H.cue(3.45, () => H.recordFlap({ size: 0.18, up: true, key: 'lanterns-b', pan: 0.3 }));
H.cue(0.6, () => H.setOpen(true));

// ---- the camera: three shots (a crane in, a truck beside the boat, an orbit onto the bridge), light falling ---------
const ease = (u) => u * u * (3 - 2 * u);
const CUTS = [7, 15, 22];
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const cam = (t) => {
  let tgt, azim, pitch, dist;
  const b = boatAt(t);
  if (t < 7) { const u = ease(t / 7), x = -7 + 4 * u; tgt = [x, 1.6, RZ(x) - 4.2]; azim = -0.16 + 0.12 * u; pitch = 50 - 4 * u; dist = 80 - 14 * u; }
  else if (t < 15) { const u = ease((t - 7) / 8), bx = b.x + 3.2; tgt = [bx, 1.8, RZ(bx) - 2.2]; azim = -0.3 + 0.16 * u; pitch = 45 - 2 * u; dist = 44 - 5 * u; }
  else if (t < 22) { const u = ease((t - 15) / 7); tgt = mix3([b.x + 2.5, 1.8, RZ(b.x + 2.5) - 1.8], [XB - 1, 1.9, farEdge(XB) + 0.6], u); azim = 0.42 - 0.26 * u; pitch = 42 - 2 * u; dist = 46 - 6 * u; }
  else { const u = ease((t - 22) / 8); tgt = [XB - 0.6, 1.9, farEdge(XB) + 0.5 - 7 * u]; azim = 0.12 - 0.16 * u; pitch = 40 + 8 * u; dist = 40 + 8 * u; }
  return { tgt, yaw: azim, dist, pitchDeg: pitch, pos: polarCameraPos({ target: tgt, azim, pitchDeg: pitch, dist, time: t, drift: 0.06 }) };
};
{ const check = checkContinuity(cam, { duration: 30, fps: 30, cuts: CUTS }); if (!check.ok) console.warn('camera path jumps', JSON.stringify(check.issues).slice(0, 400)); }
H.setCameraController((t, dt, ctx) => {
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
  const b = boatAt(t);
  if (t >= 7 && t < 15) { ctx.post.o.focusBand = 0.3; ctx.setFocus(b.x, 1.0, b.z); }
  else if (t >= 22) { ctx.post.o.focusBand = 0.44; ctx.setFocus(XB - 0.6, 1.6, (b.z + ZB) / 2); }
  else if (t >= 15) { ctx.post.o.focusBand = 0.34; ctx.setFocus(b.x, 1.4, b.z); }
  else ctx.post.o.focusBand = 0.3;
  if (t < 15) H.mixMood('golden_jn', 'dusk_jn', smooth(3.5, 15, t)); else H.mixMood('dusk_jn', 'eve_jn', 0.85 * smooth(15, 28, t));
  for (const L of LANTERNS) { const v = ign(t, L.t0) * (1.9 + 0.12 * Math.sin(t * 7.1 + L.ph) + 0.07 * Math.sin(t * 13.3 + L.ph * 2)); for (const f of L.glows) f(v); }
  for (const L of LAMPED) { const P = H.lampLights[L.lampIdx]; if (P) P.intensity *= ign(t, L.t0); }
});

// ---- the score: a felt piano in the pentatonic, a harp run as the town rises, a bell as the lanterns light ----------
const SCORE = { bpm: 66, gain: 0.55, wet: 0.36, reverbDuration: 3.2, seed: 5, fadeIn: 0.3,
  bars: [
    { beats: 4, chord: [36, 43, 52, 55], melody: [[0, 64, 0.8], [1.5, 67, 0.7], [3, 69, 0.75]] },
    { beats: 4, chord: [33, 40, 48, 52], melody: [[0, 67, 0.8], [2, 64, 0.7]] },
    { beats: 4, chord: [29, 41, 45, 52], melody: [[0, 62, 0.75], [1, 64, 0.7], [2.5, 67, 0.8]] },
    { beats: 4, chord: [31, 43, 50, 55], melody: [[0, 69, 0.85], [2, 67, 0.7], [3, 64, 0.6]] },
    { beats: 4, chord: [33, 40, 48, 52], melody: [[0, 64, 0.8], [1.5, 62, 0.7], [3, 60, 0.7]] },
    { beats: 4, chord: [36, 43, 52, 55], melody: [[0, 60, 0.75], [2, 67, 0.6]] },
    { beats: 4, chord: [29, 41, 45, 52], melody: [[0, 69, 0.8], [1.5, 67, 0.7], [3, 64, 0.7]] },
    { beats: 4, chord: [31, 43, 50, 55], melody: [[0, 67, 0.75], [1.5, 64, 0.65], [3, 62, 0.65]] },
    { beats: 4, chord: [36, 43, 52, 55], melody: [[0, 60, 0.7], [2, 64, 0.5]] },
  ],
  flourishes: [{ t: 0.8, notes: [60, 62, 64, 67, 69, 72], step: 0.09, vel: 0.12 }],
  bells: [{ t: 8.2, midi: 76, vel: 0.08 }, { t: 10.8, midi: 81, vel: 0.06 }, { t: 24.4, midi: 72, vel: 0.07 }], fadeOut: 2.5 };
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));

window.__houses = HOUSES;
H.start();
console.log('town: houses ' + HOUSES.length + ', lanterns ' + LANTERNS.length + ', lamps ' + LAMPED.length + ', chimneys ' + CHIMNEYS.length + ', hinges ' + H.hinges.length);