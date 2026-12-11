// ===== 3D 场景：室内房间与户外 =====
import { THREE, mat, rb, cyl, sph, canvasTex, shade, rand, X, Y, WALL_Z } from './common.js';

function plankTex(c1, c2, tile) {
  return canvasTex(512, 512, (g, w, h) => {
    if (tile) { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.strokeStyle = shade(c2, .85); g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } return; }
    const r = rand(7); const rows = 8, rh = h / rows;
    for (let i = 0; i < rows; i++) { let x = -r() * 200;
      while (x < w) { const L = 160 + r() * 160; const k = .9 + r() * .2; g.fillStyle = shade(r() < .5 ? c1 : c2, k); g.fillRect(x, i * rh, L, rh);
        g.globalAlpha = .12; g.strokeStyle = '#000'; for (let j = 0; j < 4; j++) { g.beginPath(); const yy = i * rh + 4 + r() * (rh - 8); g.moveTo(x, yy); g.bezierCurveTo(x + L * .3, yy + 3, x + L * .6, yy - 3, x + L, yy); g.stroke(); } g.globalAlpha = 1;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, i * rh, 2, rh); x += L; }
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, i * rh, w, 2); }
  }, [5, 1.6]);
}
function wallTex(c1, c2) {
  return canvasTex(256, 256, (g, w, h) => {
    for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? c1 : c2; g.fillRect(x, 0, 32, h); }
    g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 16; x < w; x += 64) for (let y = 16; y < h; y += 48) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.beginPath(); g.arc(x + 32, y + 24, 2, 0, 7); g.fill(); }
  }, [10, 4]);
}
export function skyCanvasTex() { const t = canvasTex(256, 192, () => {}); return t; }
export function paintSky(tex, time) { const { g, canvas } = tex.userData; g.save(); g.scale(canvas.width / 128, canvas.height / 96); drawSky(g, 0, 0, 128, 96, time); g.restore(); tex.needsUpdate = true; }

export function buildIndoor(room, sky) {
  const G = new THREE.Group(), upd = [], lights = [];
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshStandardMaterial({ map: plankTex(room.floor, room.floor2, room.tile), roughness: room.tile ? .35 : .62 }));
  floor.material.map.repeat.set(5, 3); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, WALL_Z + 12); floor.receiveShadow = true; floor.userData.floor = true; G.add(floor);
  const fade = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(21,16,29,1)'); gr.addColorStop(1, 'rgba(21,16,29,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  fade.rotation.x = -Math.PI / 2; fade.position.set(0, .03, WALL_Z + 20); G.add(fade);
  const wm = new THREE.MeshStandardMaterial({ map: wallTex(room.wall, room.wall2), roughness: .95 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 18), wm); back.position.set(0, 9, WALL_Z); back.receiveShadow = true; G.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 18), wm); sw.rotation.y = -s * Math.PI / 2; sw.position.set(s * 20, 9, WALL_Z + 6.25); sw.receiveShadow = true; G.add(sw); }
  const wain = shade(room.wall, .78);
  rb(G, 40, 4.4, .16, wain, 0, 0, WALL_Z + .08, .03, { cast: false }); rb(G, 40.2, .22, .34, shade(room.wall, 1.15), 0, 4.4, WALL_Z + .17, .08);
  for (let x = -18; x < 18; x += 4.4) rb(G, 3.6, 3.0, .06, shade(room.wall, .72), x + 2.2, .8, WALL_Z + .18, .04, { cast: false });
  rb(G, 40.2, .55, .28, '#3d2b1f', 0, 0, WALL_Z + .14, .05); rb(G, 40.2, .5, .5, shade(room.wall, 1.2), 0, 17.5, WALL_Z + .25, .1);
  // 门
  rb(G, 4.0, 9.0, .3, '#3d2b1f', -16.9, 0, WALL_Z + .15, .08); rb(G, 3.3, 8.5, .22, '#7a5638', -16.9, 0, WALL_Z + .3, .06);
  for (const y of [1.2, 5]) rb(G, 2.5, 2.8, .06, '#6a4a2e', -16.9, y, WALL_Z + .43, .05);
  sph(G, .14, mat('#e8c15a', { metalness: .9, roughness: .25 }), -15.6, 4.3, WALL_Z + .55);
  // 窗户
  const glassRoom = room.glass; const ww = glassRoom ? 15 : 8.4, wy0 = glassRoom ? 4.4 : 7.4, wh = glassRoom ? 10 : 7;
  rb(G, ww + .8, wh + .8, .3, '#efe8d6', 0, wy0 - .4, WALL_Z + .15, .08);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: sky })); sp.position.set(0, wy0 + wh / 2, WALL_Z + .31); G.add(sp);
  rb(G, .22, wh, .2, '#efe8d6', 0, wy0, WALL_Z + .4, .04); rb(G, ww, .2, .2, '#efe8d6', 0, wy0 + wh / 2 - .1, WALL_Z + .4, .04);
  if (glassRoom) for (const x of [-ww / 4, ww / 4]) rb(G, .16, wh, .18, '#efe8d6', x, wy0, WALL_Z + .4, .04);
  rb(G, ww + 1.4, .3, .9, '#e2d8c0', 0, wy0 - .5, WALL_Z + .45, .08);
  if (!glassRoom) { const cc = ['#c9a0a0', '#9fb6c9', '#c9bf9f', '#a9c99f'][room.id.length % 4];
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) rb(G, .42, wh + 1.6, .32, shade(cc, i % 2 ? .9 : 1.05), s * (ww / 2 + .4 + i * .38), wy0 - .9, WALL_Z + .55, .18); }
    rb(G, ww + 4.8, .16, .16, '#8a6a4a', 0, wy0 + wh + .75, WALL_Z + .6, .08); }
  // 挂画
  const px = 8 + (room.id.length * 7) % 6; rb(G, 3.2, 2.5, .14, '#3d2b1f', px, 11.4, WALL_Z + .07, .05);
  const art = canvasTex(128, 96, (g, w, h) => { const r = rand(room.id.length * 13); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ['#f4c27a', '#9fd3f0', '#f3a6b8', '#b8e0b0'][room.id.length % 4]); gr.addColorStop(1, '#fdf3e1'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,60,90,.55)'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .55 + r() * h * .25); g.lineTo(w, h); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * .7, h * .3, 10, 0, 7); g.fill(); });
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.1), new THREE.MeshStandardMaterial({ map: art, roughness: .8 })); ap.position.set(px, 12.65, WALL_Z + .15); G.add(ap);
  if (room.slope) for (const s of [-1, 1]) { const sl = rb(G, 16, .5, 12.5, '#5a3e2b', s * 15, 14, WALL_Z + 6.25, .05); sl.rotation.z = s * .55; }
  // 阳光光柱与浮尘
  const beamM = new THREE.MeshBasicMaterial({ color: '#fff1cf', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const bg = new THREE.BufferGeometry(); const hw = ww / 2; const top = wy0 + wh;
  bg.setAttribute('position', new THREE.Float32BufferAttribute([-hw, top, WALL_Z + .5, hw, top, WALL_Z + .5, hw + 3, 0, WALL_Z + 8, -hw + 3, 0, WALL_Z + 8], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]);
  bg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  const ga = canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.35, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  beamM.alphaMap = ga; beamM.map = ga; const beam = new THREE.Mesh(bg, beamM); G.add(beam);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(ww * .9, 4), new THREE.MeshBasicMaterial({ color: '#ffe6b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(3, .02, WALL_Z + 7); G.add(pool);
  const N = 70, dp = new Float32Array(N * 3), dseed = []; for (let i = 0; i < N; i++) dseed.push([Math.random(), Math.random(), Math.random()]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#fff4d6', size: .08, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); G.add(dust);
  upd.push((t, env) => { const k = env.sun; beamM.opacity = .13 * k; pool.material.opacity = .14 * k; dust.material.opacity = .9 * k; beam.material.color.set(env.warm ? '#ffc890' : '#fff1cf');
    for (let i = 0; i < N; i++) { const [a, b, c] = dseed[i]; const p = (t * .02 * (.5 + c) + a) % 1; const y = top - p * top; const f = 1 - y / top; dp[i * 3] = -hw + b * ww + 3 * f + Math.sin(t * .5 + i) * .3; dp[i * 3 + 1] = y; dp[i * 3 + 2] = WALL_Z + .6 + 7.4 * f + (c - .5); }
    dg.attributes.position.needsUpdate = true; });
  return { group: G, update: (t, env) => upd.forEach(f => f(t, env)), lights };
}

function tree(G, x, z, s = 1, c = '#3f8a3a') { cyl(G, .35 * s, .5 * s, 4 * s, '#6b4a33', x, 0, z, 10);
  for (const [dx, dy, r] of [[0, 5, 2.2], [-1.2, 4.2, 1.6], [1.3, 4.4, 1.7], [.3, 6.2, 1.5]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), mat(dy > 5.5 ? shade(c, 1.15) : c, { flatShading: true, roughness: .9 })); m.position.set(x + dx * s, dy * s, z); m.castShadow = m.receiveShadow = true; G.add(m); } }

export function buildOutdoor(room, sky) {
  const G = new THREE.Group(), upd = [], lights = [];
  const gt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6aa84f'; g.fillRect(0, 0, w, h); const r = rand(4); for (let i = 0; i < 2200; i++) { g.fillStyle = ['#5a9a40', '#79b85c', '#4f8a38', '#86c46a'][i % 4]; g.fillRect(r() * w, r() * h, 2, 3 + r() * 3); } }, [12, 6]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.z = -10; ground.receiveShadow = true; ground.userData.floor = true; G.add(ground);
  const skyP = new THREE.Mesh(new THREE.PlaneGeometry(260, 110), new THREE.MeshBasicMaterial({ map: sky, fog: false })); skyP.position.set(0, 38, -80); G.add(skyP);
  // 远处楼群
  const winM = []; const r = rand(21);
  for (let i = 0; i < 16; i++) { const bw = 6 + r() * 5, bh = 8 + r() * 16, bx = -70 + i * 9.5;
    const wt = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#6d7a98'; g.fillRect(0, 0, w, h); for (let y = 6; y < h - 6; y += 12) for (let x = 6; x < w - 6; x += 12) { g.fillStyle = r() > .45 ? '#ffd97a' : '#46516e'; g.fillRect(x, y, 6, 7); } });
    const m = new THREE.MeshStandardMaterial({ color: '#8a96b4', map: wt, emissive: '#ffffff', emissiveMap: wt, emissiveIntensity: 0, roughness: .9 }); winM.push(m);
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4), m); b.position.set(bx, bh / 2, -55 - r() * 8); G.add(b); }
  upd.push((t, env) => winM.forEach(m => m.emissiveIntensity = env.night * .9));
  const lamp = (x, z) => { cyl(G, .12, .16, 7, '#2f3238', x, 0, z, 8); rb(G, 1.2, .3, .6, '#2f3238', x + .4, 7, z, .08); const head = sph(G, .3, new THREE.MeshStandardMaterial({ color: '#fff4c8', emissive: '#ffcf7a', emissiveIntensity: 0 }), x + .7, 6.8, z, { cast: false });
    const pl = new THREE.PointLight('#ffc27a', 0, 30, 1.3); pl.position.set(x + .7, 6.5, z); G.add(pl); lights.push({ light: pl, max: 80, mat: head.material }); };
  if (room.scene === 'garden') {
    for (let x = -19; x < 20; x += 1.6) { const s = rb(G, 1.3, .14, 1.0, '#b9ab94', x + (Math.floor(x) % 2) * .2, 0, 4.5, .1); }
    const fr = rand(8); for (let i = 0; i < 60; i++) { const x = -19 + fr() * 38, z = -4.5 + fr() * 2.4; cyl(G, .03, .03, .7, '#3f7d2a', x, 0, z, 4); sph(G, .16, ['#e74c8c', '#f5d142', '#ffffff', '#b388ff', '#ff8a65'][i % 5], x, .75, z, { seg: 8, seg2: 6 }); }
    rb(G, 40, 1.2, 1.2, '#3f7d3a', 0, 0, -6.5, .5);
    const sw = new THREE.Group(); sw.position.set(9, 0, -1.5); G.add(sw);
    for (const s of [-1, 1]) { const a = cyl(sw, .12, .12, 7.5, '#6b4a33', s * 3.4, 0, -1, 8); a.rotation.x = .25; const b = cyl(sw, .12, .12, 7.5, '#6b4a33', s * 3.4, 0, 1, 8); b.rotation.x = -.25; }
    const bar = cyl(sw, .14, .14, 7.4, '#6b4a33', 0, 7.0, 0, 8); bar.rotation.z = Math.PI / 2; bar.position.y = 7.1;
    const seat = new THREE.Group(); seat.position.set(0, 7.1, 0); sw.add(seat); for (const s of [-1, 1]) cyl(seat, .02, .02, 5, '#ccc', s * 1, -5, 0, 4); rb(seat, 2.6, .18, .9, '#c0392b', 0, -5.2, 0, .06);
    upd.push(t => seat.rotation.x = Math.sin(t * 1.1) * .35);
    lamp(-12, -3); tree(G, -17, -9, .9);
  } else if (room.scene === 'yard') {
    for (let x = -20; x < 20; x += 1.1) { rb(G, .7, 3.6, .14, '#efe6d2', x, 0, -6, .05); const tip = new THREE.Mesh(new THREE.ConeGeometry(.42, .5, 4), mat('#efe6d2')); tip.position.set(x, 3.85, -6); tip.rotation.y = Math.PI / 4; G.add(tip); }
    rb(G, 40, .25, .12, '#d8ccb3', 0, 1, -5.85, .04); rb(G, 40, .25, .12, '#d8ccb3', 0, 2.8, -5.85, .04);
    tree(G, 13, -4, 1.3); for (let i = 0; i < 5; i++) sph(G, .16, '#e53935', 12 + i * .6, 6 + (i % 2) * .8, -2.2);
    for (const [x, s] of [[-14, 1.6], [-11.5, 1.2]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mat('#4f9a3e', { flatShading: true })); b.position.set(x, s * .7, -4); b.castShadow = true; G.add(b); }
    cyl(G, .3, .5, 2, '#a0a0a0', -3, 0, -3.5, 12); cyl(G, 1.3, 1, .35, '#b0b0b0', -3, 2, -3.5, 20); cyl(G, 1.1, 1.1, .05, mat('#5fb3d9', { roughness: .1 }), -3, 2.3, -3.5, 20);
    lamp(17, -4);
  } else {
    const pond = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshStandardMaterial({ color: '#4fa3cf', roughness: .05, metalness: .3 })); pond.rotation.x = -Math.PI / 2; pond.scale.y = .5; pond.position.set(-8, .02, -2.5); G.add(pond);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5, .25, 8, 40), mat('#a89c8a')); rim.rotation.x = -Math.PI / 2; rim.scale.y = .5; rim.position.set(-8, .05, -2.5); G.add(rim);
    tree(G, -17, -7, 1.1); tree(G, 3, -9, 1.2, '#4a9a40'); tree(G, 17, -6, 1);
    rb(G, 7, .3, 1.4, '#8b5a3a', 8, 1.6, -3, .06); rb(G, 7, 1.4, .25, '#8b5a3a', 8, 2.2, -3.75, .06); for (const x of [5.2, 10.8]) rb(G, .25, 1.6, 1.4, '#444', x, 0, -3, .04);
    for (let x = -19; x < 20; x += 1.7) rb(G, 1.4, .12, 1.4, '#c9bda8', x, 0, 4.5, .1);
    lamp(14, -1.5);
  }
  // 蝴蝶
  const bf = []; for (let i = 0; i < 4; i++) { const b = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.35, .28), new THREE.MeshStandardMaterial({ color: ['#fff', '#f5d142', '#b388ff', '#ff8a65'][i], side: THREE.DoubleSide })); w.position.x = s * .18; w.userData.s = s; b.add(w); } G.add(b); bf.push(b); }
  upd.push((t, env) => bf.forEach((b, i) => { b.visible = env.night < .5; const s = t * .3 + i * 1.7; b.position.set(Math.sin(s) * 14 + i * 2 - 3, 2 + Math.sin(t * 1.3 + i) * 1.2 + i * .3, -1 + Math.cos(s * .8) * 3); b.rotation.y = s; b.children.forEach(w => w.rotation.y = w.userData.s * Math.abs(Math.sin(t * 14 + i)) * 1.2); }));
  return { group: G, update: (t, env) => upd.forEach(f => f(t, env)), lights };
}
