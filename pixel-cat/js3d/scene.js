// ===== 3D 主场景：渲染、相机、同步、拾取 =====
import { THREE, X, Y, LX, WALL_Z, emojiTex, rand } from './common.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildCat } from './cat3d.js';
import { buildFurn, PERCH_Z } from './furn3d.js';
import { buildIndoor, buildOutdoor, skyCanvasTex, paintSky } from './rooms3d.js';
import { initPortraits } from './portrait.js';

const screenEl = document.getElementById('screen'), cv2d = document.getElementById('cv');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; renderer.outputColorSpace = THREE.SRGBColorSpace;
const glc = renderer.domElement; glc.id = 'gl'; screenEl.insertBefore(glc, cv2d);
cv2d.style.opacity = 0; cv2d.style.pointerEvents = 'none';

const scene = new THREE.Scene(); scene.background = new THREE.Color('#15101d');
const camera = new THREE.PerspectiveCamera(34, 16 / 9, .1, 400);
const hemi = new THREE.HemisphereLight('#fff3e0', '#5a4030', .8); scene.add(hemi);
const amb = new THREE.AmbientLight('#ffffff', .15); scene.add(amb);
const sun = new THREE.DirectionalLight('#fff1d6', 2); sun.position.set(-14, 24, 20); sun.target.position.set(0, 0, -2); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -14, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
const fill = new THREE.DirectionalLight('#9fb4ff', .25); fill.position.set(16, 10, 14); scene.add(fill);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 288), .32, .55, .86); composer.addPass(bloom);
composer.addPass(new OutputPass());

const skyTex = skyCanvasTex(); let skyT = -1;
const world = new THREE.Group(); scene.add(world);
let env = null, envRoom = null, furnSig = '', furnObjs = [], lampLights = [];
const catObjs = new Map();
const fx = new THREE.Group(); scene.add(fx);

// 选中光环
const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.15, 40), new THREE.MeshBasicMaterial({ color: '#ffcf86', transparent: true, opacity: .85, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; ring.visible = false; fx.add(ring);
const hoverBox = new THREE.Box3Helper(new THREE.Box3(), new THREE.Color('#ffd27a')); hoverBox.visible = false; fx.add(hoverBox);
const puddles = []; const pudM = new THREE.MeshStandardMaterial({ color: '#e0c64a', roughness: .1, transparent: true, opacity: .85 });

function resize() {
  const r = screenEl.getBoundingClientRect(); const w = Math.max(10, r.width), h = Math.max(10, r.height);
  renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(screenEl); resize();

// ===== 相机控制 =====
const cam = { yaw: 0, pitch: .16, dist: 35, tx: 0, ty: 6, tz: -.6, cyaw: 0, cpitch: .16, cdist: 35, ctx: 0, cty: 6, ctz: -.6 };
let drag = null; const pts = new Map();
glc.addEventListener('pointerdown', e => { glc.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, moved: 0, yaw: cam.yaw, pitch: cam.pitch, pinch: pts.size === 2 ? pinchDist() : 0, dist: cam.dist }; });
glc.addEventListener('pointermove', e => {
  const r = glc.getBoundingClientRect(); mouseN.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); mouseIn = true;
  if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
  if (pts.size === 2 && drag.pinch) { cam.dist = clamp(drag.dist * drag.pinch / pinchDist(), 20, 48); return; }
  if (drag.moved > 6) { cam.yaw = clamp(drag.yaw - dx * .004, -.55, .55); cam.pitch = clamp(drag.pitch + dy * .003, .02, .62); }
});
glc.addEventListener('pointerup', e => { pts.delete(e.pointerId); if (drag && drag.moved <= 6 && pts.size === 0) onClick(e); if (pts.size === 0) drag = null; });
glc.addEventListener('pointerleave', () => { mouseIn = false; });
glc.addEventListener('wheel', e => { e.preventDefault(); cam.dist = clamp(cam.dist + e.deltaY * .02, 20, 48); }, { passive: false });
glc.addEventListener('dblclick', () => { cam.yaw = 0; cam.pitch = .16; cam.dist = 35; });
function pinchDist() { const a = [...pts.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1; }
const mouseN = new THREE.Vector2(); let mouseIn = false; const ray = new THREE.Raycaster();

// ===== 场景重建 =====
function sigOf(room) { return room + '|' + furnIn(room).map(f => f.u + f.id + f.x).join(','); }
function rebuild() {
  const room = ROOM[S.view];
  if (envRoom !== S.view) {
    if (ghost) { world.remove(ghost); ghost = null; ghostId = null; }
    if (env) world.remove(env.group); env = room.indoor ? buildIndoor(room, skyTex) : buildOutdoor(room, skyTex); world.add(env.group); envRoom = S.view; furnSig = '';
    paintSky(skyTex, S.time); skyT = performance.now();
    scene.fog = room.indoor ? null : new THREE.Fog('#bfe3f5', 45, 110);
    // 流浪猫
    for (const [k, o] of catObjs) if (k.startsWith('stray')) { world.remove(o.root); catObjs.delete(k); }
    if (!room.indoor) (STRAYS[room.scene] || []).forEach((s, i) => { const c = { ...s, id: 'stray' + i, age: 600, pattern: s.pattern }; const o = buildCat(c); o.stray = { x: X(s.x), z: -1.5 - i * .8, pose: s.act, face: -1 }; o.root.scale.setScalar(.95); world.add(o.root); catObjs.set(c.id, o); });
  }
  const sig = sigOf(S.view);
  if (sig !== furnSig) {
    for (const o of furnObjs) world.remove(o.group); furnObjs = [];
    if (room.indoor) for (const f of furnIn(S.view)) { const o = buildFurn(f, skyTex); world.add(o.group); furnObjs.push(o); }
    furnSig = sig; if (ghost) world.remove(ghost); ghost = null; ghostId = null;
  }
  lampLights = [...(env.lights || []), ...furnObjs.flatMap(o => o.lights)];
}

// ===== 光照 =====
function lightEnv() {
  const hr = hourOf(S.time), dk = darkness(hr), day = 1 - dk / .5, night = dk / .5;
  const warm = (hr >= 6 && hr < 8.5) || (hr >= 16 && hr < 19.5);
  const indoor = ROOM[S.view].indoor;
  const sunCol = night > .7 ? '#8fa6ff' : warm ? '#ffb877' : '#fff1d6';
  sun.color.set(sunCol); sun.intensity = indoor ? .35 + 1.9 * day : .35 + 2.8 * day;
  hemi.color.set(night > .7 ? '#7d8cc4' : warm ? '#ffd2a8' : '#fff3e0'); hemi.intensity = indoor ? .35 + .75 * day : .45 + 1.0 * day;
  hemi.groundColor.set(indoor ? '#5a4030' : '#4f6b3a');
  amb.intensity = .12 + .08 * day; fill.intensity = .1 + .22 * day;
  if (!indoor && scene.fog) { const [, b] = skyColors(hr); scene.fog.color.set(b); scene.background.set(b); } else scene.background.set('#15101d');
  for (const l of lampLights) { l.light.intensity = night * l.max * (.96 + Math.sin(performance.now() / 900) * .02); if (l.mat) l.mat.emissiveIntensity = night * .7; }
  bloom.strength = .2 + night * .22;
  return { night, day, warm, sun: indoor ? Math.max(0, day) * (hr > 6.5 && hr < 18.5 ? 1 : 0) : 0, dark: dk };
}

// ===== 栖架深度 =====
function laneZ(c) { return WALL_Z + 7.4 + ((c.seed || 1) % 7) / 7 * 2.6; }
function perchZ(c) {
  let best = null; for (const f of furnIn(c.room)) FURN[f.id].perch.forEach((p, i) => { if (c.x >= f.x + p.x - 4 && c.x <= f.x + p.x + p.w + 4) { const d = Math.abs(p.h - c.h); if (!best || d < best.d) best = { d, z: WALL_Z + ((PERCH_Z[f.id] || [])[i] ?? .9) }; } });
  return best ? best.z : null;
}

// ===== 主渲染 =====
let last = performance.now(), ghost = null, ghostId = null, lastViewR = null;
const v3 = new THREE.Vector3();
function render3D() {
  if (!S) return;
  const now = performance.now(), dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now;
  if (S.view !== lastViewR) { lastViewR = S.view; updateRoomTitle(); }
  rebuild();
  if (now - skyT > 1500) { paintSky(skyTex, S.time); skyT = now; }
  const E = lightEnv();
  env.update(t, E);
  for (const o of furnObjs) { const f = o.group.userData.f; o.update(t, { food: S.inv.food > 0, dirty: S.dirty[f.u] || 0, broken: S.broken[f.u], scratched: S.scratched[f.u] }); }
  // 猫
  const seen = new Set();
  for (const c of S.cats) {
    seen.add(c.id); const stage = c.age < 120 ? 'k' : 'a';
    let o = catObjs.get(c.id); if (o && o.stage !== stage) { world.remove(o.root); o = null; }
    if (!o) { o = buildCat(c); o.stage = stage; o.z = laneZ(c); o.ph = c.h; world.add(o.root); catObjs.set(c.id, o); }
    const vis = c.room === S.view; o.root.visible = vis; if (!vis) { o.z = laneZ(c); continue; }
    const pz = c.h > 4 ? perchZ(c) : null; const tz = pz ?? laneZ(c);
    o.z += (tz - o.z) * Math.min(1, dt * (c.frame === 'jump' ? 7 : 3));
    const s = catScale(c) / 2 * .92; o.root.scale.setScalar(s);
    o.root.position.set(X(c.x), Y(c.h), o.z);
    const vy = (c.h - o.ph) / Math.max(dt, .001) / 40; o.ph = c.h;
    const n = c.act && c.act.name;
    const pose = c.frame === 'sleep' ? 'sleep' : c.frame === 'jump' ? 'jump' : (c.frame === 'walk1' || c.frame === 'walk2') ? 'walk' : (n === 'play' || n === 'toy' || n === 'hop') ? 'play' : n === 'groom' || n === 'claw' || n === 'clawsofa' ? 'groom' : n === 'eat' ? 'eat' : 'sit';
    o.update(dt, { pose, face: c.face, run: c.run, vy, t: t + (c.seed || 0), dark: E.dark * 2 });
    // 表情气泡
    if (!o.emo) { o.emo = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true })); o.emo.scale.set(1.5, 1.5, 1); o.emo.renderOrder = 10; world.add(o.emo); }
    o.emo.visible = !!c.emote; if (c.emote) { if (o.emoE !== c.emote.e) { o.emo.material.map = emojiTex(c.emote.e); o.emo.material.needsUpdate = true; o.emoE = c.emote.e; } o.emo.position.set(X(c.x), Y(c.h) + 3.4 * s + .9 + Math.sin(t * 3) * .08, o.z); }
    // 浮窗定位用的屏幕包围盒
    const rect = glc.getBoundingClientRect();
    const top = v3.set(X(c.x), Y(c.h) + 2.8 * s, o.z).project(camera); const bot = new THREE.Vector3(X(c.x), Y(c.h), o.z).project(camera);
    const lx = (top.x + 1) / 2 * W, ty = (1 - top.y) / 2 * H, by = (1 - bot.y) / 2 * H; const side = new THREE.Vector3(X(c.x) + 1.6 * s, Y(c.h), o.z).project(camera); const half = Math.max(6, Math.abs((side.x + 1) / 2 * W - lx));
    c._bb = { x: lx - half, y: ty, w: half * 2, h: Math.max(4, by - ty) };
  }
  for (const [k, o] of catObjs) { if (k.startsWith('stray')) { o.root.visible = hourOf(S.time) >= 6; o.root.position.set(o.stray.x, 0, o.stray.z); o.update(dt, { pose: o.stray.pose, face: -1, t, dark: E.dark * 2 }); continue; }
    if (!seen.has(k)) { world.remove(o.root); if (o.emo) world.remove(o.emo); catObjs.delete(k); } }
  // 选中光环
  const pc = popCat && popCat.room === S.view ? catObjs.get(popCat.id) : null;
  ring.visible = !!pc; if (pc) { ring.position.set(pc.root.position.x, pc.root.position.y + .04, pc.root.position.z); ring.scale.setScalar(1 + Math.sin(t * 4) * .06); ring.material.opacity = .55 + Math.sin(t * 4) * .25; }
  // 尿渍
  const ms = S.mess.filter(m => m.room === S.view);
  while (puddles.length < ms.length) { const p = new THREE.Mesh(new THREE.CircleGeometry(.9, 24), pudM); p.rotation.x = -Math.PI / 2; p.scale.y = .55; fx.add(p); puddles.push(p); }
  puddles.forEach((p, i) => { p.visible = i < ms.length; if (p.visible) { p.position.set(X(ms[i].x), .025, WALL_Z + 8.2); p.userData.mess = S.mess.indexOf(ms[i]); } });
  // 装修模式
  decoUpdate();
  // 相机
  if (pc && !decoMode) { cam.tx = clamp(pc.root.position.x * .55, -9, 9); cam.ty = 4.5 + pc.root.position.y * .5; } else { cam.tx = 0; cam.ty = 6; }
  const zoom = pc && !decoMode ? Math.min(cam.dist, 29) : cam.dist; const k = Math.min(1, dt * 3.5);
  cam.cyaw += (cam.yaw + Math.sin(t * .12) * .025 - cam.cyaw) * k; cam.cpitch += (cam.pitch - cam.cpitch) * k; cam.cdist += (zoom - cam.cdist) * k;
  cam.ctx += (cam.tx - cam.ctx) * k; cam.cty += (cam.ty - cam.cty) * k;
  camera.position.set(cam.ctx + Math.sin(cam.cyaw) * Math.cos(cam.cpitch) * cam.cdist, cam.cty + Math.sin(cam.cpitch) * cam.cdist, cam.tz + Math.cos(cam.cyaw) * Math.cos(cam.cpitch) * cam.cdist);
  camera.lookAt(cam.ctx, cam.cty, cam.tz);
  composer.render(dt);
}

// ===== 装修 =====
function hitFurn() { ray.setFromCamera(mouseN, camera); const hs = ray.intersectObjects(furnObjs.map(o => o.group), true); return hs.length ? hs[0].object.userData.f : null; }
function hitFloor() { ray.setFromCamera(mouseN, camera); const p = new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) ? p : null; }
function makeGhost(id) {
  const o = buildFurn({ id, x: 0, u: 'ghost' }, skyTex); o.group.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .45; m.material.depthWrite = false; m.castShadow = false; } });
  o.lights.forEach(l => l.light.intensity = 0); return o.group;
}
function decoUpdate() {
  hoverBox.visible = false; if (ghost) ghost.visible = false;
  if (!decoMode || !mouseIn || !ROOM[S.view].indoor) return;
  const f = hitFurn();
  if (f) { const o = furnObjs.find(o => o.group.userData.f === f); hoverBox.box.setFromObject(o.group); hoverBox.visible = true; return; }
  if (decoSel && S.inv.furn[decoSel] > 0) { const p = hitFloor(); if (!p) return;
    if (ghostId !== decoSel) { if (ghost) world.remove(ghost); ghost = makeGhost(decoSel); ghostId = decoSel; world.add(ghost); }
    const w = FURN[decoSel].w; ghost.position.set(X(clamp(LX(p.x) - w / 2, 40, W - w - 2)), 0, WALL_Z); ghost.visible = true; }
}

// ===== 点击 =====
function onClick(e) {
  ac(); const r = glc.getBoundingClientRect(); mouseN.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mouseN, camera);
  if (decoMode) {
    const f = hitFurn(); if (f) { if (f.id === 'vase' && S.broken[f.u]) repairVase(f.u); else { pickupFurn(S.view, f); sfx('click'); } renderDecoBar(); return; }
    const p = hitFloor(); if (p && decoSel && S.inv.furn[decoSel] > 0) { placeFurn(decoSel, S.view, LX(p.x)); if (!(S.inv.furn[decoSel] > 0)) decoSel = null; renderDecoBar(); }
    return;
  }
  const hits = [...catObjs.entries()].filter(([k, o]) => !k.startsWith('stray') && o.root.visible).map(([k, o]) => o.hit);
  const hc = ray.intersectObjects(hits, false); if (hc.length) { const c = S.cats.find(c => c.id === hc[0].object.userData.catId); if (c) { openPop(c); return; } }
  const hp = ray.intersectObjects(puddles.filter(p => p.visible), false); if (hp.length) { cleanMess(hp[0].object.userData.mess); return; }
  const f = hitFurn();
  if (f) { if (f.id === 'litter') return cleanLitter(); if (f.id === 'bowl') return toast('🥣 猫粮库存：' + S.inv.food + ' 份' + (S.inv.food < 5 ? '（快没了，去商店补货）' : ''), 'info');
    if (f.id === 'vase' && S.broken[f.u]) { if (confirm('花 40 金币修复花瓶？')) repairVase(f.u); return; } }
  closePop();
}

window.render = render3D;
window.__three = { renderer, scene, camera };
initPortraits();
document.body.classList.add('three-ready');
