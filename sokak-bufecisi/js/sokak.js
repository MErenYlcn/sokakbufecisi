/* Sokağın planı: halka yol, iki bölümlü iç blok, araç ve yaya yolları, doku atlasları. Kuzey = -z (haritada yukarı) */
import * as THREE from 'three';
import { MAT, canvasTex, rng } from './build.js';

/* halka yolun merkezi (0, CZ). Sol yarı kurulur, sağ yarı onun yarım tur dönmüşüdür: sol üst kol batıya, sağ alt kol doğuya çıkar */
export const CZ = -2.5, IX = 34, IZ = 18.5, OX = 42.6, OZ = 27.1, RI = 3, RA = 2.5, RO = 4, WALK = 3.7;
export const HOUSE_Z = -7, FRONT_Z = 11, BX = 30; // ev cephesi, dükkân cephesi, iç bloğun yarı eni
/* yan mahalleler (Çınarlı batıda, Yalı doğuda): kolların ucundaki cadde ve sonundaki çapraz yol. u: merkezden dışa (eksi), v: kolun yönünde */
export const U1 = -64.4, U2 = -73, VB0 = 60, VB1 = 68.6, UE = -100, VE = 92, VU = -108.6, UB = -76.5, UR = -60.7;
const hyp = Math.hypot;
export function road(x, z) {
  const f = x > 0 ? -1 : 1, u = x * f, v = (z - CZ) * f;
  if (u > -IX && Math.abs(v) < IZ) return u < -(IX - RI) && Math.abs(v) > IZ - RI && hyp(u + IX - RI, Math.abs(v) - IZ + RI) > RI;
  if (u < U1) return u > U2 ? v > -OZ && v < VB1 : u > VU && ((v > VB0 && v < VB1) || (u < UE && v >= VB1 && v < VE)); // kolun sonundaki cadde ve çapraz yol
  if (v < -OZ || v > OZ) return false;
  if (u < -OX) return v < -IZ || (u > -OX - RA && v < -IZ + RA && hyp(u + OX + RA, v + IZ - RA) > RA);
  return !(u < -OX + RO && v > OZ - RO && hyp(u + OX - RO, v - OZ + RO) > RO);
}
/* görünmeyen sokağı çizme: iç blok kuzey ve güney caddeyi birbirinden tamamen ayırır */
export const sees = (x, z) => { const c = Math.abs(z - CZ) > 15 ? 34 : -6; /* cadde boyunca karşı mahalle de görünür */ return { n: z < -16.5 || Math.abs(x) > 17, s: z > -16.8 || Math.abs(x) > 17, w: x < c, e: x > -c }; };

/* ---------- araç yolları: yarıçaplı köşeleri olan çizgi, yarım metrede bir örneklenir ---------- */
function path(P, closed) {
  const o = [], n = P.length, line = (a, b) => { const l = hyp(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / .5)); for (let i = 0; i < k; i++) o.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); };
  const cut = P.map(([x, z, r], i) => { if (!r) return [[x, z], [x, z], null]; const a = P[(i + n - 1) % n], b = P[(i + 1) % n], d = (q) => { const l = hyp(q[0] - x, q[1] - z); return [(q[0] - x) / l, (q[1] - z) / l]; }, u = d(a), v = d(b); return [[x + u[0] * r, z + u[1] * r], [x + v[0] * r, z + v[1] * r], [x + (u[0] + v[0]) * r, z + (u[1] + v[1]) * r, r]]; });
  for (let i = 0; i < n; i++) { const [p, q, c] = cut[i]; if (c) { const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]); let da = Math.atan2(q[1] - c[1], q[0] - c[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); const k = Math.max(4, Math.round(c[2] * 1.571 / .5)); for (let j = 0; j < k; j++) { const a = a0 + da * j / k; o.push([c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2]]); } } if (i < n - 1 || closed) line(q, cut[(i + 1) % n][0]); else o.push(q); }
  const m = o.length, S = [0]; for (let i = 1; i < m + (closed ? 1 : 0); i++) S.push(S[i - 1] + hyp(o[i % m][0] - o[i - 1][0], o[i % m][1] - o[i - 1][1]));
  const len = S[S.length - 1], at = (s) => { if (closed) s = ((s % len) + len) % len; else s = Math.max(0, Math.min(len - .001, s)); let a = 0, b = S.length - 1; while (b - a > 1) { const h = (a + b) >> 1; S[h] <= s ? a = h : b = h; } const p = o[a % m], q = o[(a + 1) % m], t = (s - S[a]) / (S[a + 1] - S[a] || 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  return { len, closed, at };
}
const N1 = -22.6, N2 = -25.7, S1 = 17.6, S2 = 20.7, X1 = 35.6, X2 = 38.7, IN = [[-101.8, 87], [-101.8, 64.3, 3], [-66, 64.3, 3], [-66, N1, 3], [-X2, N1, 3], [-X2, S2, 4], [70, S2, 4], [70, -64.6, 3], [106.8, -64.6, 3], [106.8, -92]];
/* sağdan akan trafik: kollardan girip çıkan iki yol, iki yönde dönen iki halka */
export const CARS = [path(IN), path([[X1, S1, 3], [-X1, S1, 3], [-X1, N1, 3], [X1, N1, 3]], true), path(IN.map(([x, z, r]) => [-x, 2 * CZ - z, r])), path([[-X2, S2, 4], [X2, S2, 4], [X2, N2, 4], [-X2, N2, 4]], true)];
/* yaya yolları: loop değilse uçta geri döner */
export const WALKS = [{ loop: true, p: [[-32, 13], [32, 13], [32, -4.4], [-32, -4.4]] }, { p: [[-43.5, 26.7], [40, 26.7]] }, { loop: true, p: [[-32, 13], [32, 13], [32, -19], [-32, -19]] }, { p: [[-43.5, -30.9], [43.5, -30.9]] }, { p: [[-44, -15.5], [-44, 26]] }, { p: [[44, 10.5], [44, -31]] },
  /* yan mahalleler: b 'w' batı, 'e' doğu */
  { b: 'e', loop: true, p: [[80.4, -3], [86, -9.6], [93, -8.2], [99.8, -5], [99.4, 1.4], [92, 7.4], [85.6, 3.4]] },
  { b: 'w', p: [[-74.9, -28], [-74.9, 55.4]] }, { b: 'w', p: [[-62.4, -18], [-62.4, 67.5]] }, { b: 'w', loop: true, p: [[-79, -13.5], [-79, 8], [-106, 8], [-106, -13.5]] }, { b: 'w', p: [[-36, 3.7], [-62, 3.7]] },
  { b: 'e', p: [[74.9, 23], [74.9, -60.4]] }, { b: 'e', p: [[62.4, 13], [62.4, -72.5]] }, { b: 'e', loop: true, p: [[79, 8.5], [79, -13], [101, -13], [101, 8.5]] }, { b: 'e', p: [[36, -12.3], [62, -12.3]] }];
/* park yerleri: tür, renk, x, z, çeyrek dönüş (0 doğuya, 1 kuzeye, 2 batıya, 3 güneye bakar) */
export const PARK = [['taxi', 0xd9a420, -14.2, 23.3, 0], ['hatch', 0x7a1f22, 3.2, 23.3, 0], ['ticari', 0xe6e4dc, 24, 23.3, 0], ['sedan', 0x34495e, 10, -28.3, 2], ['hatch', 0xc2c5c7, -17, -28.3, 2], ['sedan', 0x51604a, -41.3, 4.5, 3], ['ticari', 0x3c5a4a, 41.3, -9, 1],
  /* yan mahallelerin caddesi: dış kaldırıma yanaşmış araçlar */
  ...[[-1, [[-13.4, 'hatch', 0x8d9296], [-7.6, 'sedan', 0x23272c], [13.6, 'hatch', 0xe9e7e0], [19.2, 'ticari', 0xd6d8d8], [33.6, 'sedan', 0x6b1f24], [39.2, 'hatch', 0x2f4a66], [50.4, 'sedan', 0xb4b6b4]]], [1, [[-12.6, 'sedan', 0xe6e4de], [-1.6, 'hatch', 0x5a5f58], [13.8, 'ticari', 0x9aa0a2], [19.4, 'sedan', 0x1f3a34], [34, 'hatch', 0xb03028], [44.8, 'sedan', 0x7c7f82], [50.6, 'hatch', 0xdcdad2]]]].flatMap(([s, L]) => L.map(([v, t, c]) => [t, c, 71.95 * s, CZ - v * s, s < 0 ? 3 : 1, s < 0 ? 'w' : 'e']))];

/* ---------- atlaslar ---------- */
/* lekeler: 4x4 göz (8-10 duvar yazısı, 11 yırtık afişler, 12 rutubet, 13 klima akıntısı, 14 çıkartmalar, 15 dökülmüş sıva). 0 çatlak, 1 yama, 2 yağ, 3 mazgal, 4 rögar, 5 kir geçişi, 6 duvar akıntısı, 7 yaprak ve toz */
function decals() {
  return canvasTex(1024, 1024, (c) => {
    const R = rng(909), T = (i, f) => { c.save(); c.translate((i % 4) * 256, (i >> 2) * 256); c.beginPath(); c.rect(2, 2, 252, 252); c.clip(); f(); c.restore(); };
    const crack = (x, y, a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < l; i++) { a += R.r(-.55, .55); x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x, y); if (w > 1.2 && R() < .16) { c.stroke(); crack(x, y, a + R.p([-1, 1]) * R.r(.6, 1.2), l * .45 | 0, w * .6); c.lineWidth = w; c.beginPath(); c.moveTo(x, y); } } c.stroke(); };
    T(0, () => { c.strokeStyle = 'rgba(12,12,13,.8)'; crack(14, 128, 0, 27, 3); crack(110, 120, 1.4, 12, 2); });
    T(1, () => { c.fillStyle = 'rgba(44,45,48,.5)'; c.beginPath(); c.roundRect(16, 22, 224, 210, 7); c.fill(); for (let i = 0; i < 900; i++) { c.fillStyle = R() < .5 ? 'rgba(110,110,112,.22)' : 'rgba(0,0,0,.25)'; c.fillRect(R.r(18, 236), R.r(24, 228), 2, 2); } c.strokeStyle = 'rgba(16,16,18,.6)'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.roundRect(16, 22, 224, 210, 7); c.stroke(); });
    T(2, () => { for (let i = 0; i < 9; i++) { const x = R.r(90, 166), y = R.r(90, 166), r = R.r(24, 74), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(8,8,10,.42)'); g.addColorStop(1, 'rgba(8,8,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
    T(3, () => { c.fillStyle = '#4b4d4e'; c.fillRect(4, 40, 248, 176); c.fillStyle = '#0b0b0c'; for (let i = 0; i < 11; i++) c.fillRect(18 + i * 20.5, 56, 11, 144); c.strokeStyle = '#6d7072'; c.lineWidth = 5; c.strokeRect(7, 43, 242, 170); });
    T(4, () => { c.fillStyle = '#4a4a49'; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.fill(); c.strokeStyle = '#2a2a2b'; c.lineWidth = 7; c.stroke(); c.lineWidth = 4; for (let r = 24; r < 104; r += 20) { c.setLineDash([12, 8]); c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } c.setLineDash([]); c.fillStyle = '#6a6a68'; c.font = '800 28px sans-serif'; c.textAlign = 'center'; c.fillText('SU', 128, 138); });
    T(5, () => { const g = c.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(46,38,28,.62)'); g.addColorStop(.35, 'rgba(46,38,28,.28)'); g.addColorStop(1, 'rgba(46,38,28,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 240; i++) { const y = 256 - Math.pow(R(), 2) * 200; c.fillStyle = R() < .5 ? 'rgba(60,48,34,.28)' : 'rgba(150,132,104,.24)'; c.beginPath(); c.ellipse(R.r(0, 256), y, R.r(1, 6), R.r(1, 3), 0, 0, 7); c.fill(); } });
    T(6, () => { for (let i = 0; i < 46; i++) { const x = R.r(0, 256), h = R.r(40, 240), w = R.r(3, 18), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(38,32,26,.26)'); g.addColorStop(1, 'rgba(38,32,26,0)'); c.fillStyle = g; c.fillRect(x, 0, w, h); } });
    const yazi = (i, s, a, b, rot) => T(i, () => { c.translate(128, 128); c.rotate(rot); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px "Baloo 2",sans-serif'; c.globalAlpha = .82; c.lineWidth = 17; c.strokeStyle = '#15161c'; c.strokeText(s, 0, 8, 214); c.lineWidth = 6; c.strokeStyle = '#e4e0d4'; c.strokeText(s, 0, 8, 214); const g = c.createLinearGradient(0, -40, 0, 50); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillText(s, 0, 8, 214); c.globalAlpha = .6; c.fillStyle = b; for (let k = 0; k < 7; k++) { const x = R.r(-90, 90); c.fillRect(x, 34, 2.5, R.r(8, 40)); } c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(0,0,0,${R.r(.1, .5)})`; c.beginPath(); c.arc(R.r(-128, 128), R.r(-128, 128), R.r(.5, 4), 0, 7); c.fill(); } });
    yazi(8, 'KEDİ', '#ff7a9a', '#a02a58', -.08); yazi(9, 'GECE', '#6ad0e0', '#1f5f8a', .05); yazi(10, 'ŞEHİR', '#f4c23a', '#c0541e', -.05);
    T(11, () => { const A = [['#d9cfae', 'KONSER'], ['#c9d6cf', 'NAKLİYAT'], ['#e2c45a', 'KİRALIK'], ['#d6a79c', 'TİYATRO'], ['#e4dfd0', 'KURS'], ['#b9c4d6', 'KAYIP']]; A.forEach(([b, s], i) => { c.save(); c.translate(48 + (i % 3) * 78 + R.r(-6, 6), 66 + (i / 3 | 0) * 116 + R.r(-8, 8)); c.rotate(R.r(-.09, .09)); c.fillStyle = b; c.fillRect(-36, -50, 72, 100); c.fillStyle = '#2a211a'; c.font = '800 17px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText(s, 0, -28, 64); c.fillStyle = 'rgba(40,30,24,.5)'; for (let y = -14; y < 40; y += 9) c.fillRect(-28, y, R.r(30, 56), 3); c.globalCompositeOperation = 'destination-out'; c.beginPath(); const e = R.r(8, 26); c.moveTo(36, 50); c.lineTo(36 - e, 50); c.lineTo(30, 24); c.lineTo(36, 10); c.fill(); c.restore(); }); });
    T(12, () => { for (let i = 0; i < 26; i++) { const x = R.r(50, 206), y = R.r(70, 206), r = R.r(16, 50), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(34,40,28,.2)'); g.addColorStop(1, 'rgba(34,40,28,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
    T(13, () => { for (let i = 0; i < 16; i++) { const x = 128 + (R() - R()) * 60, h = R.r(90, 250), w = R.r(3, 16), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(56,40,26,.36)'); g.addColorStop(1, 'rgba(56,40,26,0)'); c.fillStyle = g; c.fillRect(x, 0, w, h); } });
    T(14, () => { for (let i = 0; i < 16; i++) { c.save(); c.translate(R.r(30, 226), R.r(30, 226)); c.rotate(R.r(-.5, .5)); c.fillStyle = R.p(['#d8d2c2', '#c2503c', '#3c6ea0', '#d8b03a', '#5a8a54', '#2a2a30']); const w = R.r(12, 26), h = R.r(10, 20); c.fillRect(-w, -h / 2, w * 2, h); c.fillStyle = 'rgba(20,18,16,.6)'; c.fillRect(-w + 4, -2, w * 1.4, 3); c.restore(); } });
    T(15, () => { const P = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = R.r(56, 108); return [128 + Math.cos(a) * r, 128 + Math.sin(a) * r * .8]; }); const y = (k, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](128 + (x - 128) * k, 128 + (z - 128) * k)); c.fill(); }; y(1, 'rgba(236,226,206,.7)'); c.save(); c.clip(); y(.94, '#7d5240'); c.strokeStyle = '#a99a88'; c.lineWidth = 4; for (let r = 0; r < 14; r++) { c.beginPath(); c.moveTo(0, r * 19); c.lineTo(256, r * 19); c.stroke(); for (let q = 0; q < 7; q++) { c.beginPath(); c.moveTo(q * 44 + (r % 2) * 22, r * 19); c.lineTo(q * 44 + (r % 2) * 22, r * 19 + 19); c.stroke(); } } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(30,20,14,.2)'; c.beginPath(); c.arc(R.r(20, 236), R.r(20, 236), R.r(2, 12), 0, 7); c.fill(); } c.restore(); });
    T(7, () => { for (let i = 0; i < 90; i++) { const a = R() * 6.3, r = Math.pow(R(), .8) * 116; c.save(); c.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); c.rotate(R() * 6.3); c.fillStyle = R.p(['#8d6a2c', '#a5702b', '#6f7a34', '#b48a3c', '#7b5a34']); c.beginPath(); c.ellipse(0, 0, R.r(4, 8), R.r(2, 3.6), 0, 0, 7); c.fill(); c.restore(); } });
  });
}
/* levhalar: 4x4 göz, son sıra kapı numaraları (her gözde 8 adet) */
function plates() {
  return canvasTex(1024, 1024, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; const T = (i, bg, f) => { c.save(); c.translate((i % 4) * 256, (i >> 2) * 256); c.fillStyle = bg; c.fillRect(0, 0, 256, 256); f(); c.restore(); }, t = (s, x, y, z, f = '#fff', w = 800) => { c.fillStyle = f; c.font = w + ' ' + z + 'px Nunito,sans-serif'; c.fillText(s, x, y, 236); };
    const menu = (i, h, L) => T(i, '#20302a', () => { c.strokeStyle = '#8a5f38'; c.lineWidth = 16; c.strokeRect(4, 4, 248, 248); t(h, 128, 50, 34, '#ffe08a'); L.forEach((s, k) => t(s, 128, 100 + k * 40, 27, '#f2efe4', 700)); });
    menu(0, 'GÜNÜN MENÜSÜ', ['Mercimek çorbası', 'Kuru fasulye', 'Pilav', 'Sütlaç']); menu(1, 'ÇAY OCAĞI', ['Demli çay', 'Ihlamur', 'Türk kahvesi', 'Tavla']); menu(2, 'BUGÜN TAZE', ['Domates', 'Biber', 'Portakal', 'Maydanoz']);
    const street = (i, a, b) => T(i, '#1d4f9c', () => { c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(10, 10, 236, 236); t(a, 128, 100, 50); t(b, 128, 166, 42); }); street(3, 'BÜFE', 'CADDESİ'); street(4, 'IHLAMUR', 'GEÇİDİ');
    const bin = (i, bg, s) => T(i, bg, () => { c.strokeStyle = '#fff'; c.lineWidth = 15; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(128, 98, 48, k * 2.094 + .25, k * 2.094 + 1.75); c.stroke(); } t(s, 128, 206, 40); }); bin(5, '#1f5fa8', 'KÂĞIT'); bin(6, '#d9a213', 'PLASTİK'); bin(7, '#2b7a43', 'CAM');
    T(8, '#8d9296', () => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.fill(); c.strokeStyle = '#c8202a'; c.lineWidth = 24; c.beginPath(); c.arc(128, 128, 102, 0, 7); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 68, 15, 0, 7); c.fill(); c.lineWidth = 17; c.strokeStyle = '#111'; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 92); c.lineTo(128, 140); c.lineTo(104, 190); c.moveTo(128, 140); c.lineTo(152, 190); c.moveTo(98, 124); c.lineTo(128, 98); c.lineTo(158, 124); c.stroke(); });
    T(9, '#efe3c6', () => { c.fillStyle = '#b53a2a'; c.fillRect(0, 0, 256, 92); t('MAHALLE', 128, 34, 40); t('ŞENLİĞİ', 128, 70, 32); t('Cumartesi 14.00', 128, 136, 27, '#33261c'); t('Ihlamur Geçidi', 128, 172, 27, '#33261c'); t('Herkes davetlidir', 128, 216, 23, '#7a5c3a', 700); });
    T(10, '#d7e4dc', () => { t('KAYIP KEDİ', 128, 38, 38, '#8f1d1d'); c.fillStyle = '#c98a44'; c.beginPath(); c.arc(128, 128, 48, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 44, 112); c.lineTo(128 + s * 40, 62); c.lineTo(128 + s * 8, 86); c.fill(); } c.fillStyle = '#222'; for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 17, 122, 6, 0, 7); c.fill(); } t('Adı Tarçın', 128, 214, 30, '#222'); });
    T(11, '#8e9598', () => { for (let y = 0; y < 256; y += 16) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#6c7376'); g.addColorStop(.3, '#aab1b3'); g.addColorStop(.85, '#8f9699'); g.addColorStop(1, '#4b5052'); c.fillStyle = g; c.fillRect(0, y, 256, 16); } });
    for (let i = 0; i < 32; i++) { const x = (i % 16) * 64, y = 768 + (i >> 4) * 128; c.fillStyle = '#1d4f9c'; c.fillRect(x, y, 64, 128); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x + 4, y + 5, 56, 118); c.save(); c.translate(x + 32, y + 64); c.scale(.62, 1.3); t(String(i + 1 + (i > 15 ? 14 : 0)), 0, 4, 62); c.restore(); }
  });
}
/* uzaktaki çevre binaları: tekrar eden pencere dokusu, geceleri birkaç ışık */
function far(e) { return canvasTex(256, 256, (c) => { const R = rng(31); c.fillStyle = e ? '#000' : '#d6d0c6'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const on = R() < .42, X = x * 64 + 17, Y = y * 64 + 14; if (e) { if (on) { c.fillStyle = R.p(['#c98f4a', '#b9803c', '#8fa0a8']); c.fillRect(X, Y, 30, 36); } } else { c.fillStyle = '#b9b2a6'; c.fillRect(0, y * 64 + 60, 256, 4); c.fillStyle = '#efebe3'; c.fillRect(X - 3, Y - 3, 36, 42); c.fillStyle = R.p(['#2c343a', '#39434a', '#58544c']); c.fillRect(X, Y, 30, 36); } } }, { repeat: true }); }
export function streetMats() {
  const S = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .92 }, o));
  MAT.decal = S({ map: decals(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); MAT.plate = S({ map: plates(), roughness: .6 });
  MAT.uzak = S({ map: far(0), emissiveMap: far(1), emissive: 0xffffff, emissiveIntensity: 0 });
  MAT.win.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb * vColor.rgb;'); }; // her pencerenin ışığı ayrı tonda
}
const uvq = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const DUV = (i, n = 1) => { const x = (i % 4) / 4, y = 1 - ((i >> 2) + 1) / 4; return uvq(x + .002, y + .002, x + .248, y + .248); };
export const PUV = (i) => { const x = (i % 4) / 4, y = 1 - ((i >> 2) + 1) / 4; return uvq(x + .001, y + .001, x + .249, y + .249); };
export const NUV = (n) => { n %= 32; const x = (n % 16) / 16, y = .25 - ((n >> 4) + 1) * .125; return uvq(x, y, x + 1 / 16, y + .125); };
