/* Sokak müzisyeni: Ihlamur Geçidi'nde bağlama çalar. Çağrılmaz, konuşmaz; yanına yaklaştıkça sesi duyulur */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { lat, rb, cy } from './esya.js';
export const YER = { x: -12.2, z: -5.95 };
const PI = Math.PI;
const topla = (L) => { const G = []; for (const [q, x, y, z, k, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]] of L) { const a = q.index ? q.toNonIndexed() : q.clone(), n = a.attributes.position.count, c = new THREE.Color(k), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); a.setAttribute('color', new THREE.BufferAttribute(C, 3)); a.deleteAttribute('uv'); a.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s))); G.push(a); } const m = new THREE.Mesh(mergeGeometries(G), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m; };
/* bağlama: x ekseni boyunca sap, +z göğüs (kapak) yüzü */
export function baglama() {
  const L = [], tek = new THREE.SphereGeometry(1, 22, 14, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), p = tek.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i); p.setY(i, p.getY(i) * (X > 0 ? 1 - X * X * .55 : 1)); } tek.computeVertexNormals();
  L.push([tek, 0, 0, 0, 0x8a4a20, 0, 0, 0, [.21, .135, .15]]); const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, X = Math.cos(a); s.lineTo(X * .21, Math.sin(a) * .135 * (X > 0 ? 1 - X * X * .55 : 1)); } L.push([new THREE.ShapeGeometry(s), 0, 0, .001, 0xd9ab6a]);
  L.push([rb(.62, .032, .028, .008, 2), .46, 0, -.008, 0x5a2e16]); L.push([rb(.13, .036, .026, .006, 1), .82, 0, -.022, 0x3a1c0e, 0, .25]); for (let i = 0; i < 12; i++) L.push([rb(.003, .034, .004, .001, 1), .22 + i * .042, 0, .008, 0xe8dcc0]);
  for (let i = 0; i < 3; i++) L.push([rb(.92, .0016, .0016, .0004, 1), .36, (i - 1) * .009, .013, 0xe8e8e8]); for (let i = 0; i < 6; i++) L.push([cy(.005, .008, .05, 6), .78 + (i >> 1) * .035, i % 2 ? .034 : -.034, -.02, 0x1c100a]); L.push([rb(.008, .05, .014, .002, 1), -.1, 0, .007, 0x2a160c]); L.push([new THREE.CircleGeometry(.012, 12), .08, 0, .0025, 0x120a06]);
  return topla(L);
}
/* önünde açık duran saz kılıfı, içinde bozukluk; yanında küçük tabure değil, mukavva yazı */
function kilif() {
  const L = [[rb(1.05, .07, .34, .03, 2), 0, .04, 0, 0x1c1a1e], [rb(.98, .012, .28, .02, 2), 0, .076, 0, 0x7a1f26], [rb(1.05, .34, .05, .03, 2), 0, .23, -.2, 0x1c1a1e, -.22], [rb(.98, .28, .012, .02, 2), 0, .23, -.172, 0x7a1f26, -.22]];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .03 * Math.sqrt(i); L.push([cy(.013, .013, .003, 10), Math.cos(a) * r * 2.4 + .05, .084 + i % 3 * .002, Math.sin(a) * r * .8, i % 3 ? 0xd8b45a : 0xc4c8cc]); } for (let i = 0; i < 4; i++) L.push([rb(.13, .003, .062, .001, 1), -.2 + i * .13, .086, (i % 2 - .5) * .1, [0x9ab88a, 0xd8a878, 0xa8a0c8, 0xc8988a][i], .04, i * 1.3]);
  return topla(L);
}
/* kendi ezgilerimiz: [yarım ses, süre (sekizlik)], karar sesi re. null = sus */
const E = [
  { t: .23, bas: [0, 0, 7, 0], n: [[0, 2], [2, 1], [3, 1], [5, 2], [3, 1], [2, 1], [3, 2], [2, 1], [0, 1], [2, 2], [null, 2], [5, 2], [7, 1], [8, 1], [7, 2], [5, 1], [3, 1], [5, 1], [3, 1], [2, 1], [3, 1], [0, 4], [7, 2], [10, 1], [8, 1], [7, 2], [5, 2], [8, 1], [7, 1], [5, 1], [3, 1], [5, 3], [null, 1], [3, 1], [5, 1], [3, 1], [2, 1], [3, 2], [2, 1], [0, 1], [2, 1], [3, 1], [2, 1], [-2, 1], [0, 4]] },
  { t: .165, bas: [0, 7, 0, 7], n: [[7, 2], [7, 2], [8, 2], [7, 3], [5, 2], [7, 2], [5, 2], [4, 3], [4, 2], [5, 2], [7, 2], [5, 1], [4, 1], [1, 1], [4, 2], [1, 2], [1, 2], [0, 3], [0, 2], [1, 2], [4, 2], [5, 3], [7, 2], [8, 2], [10, 2], [8, 1], [7, 1], [5, 1], [7, 2], [5, 2], [4, 1], [5, 1], [4, 3], [1, 2], [4, 1], [1, 1], [0, 2], [0, 3]] },
  { t: .3, bas: [0, 5, 3, 0], n: [[12, 3], [10, 1], [8, 2], [7, 2], [8, 1], [10, 1], [8, 1], [7, 1], [5, 4], [7, 3], [8, 1], [7, 2], [5, 2], [3, 1], [5, 1], [3, 1], [2, 1], [3, 4], [5, 2], [3, 1], [2, 1], [0, 2], [2, 2], [3, 1], [2, 1], [0, 1], [-2, 1], [0, 4], [null, 2]] },
];
export function createMuzisyen(scene, people, AU, yap) { // yap(): hazır karakter ya da null
  const p = yap(); if (!p) return { up() {} }; p.mode = 'saz'; p.g.position.set(YER.x, .14, YER.z); p.ry = .12; p.g.rotation.y = .12; scene.add(p.g); people.push(p);
  const b = baglama(); b.position.set(-.06, 1.09, .235); b.rotation.set(.06, .1, .34); p.g.add(b); const k = kilif(); k.position.set(YER.x + .1, .14, YER.z + .78); k.rotation.y = .12; scene.add(k);
  let e = 0, i = 0, v = 0; // v: ses düzeyi 0..1, 13 m'de başlar, 2 m'de tam
  return { p, get v() { return v; }, up(dt, w, yaw, sus) { const dx = YER.x - w.x, dz = YER.z - w.z, d = Math.hypot(dx, dz), h = sus ? 0 : Math.max(0, Math.min(1, (13 - d) / 11)); v += (h * h - v) * Math.min(1, dt * 2.5); if (v < .004) { v = h ? v : 0; if (!h) i = 0; } const pan = d < .5 ? 0 : (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d * .7; AU.saz(v, pan, () => { const q = E[e], n = q.n[i], bas = i % 4 === 0 ? q.bas[(i >> 2) % 4] : null; if (++i >= q.n.length) { i = 0; e = (e + 1) % E.length; return [n[0], n[1] * q.t + 1.1, bas]; } return [n[0], n[1] * q.t, bas]; }); } };
}
