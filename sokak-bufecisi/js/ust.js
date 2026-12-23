/* Koridor, merdiven, üst kat ve balkon. Yerel eksen büfeninkidir (z sıfırı tezgâh, −z cadde, +z geçit), y sıfırı kaldırım kotu.
   Kademe: 1 koridor + merdiven + üst hol, 2 caddeye bakan üst salon, 3 balkon */
import { tabloMat } from './evesya.js';
import { bitki, tekne, cicekKoy } from './cevre.js';
import * as THREE from 'three';
import { yuvar, yumak, Batch, MAT, canvasTex } from './build.js';

export const BACK = 5.5, REAR = 9.22, FACE = -.78; // mutfağın arka duvarı; apartmanın arka ve ön cephesi (büfe bu iki düzlemin arasındadır)
export const disari = (d) => (d.u ? d.z < FACE : d.z < BACK); // kaldırım ya da balkon
export const DOOR = [.9, 1.95]; // mutfak, salon ve üst kat kapıları aynı hizada

export const UST = 3.59, TAVAN = 6.3, KAT_Y = 1.9; // üst kat zemini, tavanı; bu kottan yukarısı üst kat sayılır
export const XA = -4.85, BALKON = FACE - 1.72, xb = (w) => 3.35 + w, orta = (w) => (w > 3 ? 2.2 : w ? 1 : 0); // orta: balkon kapısının ortası
const S0 = .65, S1 = -1.6, Z0 = 5.52, Z1 = 6.5, Z2 = 8.18, RISE = (UST - .03) / 18; // L merdiven: 9 basamak, sahanlık, 7 basamak
const HX = 0; // döşeme boşluğunun doğu kenarı

/* basamağın üstünde mi, orada zemin kaç metre */
export const merdiven = (x, z, y) => x > -2.7 && z > Z0 - .15 && ((z < Z1 && x < S0 && (x < HX || y < KAT_Y)) || (x < S1 + .02 && z < Z2));
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), basamak = (x, z) => .03 + RISE * (z < Z1 ? cl((S0 - x) / .25 + .5, 0, 10) : cl((z - Z1) / .24 + 10.5, 10, 18));
/* üst katın zemini: üstünde değilse null */
export function zemin(x, z, y, w, kat) { if (!kat) return null; if (merdiven(x, z, y)) return basamak(x, z); return y > KAT_Y && x > XA && x < xb(w) && z < REAR && z > (kat > 2 ? BALKON : FACE) ? UST : null; }
export const katman = (x, z, y, kat) => (!kat ? 0 : merdiven(x, z, y) ? 2 : y > KAT_Y ? 1 : 0);

/* çarpışma kutuları. alt: zemin kattaki ekler, mer: basamaktayken, ust: üst katta */
export function kutular(w, kat, kor) {
  if (!kat) return { alt: kor ? [[.53, 7.42, .65, REAR - .1]] : [], mer: [], ust: [] }; const X = xb(w), m = orta(w), L = [[XA, REAR - .16, X, REAR + .1], [XA - .1, FACE, XA + .13, REAR], [X - .13, FACE, X + .1, REAR], [S1, Z1 - .03, HX + .08, Z1 + .07], [HX - .02, BACK, HX + .08, Z1 + .07], [S1, Z1, S1 + .1, Z2], [-2.68, BACK, -2.58, Z2], [X - .5, BACK + .05, X - .12, 5.95]];
  if (kat < 2) L.push([XA, 5.36, X, Z0]); else { L.push([XA, 5.36, DOOR[0], Z0], [DOOR[1], 5.36, X, Z0], [XA + .12, FACE + .1, XA + .5, FACE + .55], [X - .5, FACE + .1, X - .12, FACE + .55]); if (kat < 3) L.push([XA, FACE - .1, X, FACE + .16]); else L.push([XA, FACE - .02, m - .5, FACE + .16], [m + .5, FACE - .02, X, FACE + .16], [XA, BALKON - .1, X, BALKON + .08], [XA + .3, BALKON, XA + .48, FACE], [X - .48, BALKON, X - .3, FACE]); }
  return { alt: [[-2.7, Z1 - .03, S0 - .03, Z1 + .06], [-2.7, Z1, S1 + .08, Z2 + .08], [.53, 7.42, .65, REAR - .1]], mer: [[-2.75, 5.3, .88, Z0], [S1 + .05, Z1 - .03, S0 - .03, Z1 + .06], [S1, Z1, S1 + .1, Z2], [-2.9, 5.3, -2.55, REAR]], ust: L };
}
/* masa konmayan yerler (zemin kat ve üst kat) */
export const bosAlt = (kat, kor) => (!kat && kor ? [[.5, 7.4, .95, REAR], [-.1, 6.55, .95, 7.42]] : kat ? [[-2.7, BACK, .95, Z1 + .1], [-2.7, Z1, S1 + .12, Z2 + .1], [-.1, Z1, .95, 7.42], [.5, 7.4, .95, REAR]] : []);
export const bosUst = (w, kat) => { const m = orta(w), L = [[-2.72, BACK, .12, Z1 + .12], [-2.72, Z1, S1 + .14, REAR], [-3.5, Z2, -1.1, REAR], [DOOR[0] - .12, BACK - .7, DOOR[1] + .12, 6.7]]; if (kat > 1) L.push([m - .6, FACE, m + .6, .35]); if (kat > 2) L.push([m - .6, FACE - .85, m + .6, FACE]); return L; };
export function ustAlan(w, kat) { const X = xb(w), L = []; if (kat) L.push([XA + .16, Z0 + .05, -2.8, REAR - .2, 1], [S1 + .16, Z0 + .05, X - .16, REAR - .2, 1]); if (kat > 1) L.push([XA + .16, FACE + .2, X - .16, 5.32, 1]); if (kat > 2) L.push([XA + .52, BALKON + .12, X - .52, FACE - .06, 1]); return L; }

/* ---------- yürüyüş ağı: her durak [x, z]. Üst kat tek zincirdir: köşe, merdiven başı, hol, ön salon, balkon ---------- */
const AYAK = [1.25, 6.0], SAHA = [-2.1, 6.0], BAS = [-2.1, 8.62];
const zincir = (w) => { const m = orta(w); return [[-3.3, 8.62], BAS, [-1.05, 8.62], [1.42, 6.75], [1.42, 4.85], [m, .1], [m, FACE - .5]]; }, GIR = [0, 1, 2, 4, 6], CIK = [0, 1, 3, 5, 6];
const yer = (x, z) => (z < FACE ? 4 : z < BACK - .02 ? 3 : x < -2.65 ? 0 : 2);
const ara = (w, a, b) => { const M = zincir(w), L = []; if (a < b) for (let i = CIK[a]; i <= GIR[b]; i++) L.push(M[i]); else if (a > b) for (let i = GIR[a]; i >= CIK[b]; i--) L.push(M[i]); return L; };
export const ustYol = (w, ax, az, x, z) => [...ara(w, yer(ax, az), yer(x, z)), [x, z]];
/* üst kattan ya da basamaktan aşağı: merdivenin ayağında biter */
export const inis = (w, ax, az, ay) => (merdiven(ax, az, ay) ? (az > Z1 ? [SAHA, AYAK] : [AYAK]) : [...ara(w, yer(ax, az), 1), BAS, SAHA, AYAK]);
/* basamaktan ya da merdivenin ayağından yukarı */
export const cikis = (w, ax, az, ay, x, z) => [...(merdiven(ax, az, ay) ? (az > Z1 ? [] : [SAHA]) : [AYAK, SAHA]), BAS, ...ara(w, 1, yer(x, z)), [x, z]];
/* koridordaki bölmenin arkasındaki küçük salon: yalnız aralıktan girilir */
export const bolme = (kat, x, z) => !!kat && x < .55 && z > Z1 && z < REAR; export const ARALIK = [[1.12, 6.98], [.28, 6.98]];

/* ---------- modeller ---------- */
const W = 0xd6c19a, R = 0x7c1f1b, I = 0x2b2f33, OD = 0x7a4a2c, TAS = 0xe4dccb;
const doku = (look) => [[['dama', 0xffffff], ['wood', 0xc79a6a], ['stone', 0x77797e]][look.floor || 0], [['sva', W], ['tile', 0x9cc3d4], ['brick', 0xffffff]][look.wall || 0]];
let levM = null; const levha = () => (levM = levM || new THREE.MeshStandardMaterial({ roughness: .6, emissive: 0x333333, map: canvasTex(256, 96, (c) => { c.fillStyle = '#8a2824'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#f0d9a0'; c.lineWidth = 4; c.strokeRect(6, 6, 244, 84); c.fillStyle = '#fff3d8'; c.font = '800 44px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ÜST KAT', 108, 52); c.beginPath(); c.moveTo(212, 26); c.lineTo(236, 60); c.lineTo(188, 60); c.fill(); }) }));
const egik = (B, x0, y0, z0, x1, y1, z1, t, h, c, m = 'wood') => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), l = d.length(); const M = new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()), new THREE.Vector3(1, 1, 1)); B.geo(m, new THREE.BoxGeometry(l, h, t), M, c); };

/* salon tavanı: merdiven boşluğu açık kalır */
export function salonTavan(B, x1, Z, c) { for (const [a, b, p, q] of [[HX, BACK, x1, Z1], [S1 + .08, Z1, x1, Z2 + .06], [-2.7, Z2 + .06, x1, Z]]) B.box('paint', a, 2.75, b, p, 2.86, q, c); B.box('paint', -2.7, 2.75, BACK, HX, 2.86, Z0, c); }
/* zemin kat: koridor bölmesi ve merdiven */
export function buildMerdiven(w, look) {
  const g = new THREE.Group(), B = new Batch(1e6), [[fm, fc], [wm, wc]] = doku(look); B.f = null; const h = (i) => .03 + RISE * i, zi = Z1 - .03;
  for (let i = 1; i < 10; i++) { const x = S0 - i * .25; B.box('paint', x, 0, Z0, x + .25, h(i) - .04, zi, 0xd6cab6, 'd'); B.box('wood', x, h(i) - .04, Z0, x + .275, h(i), zi + .02, 0xa9744a); }
  B.box('paint', -2.58, 0, Z0, S1, h(10) - .04, Z1, 0xd6cab6, 'd'); B.box('wood', -2.58, h(10) - .04, Z0, S1 + .025, h(10), Z1, 0xa9744a);
  for (let i = 11; i < 18; i++) { const z = Z1 + (i - 11) * .24; B.box('paint', -2.58, h(10) - .3, z, S1, h(i) - .04, z + .24, 0xd6cab6, 'd'); B.box('wood', -2.58, h(i) - .04, z - .025, S1, h(i), z + .24, 0xa9744a); }
  B.box(wm, S1, 0, Z1, S1 + .08, 2.75, Z2 + .06, wc); B.box(wm, -2.58, 0, Z2, S1, 2.75, Z2 + .06, wc); B.box('wood', S1 + .08, .03, Z1, S1 + .1, .95, Z2 + .08, OD); // ikinci kolun altı kapalı depo
  B.box('wood', S1 + .1, .03, 7.0, S1 + .12, 1.75, 7.7, 0x8a5a36); B.box('metal', S1 + .12, .92, 7.6, S1 + .15, .98, 7.64, 0xd0c090);
  /* döşeme boşluğunun iç yüzleri */
  B.box('sva', HX, 2.75, Z0, HX + .06, UST - .03, Z1, W); B.box('sva', S1 + .08, 2.75, Z1, HX + .06, UST - .03, Z1 + .06, W); B.box('sva', S1, 2.75, Z1, S1 + .08, UST - .03, Z2, W); B.box('sva', -2.7, 2.75, BACK, -2.58, UST - .03, Z2 + .06, W); B.box('sva', -2.7, 2.75, BACK, HX, UST - .03, Z0, W); B.box(wm, -2.58, 0, BACK, S0, 2.75, Z0, wc);
  /* küpeşte */
  const n0 = h(0) + .92; for (let i = 1; i < 10; i++) { const x = S0 - i * .25 + .13; if (h(i) + .9 < 2.75) B.box('iron', x - .01, h(i), zi - .02, x + .01, h(i) + .9, zi, I); } egik(B, S0 - .02, n0 + .1, zi - .01, S0 - 2.12, n0 + .1 + RISE * 8.5, zi - .01, .06, .05, OD); B.box('wood', S0 - .03, .03, zi - .06, S0 + .05, 1.12, zi + .02, OD); B.box('wood', S0 - .045, 1.12, zi - .075, S0 + .065, 1.16, zi + .035, 0x9a6a40);
  egik(B, -2.53, h(10) + .95, Z1 + .1, -2.53, h(18) + .92, Z2 - .05, .05, .05, OD);
  B.flush(g, MAT, { glass: 1, lit: 1 }); const m = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), levha()); m.position.set(S0 + .03, 2.5, 6.0); m.rotation.y = Math.PI / 2; g.add(m); g.traverse((o) => { o.castShadow = false; }); return g;
}
/* mutfak kapısından geçide giden camlı koridor: merdivenden önce tek başına da yaptırılır */
export function buildKoridor() {
  const g = new THREE.Group(), B = new Batch(1e6); B.f = null;
  /* koridor bölmesi: ahşap etek, cam, üst kiriş; mutfak kapısından geçide giden yol açık kalır */
  B.box('wood', .56, .03, 7.45, .62, .95, REAR - .1, OD); B.box('glass', .585, .95, 7.45, .6, 2.12, REAR - .1, 0xffffff); B.box('wood', .55, .93, 7.45, .63, .97, REAR - .1, 0x9a6a40); B.box('wood', .55, 2.1, 7.45, .63, 2.18, REAR - .1, OD); for (const z of [7.42, 8.25, REAR - .16]) B.box('wood', .55, .03, z, .63, 2.18, z + .06, OD);
  B.box('cloth', 1.02, .031, BACK + .12, 1.83, .037, REAR - .25, 0x7d2a26); for (const x of [1.05, 1.78]) B.box('cloth', x, .037, BACK + .12, x + .02, .039, REAR - .25, 0xd8b878); // yolluk
  for (const z of [6.1, 8.0]) { B.box('iron', 1.38, 2.6, z - .05, 1.48, 2.75, z + .05, I); B.cyl('lit', 1.43, 2.46, 2.6, z, .1, .06, 0xfff0cc, 12); }
  B.flush(g, MAT, { glass: 1, lit: 1 }); g.traverse((o) => { o.castShadow = false; }); return g;
}
/* pencereli duvar: [x0..x1], z0..z1 kalınlık; delik: [a, b, alt, üst, tür] (0 pencere, 1 kapı boşluğu, 2 fransız kapı) */
function duvar(B, m, c, x0, x1, z0, z1, y0, y1, D) { let x = x0; for (const [a, b, s, h] of D) { B.box(m, x, y0, z0, a, y1, z1, c, 'ud'); if (s > y0 + .01) B.box(m, a, y0, z0, b, s, z1, c, 'd'); B.box(m, a, h, z0, b, y1, z1, c, 'u'); x = b; } B.box(m, x, y0, z0, x1, y1, z1, c, 'ud'); }
function dograma(B, a, b, s, h, z, out, t) { // t: 0 pencere, 1 sabit fransız kapı, 2 açık balkon kapısı
  const q = (x0, y0, x1, y1) => B.box('sva', x0, y0, z - .035, x1, y1, z + .035, W), k = .06; q(a, s, a + k, h); q(b - k, s, b, h); q(a, h - k, b, h); if (!t) { q(a, s, b, s + k); q((a + b) / 2 - .03, s, (a + b) / 2 + .03, h); q(a, h - .5, b, h - .46); B.box('glass', a, s, z - .006, b, h, z + .006, 0xffffff); B.box('stone', a - .08, s - .07, Math.min(z, z + out * .22), b + .08, s, Math.max(z, z + out * .22), TAS); return; }
  const m = (a + b) / 2; for (const x of [m - .5, m + .44]) q(x, s, x + k, h); q(a, s, m - .5, s + .3); q(m + .5, s, b, s + .3); B.box('glass', a, s, z - .006, m - .5, h, z + .006, 0xffffff); B.box('glass', m + .5, s, z - .006, b, h, z + .006, 0xffffff);
  if (t === 1) { q(m - .5, s, m + .5, s + .3); B.box('glass', m - .5, s, z - .006, m + .5, h, z + .006, 0xffffff); for (let x = m - .95; x < m + .96; x += .19) B.box('iron', x - .01, s, z + out * .2 - .01, x + .01, s + 1, z + out * .2 + .01, I); B.box('iron', m - .97, s + .98, z + out * .2 - .02, m + .97, s + 1.02, z + out * .2 + .02, I); }
  else for (const e of [m - .5, m + .47]) { B.box('sva', e, s + .02, z + .06, e + .03, h - .06, z + .5, W); B.box('glass', e + (e < m ? .031 : -.004), s + .35, z + .12, e + (e < m ? .034 : -.001), h - .16, z + .44, 0xffffff); } // içeri açık kanatlar
}
const parmak = (B, x0, z0, x1, z1, y, ah = OD) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / .16)), X = x1 > x0 ? 0 : .03, Z = z1 > z0 ? 0 : .03; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; B.box('iron', x - .01, y, z - .01, x + .01, y + .95, z + .01, I); } B.box('wood', x0 - X - .001, y + .95, z0 - Z - .001, x1 + X + .001, y + 1, z1 + Z + .001, ah); B.box('iron', x0 - X * .4, y + .07, z0 - Z * .4, x1 + X * .4, y + .1, z1 + Z * .4, I); };
const saksi = (B, x, y, z, s = 1) => bitki(B, x, y, z, s);

export function buildUst(w, kat, look, col) {
  const g = new THREE.Group(); if (!kat) return g; const B = new Batch(1e6), X = xb(w), XI = XA + .12, XJ = X - .12, zf = kat > 1 ? FACE : 5.4, [[fm, fc], [wm, wc]] = doku(look), m = orta(w); B.f = null;
  /* döşeme: merdiven boşluğu dışında tam kat */
  for (const [a, b, p, q] of [[XA, FACE, X, Z0], [XA, Z0, -2.6, REAR], [HX, Z0, X, Z1], [S1, Z1, X, Z2], [-2.6, Z2, X, REAR]]) { B.box('concrete', a, 3.46, b, p, 3.56, q, 0xe2dccf); const z0 = Math.max(b, zf); if (z0 < q) B.box(fm, a, 3.56, z0, p, UST, q, fc, 'd'); }
  B.box('sva', XA, TAVAN, zf, X, TAVAN + .06, REAR, W); // tavan
  /* yan duvarlar ve ahşap etek */
  for (const [a, b, e] of [[XA, XI, XI], [XJ, X, XJ - .02]]) { B.box(wm, a, UST - .03, zf, b, TAVAN, REAR, wc); B.box('wood', e, UST, zf + .1, e + .02, UST + .9, REAR - .1, OD); }
  const etek = (x0, x1, z0, z1) => { if (x1 - x0 > .1) { B.box('wood', x0, UST, z0, x1, UST + .78, z1, OD); B.box('wood', x0, UST + .78, z0 - .01, x1, UST + .81, z1 + .01, 0x9a6a40); } }; etek(XI, XJ, REAR - .18, REAR - .155); etek(XI, DOOR[0] - .07, Z0, Z0 + .02); etek(DOOR[1] + .07, XJ, Z0, Z0 + .02); if (kat > 1) { etek(XI, m - .97, FACE + .155, FACE + .18); etek(m + .97, XJ, FACE + .155, FACE + .18); etek(XI, DOOR[0] - .07, 5.38, 5.4); etek(DOOR[1] + .07, XJ, 5.38, 5.4); }
  /* pencereler */
  const dizi = (n, kapi) => { const L = [], e = X - XA, wd = 1.25; for (let i = 0; i < n; i++) { const c = XA + e * (i + .5) / n; if (kapi && Math.abs(c - m) < 1.75) continue; L.push([c - wd / 2, c + wd / 2, UST + .85, UST + 2.32]); } if (kapi) L.push([m - .97, m + .97, UST, UST + 2.32, 1]); return L.sort((a, b) => a[0] - b[0]); };
  const cephe = (z, out, D) => { const z0 = out > 0 ? z - .12 : z, zi = out > 0 ? z - .16 : z + .12; duvar(B, 'plaster', col, XA, X, z0, z0 + .12, 3.46, 6.56, D); duvar(B, wm, wc, XI, XJ, zi, zi + .04, UST, TAVAN, D); for (const [a, b, s, h, k] of D) dograma(B, a, b, s, h, z - out * .08, out, k ? (kat > 2 ? 2 : 1) : 0); };
  cephe(REAR, 1, dizi(Math.round((X - XA) / 2.5))); if (kat > 1) cephe(FACE, -1, dizi(Math.round((X - XA) / 2.3), 1));
  /* hol ile ön salon arasındaki duvar */
  if (kat > 1) { duvar(B, wm, wc, XI, XJ, 5.4, Z0, UST, TAVAN, [[DOOR[0], DOOR[1], UST, UST + 2.2]]); for (const z of [5.38, Z0]) { for (const x of [DOOR[0] - .07, DOOR[1]]) B.box('wood', x, UST, z, x + .07, UST + 2.27, z + .02, OD); B.box('wood', DOOR[0], UST + 2.2, z, DOOR[1], UST + 2.27, z + .02, OD); } }
  else { B.box(wm, XI, UST, 5.4, XJ, TAVAN, Z0, wc); B.box('wood', DOOR[0], UST, Z0, DOOR[1], UST + 2.15, Z0 + .04, 0x8a5a36); B.box('wood', DOOR[0] + .12, UST + .2, Z0 + .04, DOOR[1] - .12, UST + .95, Z0 + .055, OD); B.box('wood', DOOR[0] + .12, UST + 1.15, Z0 + .04, DOOR[1] - .12, UST + 2.0, Z0 + .055, OD); B.box('metal', DOOR[1] - .1, UST + 1, Z0 + .04, DOOR[1] - .05, UST + 1.1, Z0 + .1, 0xd0c090); }
  /* merdiven boşluğunun korkuluğu */
  parmak(B, S1 + .05, Z1 + .03, HX + .03, Z1 + .03, UST); parmak(B, HX + .03, Z0 + .02, HX + .03, Z1 + .03, UST); parmak(B, S1 + .05, Z1 + .03, S1 + .05, Z2, UST); parmak(B, -2.63, Z0 + .02, -2.63, Z2, UST);
  /* sarkıt lambalar, tablolar, saksılar */
  const isik = (x, z) => { B.cyl('iron', x, 5.75, TAVAN, z, .008, .008, 0x222222, 5); B.cyl('paint', x, 5.6, 5.77, z, .19, .05, R, 14); B.cyl('lit', x, 5.59, 5.61, z, .11, .11, 0xfff0cc, 10); }, n = Math.round((XJ - XI) / 2.4);
  for (let i = 0; i < n; i++) { const x = XI + (XJ - XI) * (i + .5) / n; if (x > -1) isik(x, 7.6); if (kat > 1) for (const z of [.9, 3.6]) isik(x, z); } isik(-3.7, 7.2);
  const tablo = (x, z, i, s = .5) => { const [a, b] = x < 0 ? [x, x + .025] : [x - .025, x]; const k = .035, w = s / 2, y0 = UST + 1.35, y1 = UST + 1.95; for (const [p, q, u, v] of [[-w, y0, w, y0 + k], [-w, y1 - k, w, y1], [-w, y0 + k, -w + k, y1 - k], [w - k, y0 + k, w, y1 - k]]) B.box('wood', a, q, z + p, b, v, z + u, 0x8a6038); const e = x < 0 ? a + .014 : b - .014, d = x < 0 ? 1 : -1, r = (w - .03) * d, U = i % 2 / 2, V = i >> 1 & 1 ? 0 : .5, m = (1 - Math.min(1, s / .6)) * .25; B.quad('tablo', [[e, y0 + .03, z + r], [e, y0 + .03, z - r], [e, y1 - .03, z - r], [e, y1 - .03, z + r]], [[U + m, V], [U + .5 - m, V], [U + .5 - m, V + .5], [U + m, V + .5]], 0xffffff); };
  [6.4, 7.4, 8.3].forEach((z, i) => { tablo(XI, z, i); tablo(XJ, z, i + 2); }); if (kat > 1) [.6, 1.8, 3.0, 4.2].forEach((z, i) => { tablo(XI, z, i, .7); tablo(XJ, z, i + 1, .7); }); saksi(B, X - .32, UST, 5.76); if (kat > 1) { saksi(B, XA + .32, UST, FACE + .36); saksi(B, X - .32, UST, FACE + .36); }
  if (kat > 2) { // balkon: ince döşeme, kiriş, konsollar, korkuluk, çiçeklik ve ışık dizisi
    const a = XA + .35, b = X - .35, z = BALKON; B.box('concrete', a, 3.545, z, b, UST - .02, FACE, 0xddd8cc); B.box('tile', a + .1, UST - .02, z + .1, b - .1, UST - .008, FACE, 0xb9a68c, 'd'); B.box('concrete', a - .02, 3.4, z - .02, b + .02, UST + .03, z + .1, TAS); for (const x of [a - .02, b - .08]) B.box('concrete', x, 3.4, z, x + .1, UST + .03, FACE, TAS);
    parmak(B, a + .05, z + .04, b - .05, z + .04, UST); for (const x of [a + .05, b - .05]) parmak(B, x, z + .04, x, FACE - .02, UST);
    const k = Math.round((b - a) / 1.7); for (let i = 0; i < k; i++) { const x = a + (b - a) * (i + .5) / k; tekne(B, x - .4, x + .4, UST + .62, z - .2, z + .01, .18); for (let j = 0; j < 4; j++) B.geo('yaprak', yumak(.15, 5), new THREE.Matrix4().makeTranslation(x - .28 + j * .19, UST + .87, z - .1), [0xd4e4b4, 0xe8eccc, 0xb8cc9a][(i + j) % 3]); for (let j = 0; j < 7; j++) cicekKoy(B, x - .34 + j * .11, UST + .92 + (j % 3) * .05, z - .1 - (j % 2) * .13, .06, [0xe0485c, 0xf09ab4, 0xf4cc4a][(i + j) % 3], j); }
    for (const x of [a + .05, b - .05]) { B.box('iron', x - .02, UST, z + .02, x + .02, UST + 2.3, z + .06, I); egik(B, x, UST + 2.28, z + .04, x, UST + 2.42, FACE, .02, .02, I, 'iron'); } const N = Math.round((b - a) / .42); for (let i = 0; i <= N; i++) { const t = i / N, y = UST + 2.27 - Math.sin(t * Math.PI) * .22, x = a + .05 + (b - a - .1) * t; if (i) { const p = (i - 1) / N; egik(B, a + .05 + (b - a - .1) * p, UST + 2.27 - Math.sin(p * Math.PI) * .22, z + .04, x, y, z + .04, .012, .012, 0x1c1c1c, 'iron'); } B.geo('lamp', new THREE.SphereGeometry(.035, 8, 6), new THREE.Matrix4().makeTranslation(x, y - .05, z + .04), 0xffe2a8); }
    for (const x of [m - 1.25, m + 1.25]) { B.box('iron', x - .05, UST + 1.75, FACE - .06, x + .05, UST + 1.85, FACE, I); B.cyl('lamp', x, UST + 1.66, UST + 1.92, FACE - .12, .05, .07, 0xfff1d4, 10); }
  }
  B.flush(g, Object.assign({}, MAT, { tablo: tabloMat() }), { glass: 1, lit: 1, lamp: 1, tile: 1, tablo: 1 }); return g;
}
/* bakan ve bakılan ayrı kattaysa çizilir mi: basamaktan ve boşluktan görünenler ile cadde tarafı açık kalır. true: gizle */
export function gizli(ax, az, ay, bx, bz, by, m) {
  const u = ay > 2.9, v = by > 2.2, S = az > BACK - .1 && az < REAR && ax < 2.4 && ax > -2.8;
  if (u && v) { const A = az > 5.45, B = bz > 5.45; if (A === B) return false; const X = ax + (bx - ax) * (5.45 - az) / (bz - az); return X < DOOR[0] - m || X > DOOR[1] + m; }
  if (u === v) return null; if (u) return az > 5.45 ? !(S && bz > BACK && ax < .8) : bz > FACE - .3; // yukarıdan aşağı
  return az > FACE - .6 ? !(S && by < 4) : bz > FACE ? az > -9 : false; // aşağıdan yukarı
}
