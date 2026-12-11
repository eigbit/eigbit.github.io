// ===== 3D 公共工具 =====
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const WALL_Z = -5.5;           // 后墙
export const X = x => (x - 192) / 10; // 逻辑像素 → 世界坐标
export const Y = h => h / 10;
export const LX = X => X * 10 + 192;

const matCache = new Map();
export function mat(color, o = {}) {
  o = { ...o }; delete o.cast; delete o.seg; delete o.seg2;
  const k = color + JSON.stringify(o);
  if (matCache.has(k)) return matCache.get(k);
  const m = o.physical ? new THREE.MeshPhysicalMaterial({ color, roughness: .8, ...o, physical: undefined })
                       : new THREE.MeshStandardMaterial({ color, roughness: .78, metalness: 0, ...o });
  matCache.set(k, m); return m;
}
const geoCache = new Map();
export function rbGeo(w, h, d, r = .12, seg = 3) {
  const k = [w, h, d, r, seg].map(v => +(+v).toFixed(3)).join('|');
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)));
  return geoCache.get(k);
}
// 圆角盒：x,y,z 为底面中心（y 为底部）
export function rb(parent, w, h, d, color, x = 0, y = 0, z = 0, r = .12, o = {}) {
  const m = new THREE.Mesh(rbGeo(w, h, d, r), typeof color === 'object' && color.isMaterial ? color : mat(color, o));
  m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = true;
  parent.add(m); return m;
}
export function cyl(parent, rt, rb_, h, color, x = 0, y = 0, z = 0, seg = 20, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb_, h, seg), typeof color === 'object' && color.isMaterial ? color : mat(color, o));
  m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = true; parent.add(m); return m;
}
export function sph(parent, r, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 18, o.seg2 || 14), typeof color === 'object' && color.isMaterial ? color : mat(color, o));
  m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; parent.add(m); return m;
}
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.userData = { canvas: c, g }; return t;
}
export function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l * k))); return '#' + c.getHexString(); }
export function rand(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const emoCache = new Map();
export function emojiTex(e) {
  if (emoCache.has(e)) return emoCache.get(e);
  const t = canvasTex(128, 128, (g) => {
    g.fillStyle = 'rgba(30,22,40,.82)'; g.beginPath(); g.arc(64, 58, 50, 0, 7); g.fill();
    g.beginPath(); g.moveTo(52, 100); g.lineTo(64, 122); g.lineTo(76, 100); g.fill();
    g.strokeStyle = 'rgba(255,226,180,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(64, 58, 50, 0, 7); g.stroke();
    g.font = '60px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 62);
  });
  emoCache.set(e, t); return t;
}
