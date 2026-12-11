// ===== 3D 家具 =====
import { THREE, mat, rb, cyl, sph, canvasTex, rand, X, WALL_Z } from './common.js';

const WOOD = '#9a6a43', DWOOD = '#6b4428', LAV = '#b9a0d0', ROPE = '#d9c08f';
const glass = new THREE.MeshPhysicalMaterial({ color: '#cfefff', transparent: true, opacity: .22, roughness: .05, metalness: 0, clearcoat: 1, depthWrite: false });
const water = new THREE.MeshStandardMaterial({ color: '#4aa8d8', transparent: true, opacity: .55, roughness: .1, emissive: '#1d6c9a', emissiveIntensity: .25, depthWrite: false });
export const PERCH_Z = { sofa: [1.95, .5], tree: [1.5, 1.5, 1.5], shelf: [.8], vase: [.9], tank: [.9], tv: [.8], window: [.75], fridge: [1.2], tub: [1.5], bedbig: [1.8], heater: [.4], castle: [1.3], bedc: [1.6] };

const B = {
  bowl(g, u) { cyl(g, .95, .72, .45, mat('#c0392b', { roughness: .35 }), 1.1, 0, 1.9); cyl(g, .82, .82, .02, '#7d1f16', 1.1, .44, 1.9);
    const food = new THREE.Group(); g.add(food); cyl(food, .78, .78, .1, '#b97a3f', 1.1, .38, 1.9); const r = rand(3);
    for (let i = 0; i < 14; i++) sph(food, .09, i % 3 ? '#a86a34' : '#7a4a22', 1.1 + (r() - .5) * 1.2, .5, 1.9 + (r() - .5) * 1.1);
    u.push((t, st) => food.visible = !!st.food); },
  water(g) { rb(g, 1.8, .35, 1.2, '#d7dde2', .9, 0, 1.1); const b = cyl(g, .45, .45, 1.6, water, .9, .35, 1.1); b.castShadow = false; cyl(g, .5, .5, .15, '#90a4ae', .9, 1.95, 1.1); cyl(g, .55, .5, .14, '#4a9be8', .9, .35, 1.9); },
  litter(g, u) { rb(g, 3, .9, 2.2, '#5d7f95', 1.5, 0, 1.6, .16); rb(g, 3.1, .14, 2.3, '#7ea3ba', 1.5, .86, 1.6, .06); rb(g, 2.7, .1, 1.9, '#eadcb6', 1.5, .84, 1.6, .04);
    const poo = []; for (let i = 0; i < 5; i++) { const s = sph(g, .13, '#6b4a2b', .6 + i * .45, 1.0, 1.2 + (i % 2) * .7); s.scale.y = .7; poo.push(s); }
    u.push((t, st) => poo.forEach((p, i) => p.visible = (st.dirty || 0) > i * 20)); },
  bedc(g) { const tor = new THREE.Mesh(new THREE.TorusGeometry(1.25, .4, 14, 32), mat('#8e5bb0', { roughness: .95 })); tor.rotation.x = Math.PI / 2; tor.position.set(1.7, .42, 1.6); tor.castShadow = tor.receiveShadow = true; g.add(tor);
    cyl(g, 1.25, 1.25, .32, '#ead6f4', 1.7, .08, 1.6, 28); },
  sofa(g, u) { const F = '#2f7d83', F2 = '#256469';
    for (const x of [.5, 7.5]) for (const z of [.6, 2.7]) cyl(g, .12, .09, .3, '#3a2a1e', x, 0, z);
    rb(g, 8, 1.0, 3.2, F2, 4, .25, 1.6, .25); rb(g, 3.7, .9, 2.35, F, 2.1, 1.28, 1.95, .3); rb(g, 3.7, .9, 2.35, F, 5.9, 1.28, 1.95, .3);
    rb(g, 7.2, 2.2, .95, F, 4, 1.2, .55, .35); rb(g, .85, 1.95, 3.2, F2, .43, .25, 1.6, .3); rb(g, .85, 1.95, 3.2, F2, 7.57, .25, 1.6, .3);
    const p1 = rb(g, 1.4, 1.2, .45, '#e9c46a', 1.4, 2.0, 1.15, .2); p1.rotation.z = .25; const p2 = rb(g, 1.3, 1.1, .45, '#e76f51', 6.6, 2.0, 1.15, .2); p2.rotation.z = -.2;
    const marks = new THREE.Group(); g.add(marks); for (let i = 0; i < 4; i++) { const m = rb(marks, .04, .9, .04, '#123b3e', .2 + i * .14, .9 + i * .05, 3.22, .01); m.rotation.z = .2; }
    u.push((t, st) => marks.visible = !!st.scratched); },
  tree(g, u) { rb(g, 4, .35, 3, '#8c6b4a', 2, 0, 1.5, .1); const post = cyl(g, .3, .3, 9.1, ROPE, 2.0, .3, 1.5, 16); cyl(g, .26, .26, 5.9, ROPE, 3.3, .3, 1.5, 14);
    for (let y = .6; y < 9.2; y += .35) { const r = new THREE.Mesh(new THREE.TorusGeometry(.31, .035, 6, 18), mat('#bba06f')); r.rotation.x = Math.PI / 2; r.position.set(2.0, y, 1.5); g.add(r); }
    for (const [cx, w, h] of [[1.9, 3, 3.0], [2.5, 2.6, 6.2], [1.4, 2.4, 9.4]]) { rb(g, w + .1, .36, 2.7, '#8f78a8', cx, h - .38, 1.5, .1); rb(g, w, .08, 2.6, LAV, cx, h - .06, 1.5, .03); }
    rb(g, 1.6, 1.3, 1.6, '#a68fc0', 1.0, .35, 1.5, .25); rb(g, .8, .8, .05, '#3a2a3e', 1.0, .55, 2.31, .02, { cast: false });
    const pom = new THREE.Group(); pom.position.set(3.7, 5.8, 2.4); g.add(pom); cyl(pom, .01, .01, 1.2, '#eee', 0, -1.2, 0, 4); sph(pom, .2, '#e74c8c', 0, -1.3, 0);
    u.push(t => { pom.rotation.z = Math.sin(t * 2) * .25; pom.rotation.x = Math.cos(t * 1.4) * .15; }); },
  post(g) { rb(g, 1.6, .25, 1.6, '#8c6b4a', .8, 0, 1.4, .08); cyl(g, .3, .3, 3.8, ROPE, .8, .25, 1.4, 16); rb(g, 1.3, .25, 1.3, LAV, .8, 4.05, 1.4, .1); },
  shelf(g) { const r = rand(11);
    rb(g, .25, 11, 1.6, DWOOD, .125, 0, .8, .04); rb(g, .25, 11, 1.6, DWOOD, 4.275, 0, .8, .04); rb(g, 4.4, 11, .12, '#4a2e18', 2.2, 0, .06, .02); rb(g, 4.6, .3, 1.7, DWOOD, 2.2, 10.7, .85, .06);
    for (const sy of [0, 2.6, 5.2, 7.8]) { rb(g, 4, .2, 1.5, DWOOD, 2.2, sy, .8, .03); let x = .45;
      while (x < 3.9) { const bw = .22 + r() * .2, bh = 1.3 + r() * .9; const b = rb(g, bw, bh, 1.05 + r() * .2, ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#ecf0f1'][Math.floor(r() * 7)], x + bw / 2, sy + .2, .75, .03); if (r() < .12) b.rotation.z = .25; x += bw + .03; if (r() < .1) x += .5; } }
    sph(g, .35, '#4fa044', 3.6, 11.3, .8); cyl(g, .25, .2, .4, '#c06a3a', 3.6, 11, .8); },
  vase(g, u) { rb(g, 3, 2.6, 1.8, '#7a5a3c', 1.5, 0, .9, .1); rb(g, 3.15, .2, 1.9, '#9b7550', 1.5, 2.6, .95, .06);
    rb(g, 2.7, .04, .04, '#5c4330', 1.5, 1.3, 1.81, .01); for (const y of [.75, 1.85]) sph(g, .07, '#e8c15a', 1.5, y, 1.84, { metalness: .8, roughness: .3 });
    const vase = new THREE.Group(); g.add(vase); vase.position.set(2.3, 2.8, .9);
    const prof = [[.0, 0], [.32, .05], [.45, .45], [.42, .9], [.2, 1.25], [.18, 1.45], [.26, 1.55]].map(([x, y]) => new THREE.Vector2(x, y));
    const vm = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), mat('#3e7cb1', { roughness: .2, metalness: .1 })); vm.castShadow = true; vase.add(vm);
    for (let i = 0; i < 4; i++) { const a = i * 1.6; const s = cyl(vase, .015, .015, 1.0, '#3f7d2a', Math.cos(a) * .1, 1.4, Math.sin(a) * .1, 5); s.rotation.z = Math.cos(a) * .2; sph(vase, .14, ['#e74c8c', '#f5d142', '#fff', '#ff8a65'][i], Math.cos(a) * .25, 2.45 + (i % 2) * .15, Math.sin(a) * .2); }
    const shards = new THREE.Group(); g.add(shards); const r = rand(5);
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.12 + r() * .12), mat(i % 3 ? '#3e7cb1' : '#e9e2d0', { roughness: .2 })); s.position.set(3.4 + r() * 1.6, .06, 2.4 + r() * 1.2); s.rotation.set(r() * 3, r() * 3, r() * 3); s.castShadow = true; shards.add(s); }
    sph(shards, .14, '#e74c8c', 4.2, .1, 3.0); sph(shards, .12, '#f5d142', 3.8, .1, 3.3);
    u.push((t, st) => { vase.visible = !st.broken; shards.visible = !!st.broken; }); },
  plant(g, u) { cyl(g, .72, .52, 1.3, '#c06a3a', 1, 0, 1.3); cyl(g, .78, .78, .14, '#a85a2e', 1, 1.25, 1.3); cyl(g, .66, .66, .05, '#4a3020', 1, 1.3, 1.3);
    const leaves = new THREE.Group(); leaves.position.set(1, 1.35, 1.3); g.add(leaves); const r = rand(9);
    for (let i = 0; i < 9; i++) { const l = sph(leaves, .42, i % 2 ? '#3f8a3a' : '#57a84a', 0, 0, 0, { seg: 10, seg2: 8 }); l.scale.set(.35, 1.4, .9); const a = i / 9 * Math.PI * 2; l.position.set(Math.cos(a) * .35, .9 + r() * .9, Math.sin(a) * .35); l.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); }
    u.push(t => leaves.rotation.y = Math.sin(t * .5) * .05); },
  tank(g, u) { rb(g, 4.6, 3, 1.8, '#5a4636', 2.3, 0, .9, .1); const w_ = rb(g, 4.2, 2.6, 1.4, water, 2.3, 3.05, .9, .05); w_.castShadow = false;
    const gl = rb(g, 4.4, 3, 1.6, glass, 2.3, 3.0, .9, .06); gl.castShadow = false; rb(g, 4.2, .3, 1.4, '#c2a878', 2.3, 3.05, .9, .05); rb(g, 4.6, .2, 1.8, '#2c3e50', 2.3, 6.0, .9, .05);
    for (let i = 0; i < 3; i++) { const s = cyl(g, .03, .03, 1.4 + i * .3, '#3f8a3a', .8 + i * 1.3, 3.3, .7, 5); s.rotation.z = (i - 1) * .1; }
    const fish = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); const c = ['#f39c12', '#e74c3c', '#f1c40f', '#ff7043'][i]; const b = sph(f, .16, mat(c, { emissive: c, emissiveIntensity: .2 }), 0, 0, 0); b.scale.set(1.5, 1, .6); const tl = new THREE.Mesh(new THREE.ConeGeometry(.12, .2, 4), mat(c)); tl.rotation.z = Math.PI / 2; tl.position.x = -.3; f.add(tl); g.add(f); fish.push(f); }
    const bub = []; for (let i = 0; i < 6; i++) { const b = sph(g, .04, mat('#e0f6ff', { transparent: true, opacity: .7 }), 3.8, 3.4, .9, { cast: false }); bub.push(b); }
    u.push(t => { fish.forEach((f, i) => { const s = t * (.35 + i * .08) + i * 2; const x = 2.3 + Math.sin(s) * 1.6; f.position.set(x, 3.8 + i * .45 + Math.sin(t * 1.3 + i) * .1, .9 + Math.cos(s * .7) * .35); f.rotation.y = Math.cos(s) > 0 ? 0 : Math.PI; });
      bub.forEach((b, i) => { const p = (t * .35 + i / 6) % 1; b.position.set(3.8 + Math.sin(t * 3 + i) * .05, 3.4 + p * 2.4, .9); }); }); },
  tv(g, u) { rb(g, 5.6, 2.4, 1.6, '#6b4a33', 2.8, 0, .8, .1); rb(g, 2.5, 1.5, .04, '#4a3222', 1.45, .45, 1.61, .02); rb(g, 2.5, 1.5, .04, '#4a3222', 4.15, .45, 1.61, .02);
    rb(g, 4.6, 2.7, .2, '#18181c', 2.8, 4.1, .14, .06); const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.4), new THREE.MeshBasicMaterial({ color: '#3b5b8a' })); scr.position.set(2.8, 5.45, .25); g.add(scr);
    rb(g, 1.2, .3, .7, '#222', 4.3, 2.4, .8, .05);
    u.push(t => { const k = Math.floor(t / 6) % 4; scr.material.color.set(['#3b6ea5', '#3f8a5a', '#a5527a', '#c58a3a'][k]).multiplyScalar(.75 + Math.sin(t * 9) * .05); }); },
  lamp(g, u, L) { cyl(g, .55, .62, .12, '#2e2e33', .7, 0, 1.3); cyl(g, .05, .05, 6, '#3a3a3a', .7, .1, 1.3, 8);
    const sm = new THREE.MeshStandardMaterial({ color: '#f6dca0', roughness: .9, emissive: '#ffcf7a', emissiveIntensity: 0, side: THREE.DoubleSide });
    cyl(g, .42, .78, 1.1, sm, .7, 5.9, 1.3, 24).castShadow = false; const bulb = sph(g, .18, new THREE.MeshBasicMaterial({ color: '#fff2c8' }), .7, 6.2, 1.3, { cast: false });
    const pl = new THREE.PointLight('#ffbd6e', 0, 26, 1.4); pl.position.set(.7, 6.0, 1.3); g.add(pl); L.push({ light: pl, max: 40, mat: sm, bulb }); },
  yarn(g, u) { const y = new THREE.Group(); y.position.set(.5, .45, 2.6); g.add(y); sph(y, .45, '#e74c8c', 0, 0, 0);
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.45, .03, 6, 24), mat('#c2185b')); t.rotation.set(i * .8, i * .5, 0); y.add(t); }
    cyl(g, .025, .025, 1.6, '#e74c8c', 1.3, .03, 2.9, 5).rotation.z = Math.PI / 2; u.push(t => y.rotation.z = -Math.sin(t * .4) * .6); },
  wand(g, u) { const s = cyl(g, .04, .04, 2.4, '#a0815c', .6, 0, 2.6, 6); s.rotation.z = -.35; const f = new THREE.Group(); f.position.set(1.4, 1.9, 2.6); g.add(f);
    cyl(f, .005, .005, .9, '#ddd', 0, -.9, 0, 3); const ft = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 6), mat('#4fc3f7')); ft.position.y = -1.05; ft.rotation.x = Math.PI; f.add(ft);
    u.push(t => { f.rotation.z = Math.sin(t * 3) * .3; f.rotation.x = Math.cos(t * 2.2) * .2; }); },
  rug(g) { const tex = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#9c3d3d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9c46a'; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); c.strokeStyle = '#c45c5c'; c.lineWidth = 3; c.strokeRect(28, 28, w - 56, h - 56);
      c.fillStyle = '#e9c46a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(48 + i * 40, h / 2); c.lineTo(64 + i * 40, h / 2 - 18); c.lineTo(80 + i * 40, h / 2); c.lineTo(64 + i * 40, h / 2 + 18); c.fill(); } });
    const m = new THREE.Mesh(new THREE.BoxGeometry(7, .05, 4.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(3.5, .025, 3.4); m.receiveShadow = true; g.add(m); },
  window(g, u, L, sky) { rb(g, 4.4, 6.4, .25, '#e9e2d0', 2, 7.1, .13, .06); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.6), new THREE.MeshBasicMaterial({ map: sky })); p.position.set(2, 10.3, .27); g.add(p);
    rb(g, .14, 5.6, .1, '#e9e2d0', 2, 7.5, .3, .03); rb(g, 4.8, .3, 1.4, '#d9c08f', 2, 7.1, .7, .06); rb(g, 4, .16, 1.1, LAV, 2, 7.4, .75, .06); },
  fridge(g) { rb(g, 3, 9.6, 2.4, '#e8eef2', 1.5, 0, 1.2, .3); rb(g, 2.96, .05, .05, '#b9c3ca', 1.5, 6.0, 2.42, .01); for (const [y, h] of [[6.6, 2], [3.4, 2.2]]) rb(g, .12, h, .14, '#90a4ae', 2.6, y, 2.45, .05);
    for (const [x, y, c] of [[.7, 8.2, '#f39c12'], [1.2, 7.6, '#e74c8c'], [.8, 4.5, '#4a9be8']]) rb(g, .3, .3, .06, c, x, y, 2.42, .05); },
  tub(g) { rb(g, 6.6, 2.2, 3, '#f5f7f8', 3.3, .25, 1.5, .55); const w_ = rb(g, 5.9, .08, 2.3, water, 3.3, 2.25, 1.5, .03); w_.castShadow = false;
    for (const [x, z] of [[.5, .5], [6.1, .5], [.5, 2.5], [6.1, 2.5]]) sph(g, .2, mat('#c9a646', { metalness: .8, roughness: .3 }), x, .2, z);
    cyl(g, .07, .07, 1.6, mat('#c0c6cc', { metalness: .9, roughness: .2 }), 5.9, 2.4, .35, 10); rb(g, .9, .12, .12, mat('#c0c6cc', { metalness: .9, roughness: .2 }), 5.5, 3.9, .35, .05);
    for (let i = 0; i < 8; i++) sph(g, .18 + (i % 3) * .06, mat('#ffffff', { roughness: .4 }), 1.5 + i * .5, 2.35, 1 + (i % 2) * .8, { cast: false }); },
  bedbig(g) { rb(g, .5, 4.6, 3.6, '#6b4028', .25, 0, 1.8, .12); rb(g, 9, 1.2, 3.6, '#8b5a3a', 4.5, .35, 1.8, .12); rb(g, 8.6, .9, 3.4, '#f0e6d8', 4.6, 1.5, 1.8, .3);
    rb(g, 5.6, .22, 3.5, '#5b7fc4', 6.0, 2.38, 1.8, .1); rb(g, 1.7, .5, 1.3, '#ffffff', 1.5, 2.35, 1.1, .22); rb(g, 1.7, .5, 1.3, '#fff8e8', 1.5, 2.35, 2.5, .22); for (const x of [.4, 8.6]) cyl(g, .14, .12, .35, '#3a2a1e', x, 0, 3.3); },
  heater(g, u) { for (let i = 0; i < 7; i++) rb(g, .32, 2.8, .6, '#e9e9e9', .3 + i * .4, .2, .45, .1); rb(g, 3, .14, .3, '#cfcfcf', 1.5, 2.6, .45, .05); rb(g, 3, .14, .3, '#cfcfcf', 1.5, .45, .45, .05); rb(g, 2.8, .2, .7, '#ddd', 1.5, 2.8, .45, .08); },
  castle(g) { rb(g, 3.8, 2.8, 2.6, '#c8a06a', 1.9, 0, 1.4, .04); for (let i = 0; i < 5; i++) rb(g, .45, .4, .45, '#c8a06a', .3 + i * .8, 2.8, 2.5, .03);
    const d = new THREE.Mesh(new THREE.CircleGeometry(.55, 20, 0, Math.PI), mat('#3a2614')); d.position.set(1.9, .9, 2.71); g.add(d); rb(g, 1.1, .9, .02, '#3a2614', 1.9, 0, 2.71, .01);
    rb(g, 3.7, .04, .02, '#a7814f', 1.9, 2.0, 2.71, .01); cyl(g, .03, .03, 1.2, '#6b4a33', .3, 2.8, .4, 5); const fl = rb(g, .5, .32, .03, '#e74c3c', .58, 3.6, .4, .01); },
};

export function buildFurn(f, sky) {
  const g = new THREE.Group(); g.position.set(X(f.x), 0, WALL_Z); g.userData.f = f;
  const upd = [], lights = [];
  (B[f.id] || (() => rb(g, FURN[f.id].w / 10, 1, 1, '#999', FURN[f.id].w / 20, 0, 1)))(g, upd, lights, sky);
  g.traverse(o => { if (o.isMesh) o.userData.f = f; });
  return { group: g, update: (t, st) => upd.forEach(fn => fn(t, st)), lights };
}
