/* Dünden kalan yemek: gün sonunda tepside ve tabaklarda duran ürün yerinde kalır. Bir gece geçince bayatlar, 2,5 günde küflenir.
   S.bay = [{ y: 'p' tabak | 't' tepsi, i: tabak sırası, uy: kaçıncı gece, h: konduğu saat, t: tabaktaki yemek ya da id: tepsideki ürün }] */
import * as THREE from 'three';
export const KUF = 2.5;
/* 0 taze, 1 bayat, 2 küflü */
export const hal = (S, b) => { const g = S.uy - b.uy; return g < 1 ? 0 : g + (S.h - b.h) / 24 >= KUF - 1e-6 ? 2 : 1; };
export const SIFAT = ['Dünkü', 'Bayat', 'Küflü'];
/* bozuk kayıt oyunu durdurmasın */
export function oku(L, MENU, GOODS) {
  const sayi = (v) => (Number.isFinite(v) ? v : 0), dolu = new Set(); let tep = 0; return (Array.isArray(L) ? L : []).filter((b) => { if (!b || typeof b !== 'object') return false; if (b.y === 't') return !!GOODS[b.id] && tep++ < 4; if (b.y !== 'p' || ![0, 1, 2].includes(b.i) || dolu.has(b.i) || !b.t || !Array.isArray(b.t.ings)) return false; const v = Object.values(MENU).some((m) => m.b === b.t.bread && m.i.join() === b.t.ings.join()); if (v) dolu.add(b.i); return v; })
    .map((b) => ({ y: b.y, uy: sayi(b.uy), h: sayi(b.h), ...(b.y === 't' ? { id: b.id } : { i: b.i, t: { bread: b.t.bread, ings: b.t.ings.slice() } }) }));
}
const mats = new Map(), eski = (m, k) => { const a = m.uuid + k; if (!mats.has(a)) { const q = m.clone(); if (q.color) q.color.lerp(new THREE.Color(k > 1 ? 0x5d6248 : 0x8a7048), k > 1 ? .5 : .5).multiplyScalar(k > 1 ? .8 : .78); if (q.roughness !== undefined) q.roughness = 1; if (q.emissive) q.emissiveIntensity = 0; mats.set(a, q); } return mats.get(a); };
const TUY = [0x8fa58c, 0x5f7d62, 0xd9ded2, 0x3f5648]; let tG = null; const tM = [];
/* modeli eskitir: bayatta renk solar ve kurur, küfte yüzeyde tüylü öbekler çıkar */
export function eskit(o, k, tohum = 1) {
  if (!k) return o; o.traverse((m) => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map((q) => eski(q, k)) : eski(m.material, k); }); if (k < 2) return o;
  tG = tG || new THREE.IcosahedronGeometry(1, 2); const kap = new THREE.Group(); o.updateMatrixWorld(true); const kutu = new THREE.Box3().setFromObject(o), c = kutu.getCenter(new THREE.Vector3()), s = kutu.getSize(new THREE.Vector3()), R = new THREE.Raycaster(), yon = new THREE.Vector3(0, -1, 0), ters = o.matrixWorld.clone().invert(), L = [[], [], [], []], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), O = [];
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + tohum * 1.7, r = .12 + (i % 3) * .13; O.push([Math.cos(a) * r, Math.sin(a) * r]); } // öbek merkezleri
  for (let i = 0; i < 90; i++) { const [ox, oz] = O[i % 5], a = i * 2.4, r = Math.sqrt((i / 5 | 0) / 18) * .13, k2 = 1 - (i / 5 | 0) / 24; R.set(new THREE.Vector3(c.x + (ox + Math.cos(a) * r) * s.x, kutu.max.y + .05, c.z + (oz + Math.sin(a) * r) * s.z), yon); const h = R.intersectObject(o, true)[0]; if (!h) continue; const e = (.0022 + ((i * 13 + tohum) % 5) * .0005) * (1.1 + k2); L[r > .1 ? 2 : (i + tohum) % 4].push(M.clone().compose(h.point.applyMatrix4(ters), Q, new THREE.Vector3(e, e * .6, e))); }
  L.forEach((q, j) => { if (!q.length) return; const m = new THREE.InstancedMesh(tG, tM[j] || (tM[j] = new THREE.MeshStandardMaterial({ color: TUY[j], roughness: 1 })), q.length); q.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; kap.add(m); });
  o.add(kap); return o;
}
