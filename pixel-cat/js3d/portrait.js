// ===== 3D 头像（列表缩略图）与开场小场景 =====
import { THREE, rb, cyl, sph, mat } from './common.js';
import { buildCat } from './cat3d.js';
import { buildFurn } from './furn3d.js';

function studio(r) {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight('#fff4e6', '#6b5040', 1.3));
  const k = new THREE.DirectionalLight('#ffe2b8', 2.6); k.position.set(4, 8, 6); sc.add(k);
  const rim = new THREE.DirectionalLight('#b9a4ff', 1.4); rim.position.set(-5, 4, -4); sc.add(rim);
  return sc;
}
export function initPortraits() {
  const PW = 240, PH = 150;
  const pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  pr.setPixelRatio(1); pr.setSize(PW, PH, false); pr.toneMapping = THREE.ACESFilmicToneMapping; pr.outputColorSpace = THREE.SRGBColorSpace; pr.setClearColor(0x000000, 0);
  const sc = studio(); const cam = new THREE.PerspectiveCamera(30, PW / PH, .1, 50);
  cam.position.set(1.6, 2.1, 5.4); cam.lookAt(.35, 1.3, 0);
  const cache = new Map();
  function portrait(c) {
    const key = c.id + '|' + (c.age < 120 ? 'k' : 'a') + '|' + c.color + c.pattern + c.eyes;
    if (cache.has(key)) return cache.get(key);
    const o = buildCat({ ...c, id: c.id || 'p' }); sc.add(o.root);
    for (let i = 0; i < 40; i++) o.update(.1, { pose: 'sit', face: 1, t: 1.3, dark: 0 });
    o.root.position.set(.25, 0, 0); if (c.age < 120) o.root.scale.setScalar(.85);
    pr.render(sc, cam); sc.remove(o.root);
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; cv.getContext('2d').drawImage(pr.domElement, 0, 0);
    cache.set(key, cv); return cv;
  }
  window.catThumb = function (c, w = 40, h = 26) {
    const out = document.createElement('canvas'); const dpr = 2; out.width = w * dpr; out.height = h * dpr;
    out.style.width = w + 'px'; out.style.height = h + 'px'; out.style.imageRendering = 'auto';
    const src = portrait(c); const s = Math.max(out.width / PW, out.height / PH) * 1.05; const dw = PW * s, dh = PH * s;
    out.getContext('2d').drawImage(src, (out.width - dw) / 2, (out.height - dh) / 2 + out.height * .03, dw, dh); return out;
  };
  if (typeof logDirty !== 'undefined') { try { renderSide(); } catch (e) {} }
  heroScene();
}

function heroScene() {
  const old = document.getElementById('introCv'); if (!old) return;
  const host = old.parentElement; const intro = document.getElementById('intro');
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: false }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.outputColorSpace = THREE.SRGBColorSpace;
  const el = r.domElement; el.id = 'introGl'; host.insertBefore(el, old); old.style.display = 'none';
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#231a2c'); sc.fog = new THREE.Fog('#231a2c', 22, 46);
  sc.add(new THREE.HemisphereLight('#ffd9b0', '#3a2a3a', .7));
  const key = new THREE.SpotLight('#ffc37e', 220, 40, .6, .6, 1.4); key.position.set(-4, 12, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; sc.add(key, key.target);
  const rim = new THREE.DirectionalLight('#9d8cff', 1.2); rim.position.set(6, 6, -6); sc.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: .55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: '#b5534f', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.y = .02; rug.receiveShadow = true; sc.add(rug);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.85, 48), new THREE.MeshStandardMaterial({ color: '#e9c46a', roughness: 1 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; sc.add(ring);
  const tree = buildFurn({ id: 'tree', x: 0, u: 'h1' }); tree.group.position.set(2.2, 0, -3.6); sc.add(tree.group);
  const lamp = buildFurn({ id: 'lamp', x: 0, u: 'h2' }); lamp.group.position.set(-6.5, 0, -2.8); sc.add(lamp.group); lamp.lights.forEach(l => { l.light.intensity = 30; l.mat.emissiveIntensity = 1.5; });
  const bed = buildFurn({ id: 'bedc', x: 0, u: 'h3' }); bed.group.position.set(-4.6, 0, -1.6); sc.add(bed.group);
  const yarn = buildFurn({ id: 'yarn', x: 0, u: 'h4' }); yarn.group.position.set(1.0, 0, -.6); sc.add(yarn.group);
  const cats = [
    { c: { id: 'h1', color: 'white', pattern: 'mitt', eyes: 'blue', seed: 1, age: 500 }, pose: 'sleep', pos: [-2.9, .62, 0], face: 1 },
    { c: { id: 'h2', color: 'orange', pattern: 'tabby', eyes: 'amber', seed: 2, age: 500 }, pose: 'walk', pos: [0, 0, 1.2], face: 1 },
    { c: { id: 'h3', color: 'black', pattern: 'tuxedo', eyes: 'green', seed: 3, age: 500 }, pose: 'sit', pos: [4.4, 6.2, -2.1], face: -1 },
  ].map(d => { const o = buildCat(d.c); o.root.position.set(...d.pos); sc.add(o.root); return { ...d, o }; });
  const cam = new THREE.PerspectiveCamera(30, 2.3, .1, 100);
  function size() { const w = host.clientWidth || 480; const h = Math.round(w / 2.3); r.setSize(w, h, false); el.style.width = '100%'; el.style.height = 'auto'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  let last = performance.now();
  (function loop(now) {
    if (intro && intro.style.display === 'none') { r.dispose(); return; }
    const dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now;
    const a = Math.sin(t * .15) * .4; cam.position.set(Math.sin(a) * 22, 8, Math.cos(a) * 22); cam.lookAt(.4, 3.6, -1);
    const walker = cats[1]; const wx = 1.2 + Math.sin(t * .45) * 2.4; walker.face = Math.cos(t * .45) >= 0 ? 1 : -1; walker.o.root.position.set(wx, 0, 2.6);
    for (const d of cats) d.o.update(dt, { pose: d.pose, face: d.face, t: t + d.c.seed, dark: .3 });
    tree.update(t, {}); yarn.update(t, {});
    r.render(sc, cam); requestAnimationFrame(loop);
  })(last);
}
