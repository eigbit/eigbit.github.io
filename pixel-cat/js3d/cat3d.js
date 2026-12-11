// ===== 3D 猫咪：程序化建模 + 姿态动画 =====
import { THREE, rbGeo, canvasTex, shade, rand } from './common.js';

const WHITE = '#f6f1e8', PINK = '#f0a3b0';
function furMat(color, map) {
  return new THREE.MeshPhysicalMaterial({ color: map ? '#ffffff' : color, map: map || null, roughness: .92, sheen: .8, sheenRoughness: .55, sheenColor: new THREE.Color(shade(color, 1.35)) });
}
function furTexture(cat, base, dark) {
  if (cat.pattern === 'tabby') return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dark; g.globalAlpha = .85;
    for (let i = 0; i < 10; i++) { const x = i * w / 10 + 6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, h * .3, x - 8, h * .6, x + 5, h); g.lineTo(x + 12, h); g.bezierCurveTo(x, h * .6, x + 18, h * .3, x + 9, 0); g.fill(); }
  });
  if (cat.pattern === 'calico') return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = WHITE; g.fillRect(0, 0, w, h); const r = rand(cat.seed * 7 + 3);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#e8923a' : '#2f2b30'; g.beginPath(); g.ellipse(r() * w, r() * h, 18 + r() * 34, 14 + r() * 26, r() * 3, 0, 7); g.fill(); }
  });
  return null;
}

export function buildCat(cat) {
  const C = (COLORS[cat.color] || COLORS.orange);
  const p = cat.pattern, point = p === 'point';
  const base = point ? '#efe3cc' : C.base, dark = C.dark;
  const tex = furTexture(cat, C.base, C.dark);
  const mBody = furMat(base, tex), mHead = mBody;
  const mDark = furMat(point ? shade(C.dark, .85) : dark);
  const mWhite = furMat(WHITE);
  const calicoEar = furMat(cat.seed % 2 ? '#e8923a' : '#2f2b30');
  const mEar = point ? mDark : p === 'calico' ? calicoEar : mBody;
  const mLeg = point ? mDark : p === 'tuxedo' || p === 'calico' ? mWhite : mBody;
  const mPaw = (p === 'tuxedo' || p === 'mitt' || p === 'calico') ? mWhite : point ? mDark : mBody;
  const mTail = point ? mDark : p === 'calico' ? calicoEar : mBody;
  const mMuzzle = (p === 'tuxedo' || p === 'mitt' || p === 'calico') ? mWhite : point ? mDark : furMat(shade(base, 1.12));
  const mPink = new THREE.MeshStandardMaterial({ color: PINK, roughness: .6 });
  const eyeCol = n => new THREE.MeshStandardMaterial({ color: n, roughness: .15, emissive: new THREE.Color(n), emissiveIntensity: 0 });
  const eyeA = cat.eyes === 'odd' ? '#4a9be8' : (EYES[cat.eyes] || '#e0a526'), eyeB = cat.eyes === 'odd' ? '#e0a526' : eyeA;
  const mEyes = [eyeCol(eyeA), eyeCol(eyeB)];
  const mPupil = new THREE.MeshStandardMaterial({ color: '#141014', roughness: .1 });
  const mGlint = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const M = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const root = new THREE.Group(); root.name = 'cat';
  const body = new THREE.Group(); root.add(body);              // 朝向
  const hips = new THREE.Group(); hips.position.set(-.75, .72, 0); body.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  M(rbGeo(2.05, 1.02, 1.0, .44, 4), mBody, .78, .2, 0, spine);
  if (p === 'tuxedo' || p === 'mitt' || p === 'calico') M(rbGeo(.62, .74, .86, .3, 3), mWhite, 1.5, .02, 0, spine);
  // 头
  const neck = new THREE.Group(); neck.position.set(1.82, .58, 0); spine.add(neck);
  const head = new THREE.Group(); neck.add(head);
  M(rbGeo(.98, .86, 1.0, .4, 4), mHead, .14, .14, 0, head);
  M(rbGeo(.34, .3, .54, .14, 3), mMuzzle, .58, -.06, 0, head);
  M(new THREE.SphereGeometry(.055, 10, 8), mPink, .76, .06, 0, head);
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(.6, .22, s * .22); head.add(eg);
    const e = M(new THREE.SphereGeometry(.12, 16, 12), mEyes[s < 0 ? 0 : 1], 0, 0, 0, eg); e.scale.set(.6, 1, 1);
    const pu = M(new THREE.SphereGeometry(.06, 10, 8), mPupil, .065, 0, 0, eg); pu.scale.set(.5, 1.35, .7);
    M(new THREE.SphereGeometry(.022, 6, 6), mGlint, .1, .05, s * -.03, eg).castShadow = false;
    eyes.push(eg);
    const ear = new THREE.Group(); ear.position.set(.02, .5, s * .27); ear.rotation.x = s * .28; head.add(ear);
    M(new THREE.ConeGeometry(.21, .42, 4), mEar, 0, .14, 0, ear).rotation.y = Math.PI / 4;
    const inner = M(new THREE.ConeGeometry(.12, .28, 4), mPink, .07, .1, 0, ear); inner.rotation.y = Math.PI / 4;
    for (let k = -1; k <= 1; k++) { const w = M(new THREE.BoxGeometry(.4, .008, .008), mGlint, .78, -.02 + k * .045, s * .3, head); w.rotation.y = s * -.35; w.rotation.z = k * .12; w.castShadow = false; w.material = new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: .7 }); }
  }
  // 腿
  const legGeo = new THREE.CylinderGeometry(.13, .12, .7, 12), pawGeo = new THREE.SphereGeometry(.16, 12, 10);
  const mkLeg = (parent, x, y, z, haunch) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    if (haunch) M(rbGeo(.62, .58, .34, .16, 3), mBody, .05, .02, 0, g);
    const inner = new THREE.Group(); g.add(inner);
    M(legGeo, mLeg, 0, -.36, 0, inner); const paw = M(pawGeo, mPaw, .04, -.72, 0, inner); paw.scale.set(1.35, .65, 1.05);
    return { g, inner };
  };
  const fl = [mkLeg(spine, 1.45, -.12, -.27), mkLeg(spine, 1.45, -.12, .27)];
  const bl = [mkLeg(hips, .1, -.04, -.31, true), mkLeg(hips, .1, -.04, .31, true)];
  // 尾巴
  const tail = []; let tp = new THREE.Group(); tp.position.set(-.15, .32, 0); hips.add(tp);
  for (let i = 0; i < 8; i++) {
    const seg = new THREE.Group(); if (i) seg.position.set(-.2, 0, 0); tp.add(seg);
    const r = .12 - i * .006; const m = M(new THREE.SphereGeometry(r, 10, 8), cat.pattern === 'tabby' && i % 2 ? mDark : mTail, -.1, 0, 0, seg); m.scale.set(1.5, 1, 1);
    tail.push(seg); tp = seg;
  }
  // 命中盒
  const hit = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 1.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(.2, 1.2, 0); hit.userData.catId = cat.id; root.add(hit);

  const P = { hipY: .72, spine: 0, fl: 0, bl: 0, flS: 1, blS: 1, head: 0, headY: 0, eye: 1, tailUp: .5, curl: 0, yaw: 0, kneel: 0 };
  let phase = 0, yaw = 0, blinkT = 0;
  function update(dt, st) {
    const T = { hipY: .72, spine: 0, fl: 0, bl: 0, flS: 1, blS: 1, head: .05, headY: 0, eye: 1, tailUp: .55, curl: 0 };
    const pose = st.pose;
    if (pose === 'sit' || pose === 'play' || pose === 'groom') Object.assign(T, { hipY: .4, spine: .62, fl: -.62, flS: 1.42, bl: -.15, blS: .5, head: -.55, tailUp: -.35, curl: .55 });
    if (pose === 'play') Object.assign(T, { fl: -1.9, flS: 1.1, head: -.3, tailUp: .7, curl: 0 });
    if (pose === 'groom') Object.assign(T, { head: -1.05, headY: -.05 });
    if (pose === 'sleep') Object.assign(T, { hipY: .34, spine: .02, fl: -1.45, flS: .55, bl: 1.35, blS: .5, head: -.32, headY: -.3, eye: .06, tailUp: -.9, curl: 1 });
    if (pose === 'jump') { const v = Math.max(-1, Math.min(1, st.vy || 0)); Object.assign(T, { spine: v * .45, fl: -1.05, bl: 1.05, flS: 1.12, blS: 1.1, head: -v * .3, tailUp: .15 }); }
    if (pose === 'eat') Object.assign(T, { spine: -.12, head: -.85, headY: -.1, tailUp: .3 });
    const k = Math.min(1, dt * 9);
    for (const key in T) P[key] += (T[key] - P[key]) * k;
    const walking = pose === 'walk';
    if (walking) phase += dt * (st.run ? 15 : 9);
    const sw = walking ? Math.sin(phase) * (st.run ? .8 : .55) : 0;
    hips.position.y = P.hipY + (walking ? Math.abs(Math.cos(phase)) * .05 : 0) + (pose === 'play' ? Math.abs(Math.sin(st.t * 7)) * .35 : 0);
    spine.rotation.z = P.spine;
    neck.rotation.z = P.head + (pose === 'groom' ? Math.sin(st.t * 9) * .12 : 0) + (pose === 'eat' ? Math.sin(st.t * 10) * .06 : 0);
    neck.position.y = .58 + P.headY;
    head.rotation.y = (pose === 'sit' ? Math.sin(st.t * .5 + cat.seed) * .35 : 0);
    head.rotation.x = (pose === 'sit' ? Math.sin(st.t * .37 + cat.seed) * .12 : 0);
    fl[0].g.rotation.z = P.fl - sw; fl[1].g.rotation.z = P.fl + sw + (pose === 'groom' ? -.9 : 0) + (pose === 'play' ? Math.sin(st.t * 12) * .4 : 0);
    bl[0].g.rotation.z = P.bl + sw; bl[1].g.rotation.z = P.bl - sw;
    for (const l of fl) l.inner.scale.y = P.flS; for (const l of bl) l.inner.scale.y = P.blS;
    // 尾巴
    tail.forEach((s, i) => {
      const wave = Math.sin(st.t * (pose === 'sleep' ? 1.2 : 2.4) - i * .55) * (pose === 'sleep' ? .05 : .16);
      if (i === 0) { s.rotation.z = -P.tailUp * 1.25 + (1 - P.curl) * 0; s.rotation.y = 0; }
      else { s.rotation.z = -P.tailUp * .14 + wave * (1 - P.curl * .7); s.rotation.y = P.curl * .42; }
    });
    // 眨眼
    blinkT -= dt; if (blinkT < 0) blinkT = 2 + Math.random() * 4;
    const bl_ = blinkT < .12 ? .1 : 1;
    for (const e of eyes) e.scale.y = Math.max(.05, P.eye * bl_);
    const glow = (st.dark || 0) * (P.eye > .5 ? 1 : 0);
    for (const m of mEyes) m.emissiveIntensity = glow * 1.6;
    // 朝向：行走侧对，静止时转向镜头
    let target = st.face > 0 ? 0 : Math.PI;
    if (!walking && pose !== 'jump') target = st.face > 0 ? -1.05 : -2.1;
    let d = target - yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    yaw += d * Math.min(1, dt * (walking ? 12 : 4)); body.rotation.y = yaw;
  }
  const kitten = cat.age < 120; if (kitten) head.scale.setScalar(1.22);
  return { root, update, hit, headObj: head, dispose() { root.traverse(o => { if (o.isMesh && o.material && o.material.map) o.material.map.dispose(); }); } };
}
