/* Ortak model yardımcıları: küçük parçaları malzemeye göre tek parçaya birleştirir, telefonda çizim sayısı düşük kalır */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
export const PI = Math.PI;
export const mal = (c, r = .5, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const isik = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
export const ekle = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (s) m.scale.set(...s); p.add(m); return m; };
export const kutu = (w, h, d, r = .01, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), sil = (a, b, h, n = 14, acik = false) => new THREE.CylinderGeometry(a, b, h, n, 1, acik), torna = (P, n = 24) => new THREE.LatheGeometry(P.map((p) => new THREE.Vector2(...p)), n);
export const boru = (P, r, n = 14, m = 6, kap = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), kap), n, r, m, kap), kure = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
export function birlestir(o, golge = true) {
  o.updateMatrixWorld(true); const iv = o.matrixWorld.clone().invert(), G = new Map(), g = new THREE.Group(); o.traverse((m) => { if (!m.isMesh) return; let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const k in q.attributes) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); q.applyMatrix4(iv.clone().multiply(m.matrixWorld)); (G.get(m.material) || G.set(m.material, []).get(m.material)).push(q); });
  for (const [mat, L] of G) { const m = new THREE.Mesh(mergeGeometries(L), mat); m.castShadow = golge && !mat.isMeshBasicMaterial; m.receiveShadow = !mat.isMeshBasicMaterial; g.add(m); L.forEach((q) => q.dispose()); } o.traverse((m) => m.isMesh && m.geometry.dispose()); return g;
}
export const at = (o) => { o.removeFromParent(); o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); const L = Array.isArray(m.material) ? m.material : [m.material]; for (const q of L) { q.map && q.map.dispose(); q.dispose(); } } }); };
