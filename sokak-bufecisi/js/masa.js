/* Masa, sandalye ve arka salon modelleri. Ölçüler büfenin yerel eksenindedir: z sıfırı tezgâh, −z cadde, +z geçit */
import * as THREE from 'three';
import { masaKur } from './esya.js';
import { neon } from './gorunum.js';
import { tabloMat } from './evesya.js';
import { Batch, MAT, canvasTex } from './build.js';
import { MASA } from './biz.js';
import { salonTavan, bosAlt, bosUst, ustAlan } from './ust.js';

import { BACK, REAR, FACE, DOOR } from './ust.js';
export { BACK, REAR, FACE, DOOR };
/* oturma yerleri: [x, z, oturma yüksekliği]; oturan masanın ortasına bakar */
export const SEATS = { masa2: [[-.62, 0, .45], [.62, 0, .45]], masa4: [[-.3, -.64, .45], [.3, -.64, .45], [-.3, .64, .45], [.3, .64, .45]], tabure: [[-.5, 0, .68], [.5, 0, .68]], loca: [[-.3, -.64, .47], [.3, -.64, .47], [-.3, .64, .47], [.3, .64, .47]] };
export const HALF = { masa2: [.86, .4], masa4: [.62, .85], tabure: [.72, .34], loca: [.68, .95] }, TOP = { masa2: [.33, .33, .76], masa4: [.56, .37, .76], tabure: [.28, .28, 1.02], loca: [.58, .36, .76] };
export const half = (k, r) => (r % 2 ? [HALF[k][1], HALF[k][0]] : HALF[k]);
export const spin = (x, z, r) => [[x, z], [z, -x], [-x, -z], [-z, x]][r & 3];
/* salonun arka sınırı: 0 yok, 1 apartman altı, 2 kış bahçesi */
export const salonEnd = (lv) => [BACK, REAR, 11.42][lv || 0];

/* masa: tek grup, en çok dört çizim */
/* kd: kondisyon. Eskidikçe rengi solar, üst tablasında çizik ve leke görünür */
export function buildTable(k, kd = 100) {
  const g = new THREE.Group(), B = new Batch(1e6, { paint: 'wood' }); B.f = null; const [a, b, h] = TOP[k], W = kd > 90 ? 0xc08a55 : kd > 70 ? 0xb98552 : kd > 45 ? 0xa3764c : 0x8a6a4c;
  masaKur(B, k, a, b, h, W, SEATS[k], kd);
  if (kd <= 70) { const n = kd > 45 ? 4 : 9; for (let i = 0; i < n; i++) { const q = Math.sin(i * 12.9 + kd) * 43758.5, r1 = q - Math.floor(q), r2 = (q * 7.3) % 1, X = (r1 - .5) * a * 1.5, Z = (Math.abs(r2) - .5) * b * 1.4, l = .04 + r1 * .1; k === 'tabure' && Math.hypot(X, Z) > a * .75 ? 0 : B.box('flat', X - l, h, Z - .004, X + l, h + .0015, Z + .004, i % 3 ? 0xd9c3a0 : 0x5a4028, 'd'); } if (kd <= 45 && k !== 'tabure') B.box('flat', a - .1, h - .036, -b - .001, a + .001, h + .001, -b + .07, 0x4a3524); }
  B.flush(g, MAT); return g;
}
/* boş tabak, bardak ve peçete */
export function buildDirt(k) {
  const g = new THREE.Group(), B = new Batch(1e6), h = TOP[k][2]; B.f = null; SEATS[k].forEach(([x, z], i) => { const X = x * .42 + (SEATS[k].length > 2 ? (i % 2 ? .06 : -.06) : 0), Z = z * .34; B.cyl('paint', X, h, h + .012, Z, .07, .1, 0xf4f1ea, 16); B.cyl('paint', X + .02, h + .012, h + .02, Z - .01, .03, .02, 0x9a4a22, 7); B.box('paint', X - .1, h, Z + .05, X - .03, h + .02, Z + .12, 0xe8dcc0); B.cyl('paint', X + .1, h, h + .09, Z - .07, .026, .032, 0xc8d6da, 10); }); B.flush(g, MAT); g.traverse((o) => { o.castShadow = false; }); return g;
}
const PL = new Map(); const plaque = (n, st) => { const k = n + st; if (!PL.has(k)) PL.set(k, new THREE.MeshStandardMaterial({ roughness: .7, emissive: 0x2a2a2a, map: canvasTex(128, 96, (c) => { c.fillStyle = { bos: '#2f7a43', dolu: '#c47a12', kirli: '#a81f1c' }[st]; c.fillRect(0, 0, 128, 96); c.fillStyle = '#fff8e9'; c.fillRect(8, 8, 112, 60); c.fillStyle = '#2a1710'; c.font = '800 56px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 42); }) })); return PL.get(k); };
let plG = null; /* masa numarası: rengi masanın durumunu gösterir (yeşil boş, sarı dolu, kırmızı kirli) */
export function buildPlaque(k) { plG = plG || new THREE.PlaneGeometry(.13, .1); const g = new THREE.Group(); for (const s of [0, 1]) { const m = new THREE.Mesh(plG, plaque(1, 'bos')); m.rotation.y = s * Math.PI; m.position.z = s ? -.006 : .006; g.add(m); } g.position.set(0, TOP[k][2] + .05, 0); g.userData.set = (n, st) => { const m = plaque(n, st); for (const q of g.children) q.material = m; }; return g; }

/* arka salon. Zemin ve duvar mutfaktaki seçime uyar */
export function buildSalon(w, lv, look, col, kat) {
  const g = new THREE.Group(); if (!lv) return g; const B = new Batch(1e6), x1 = 2.7 + w, Z = REAR, W = 0xd6c19a, R = 0x7c1f1b, [a, b] = DOOR; B.f = null;
  const [fm, fc] = [['dama', 0xffffff], ['wood', 0xc79a6a], ['stone', 0x77797e]][look.floor || 0], [wm, wc] = [['sva', W], ['tile', 0x9cc3d4], ['brick', 0xffffff]][look.wall || 0], E = salonEnd(lv);
  B.box(fm, -2.7, 0, BACK, x1, .03, E, fc, 'd'); B.box(wm, -2.7, 0, BACK, -2.58, 2.75, Z, wc); B.box(wm, x1 - .12, 0, BACK, x1, 2.75, Z, wc); kat ? salonTavan(B, x1, Z, W) : B.box('sva', -2.7, 2.75, BACK, x1, 2.86, Z, W); B.box('plaster', -2.87, 0, BACK, -2.7, 2.75, Z, col); B.box('stone', -2.9, 0, BACK, -2.87, .62, Z, 0xcfc4b2); if (w) B.box(wm, 2.7, 0, BACK, x1, 2.75, BACK + .02, wc);
  for (const X of [-2.58, x1 - .145]) B.box('wood', X, .03, BACK + .02, X + .025, .95, Z - .1, 0x7a4a2c); const xs = []; for (let x = kat ? -.5 : -1.6; x < x1 - .6; x += 1.9) if (!kat || x < .3 || x > 2.2) xs.push(x);
  const lz = kat ? 7.9 : 7.1; for (const x of xs) { B.cyl('iron', x, 2.25, 2.75, lz, .008, .008, 0x222222, 5); B.cyl('paint', x, 2.1, 2.27, lz, .17, .05, R, 14); B.cyl('lit', x, 2.09, 2.11, lz, .1, .1, 0xfff0cc, 10); }
  if (!kat) [0, 1, 2].forEach((i) => { B.box('wood', -2.575, 1.45, 5.95 + i * .85, -2.55, 1.95, 6.45 + i * .85, 0x5a3a22); const z0 = 6.0 + i * .85, z1 = z0 + .4, x = -2.548, U = [.5, 0, .5][i], V = [0, 0, .5][i]; B.quad('tablo', [[x, 1.5, z1], [x, 1.5, z0], [x, 1.9, z0], [x, 1.9, z1]], [[U, V], [U + .5, V], [U + .5, V + .5], [U, V + .5]], 0xffffff); });
  /* cam cephe: kapı boşluğunun iki yanı parapet ve cam */
  const front = (z, top) => { const P = (p, q) => { if (q - p < .1) return; B.box('paint', p, 0, z - .1, q, .55, z, R); B.box('stone', p, .55, z - .14, q, .6, z + .04, 0xe4dccb); B.box('glass', p, .6, z - .06, q, top, z - .045, 0xffffff); for (let x = p; x <= q + .01; x += Math.max(.6, (q - p) / Math.max(1, Math.round((q - p) / 1.1)))) B.box('sva', Math.min(x, q - .06), .55, z - .1, Math.min(x, q - .06) + .06, top, z, W); }; P(-2.7, a); P(b, x1); for (const X of [a - .06, b]) B.box('paint', X, 0, z - .12, X + .06, 2.2, z + .02, R); B.box('paint', a - .06, 2.2, z - .12, b + .06, 2.28, z + .02, R); B.box('glass', a, 2.28, z - .06, b, top, z - .045, 0xffffff); };
  if (lv === 1) { front(Z, 2.5); B.box('sva', -2.7, 2.5, Z - .12, x1, 2.86, Z, W); } else {
    front(E, 2.4); B.box('sva', -2.7, 2.4, E - .12, x1, 2.52, E, W); B.box('sva', -2.7, 2.6, Z - .12, x1, 2.86, Z + .02, W); for (const X of [-2.7, x1 - .1]) { B.box('paint', X, 0, Z, X + .1, .55, E, R); B.box('glass', X + .04, .55, Z, X + .055, 2.45, E, 0xffffff); for (const z of [Z, (Z + E) / 2, E - .06]) B.box('sva', X, .55, z, X + .1, 2.5, z + .06, W); }
    B.quad('glass', [[-2.7, 2.52, E], [x1, 2.52, E], [x1, 2.8, Z], [-2.7, 2.8, Z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); const n = Math.round((x1 + 2.7) / 1.1); for (let i = 0; i <= n; i++) { const x = Math.min(x1 - .05, -2.7 + (x1 + 2.7) / n * i); B.quad('paint', [[x, 2.53, E], [x + .05, 2.53, E], [x + .05, 2.81, Z], [x, 2.81, Z]], [[0, 0], [1, 0], [1, 1], [0, 1]], W); B.quad('paint', [[x + .05, 2.5, E], [x, 2.5, E], [x, 2.78, Z], [x + .05, 2.78, Z]], [[0, 0], [1, 0], [1, 1], [0, 1]], W); }
  }
  B.box('paint', -2.6, 2.78, Z, x1 - .1, 3.4, Z + .1, R); B.box('lamp', (a + b) / 2 - .14, 2.32, E, (a + b) / 2 + .14, 2.42, E + .13, 0xfff1d4);
  B.flush(g, Object.assign({}, MAT, { tablo: tabloMat() }), { glass: 1, lit: 1, lamp: 1 }); { const m = neon('Afiyet olsun', '#ff6a4a', 2.3); m.position.set(x1 - .15, 2.0, 7.3); m.rotation.y = -Math.PI / 2; g.add(m); } g.traverse((o) => { o.castShadow = false; }); return g;
}
export function salonBoxes(w, lv) { if (!lv) return []; const E = salonEnd(lv), x1 = 2.7 + w, L = [[-2.9, BACK, -2.55, E], [x1 - .15, BACK, x1 + .05, E], [-2.9, E - .14, DOOR[0], E + .02], [DOOR[1], E - .14, x1 + .05, E + .02]]; return L; }
/* havalandırma kanalı ve ek tezgâh */
export function buildExtra(w, hava, depo) {
  const g = new THREE.Group(), B = new Batch(1e6); B.f = null; if (hava) { B.box('metal', -2.5, 2.42, 3.7, -2.1, 2.7, 5.36, 0xb9bdc0); B.box('metal', -2.5, 2.44, 4.9, .7, 2.68, 5.3, 0xb9bdc0); for (let i = 0; i < 4; i++) B.box('iron', -1.7 + i * .55, 2.43, 5.0, -1.35 + i * .55, 2.44, 5.2, 0x3a3f42); } if (hava > 1) { B.cyl('metal', -2.3, 1.99, 2.42, 1.35, .17, .17, 0xc6cacd, 14); B.cyl('iron', -2.3, 2.36, 2.42, 1.35, .22, .22, 0x5a6064, 14); B.box('metal', -.35, 2.36, 4.86, .25, 2.7, 5.34, 0x8f979a); B.cyl('iron', -.05, 2.35, 2.37, 5.1, .2, .2, 0x2c3033, 14); }
  if (depo) { const [a, b, c, d] = depoBox(w); B.box('metal', a + .03, .1, b + .03, c - .02, .85, d - .03, 0xb9bdc0); B.box('stone', a, .85, b, c, .9, d, 0xf3eee4); const n = Math.round((d - b) / .6); for (let i = 0; i < n; i++) { const z = b + .06 + i * (d - b - .06) / n; w ? B.box('iron', c - .02, .18, z, c - .008, .8, z + (d - b) / n - .1, 0xd4d8db) : B.box('iron', a + .018, .18, z, a + .03, .8, z + (d - b) / n - .1, 0xd4d8db); B.box('paint', (a + c) / 2 - .17, .9, z + .06, (a + c) / 2 + .17, 1.1, z + .4, [0xc9b48c, 0xb8d0d8, 0xd9c8a0][i % 3]); } }
  B.flush(g, MAT); g.traverse((o) => { o.castShadow = false; }); return g;
}
export const depoBox = (w) => (w ? [2.76, .3, 3.32, 2.2] : [1.99, 4.06, 2.57, 5.36]);
/* masa konabilen alanlar: kaldırımın yola yakın yarısı, geniş dükkânda cephe önü, salon */
export function zones(w, lv, kat = 0) { const L = [[-4.7, -5.38, 3.1 + w, -3.68]]; if (w > 3) L.push([4.15, -2.6, 2.65 + w, -1.0]); if (lv) L.push([-2.52, BACK + .05, 2.52 + w, salonEnd(lv) - .18]); return L.concat(ustAlan(w, kat)); } // beşinci sayı 1 ise üst kat
export const RAF2 = [2.02, BACK, 2.62, BACK + .42]; // salondaki teslim kenarı
export const keep = (lv, w = 0, kat = 0, u = 0, kor = 0) => (u ? bosUst(w, kat) : lv ? [[DOOR[0] - .12, BACK, DOOR[1] + .12, salonEnd(lv)], RAF2, ...bosAlt(kat, kor)] : []); // kapıdan kapıya boş kalan yol
export const seatsOf = (S) => S.tabs.reduce((a, t) => a + MASA[t.k].s, 0);
