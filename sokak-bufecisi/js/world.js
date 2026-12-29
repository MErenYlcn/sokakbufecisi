/* Mahalle: cadde, meydan, apartmanlar, dükkânlar, sahil, gökyüzü ve ışık */
import * as THREE from 'three';
import * as CV from './cevre.js';
import { yuvar, yumak, Batch, MAT, TEX, canvasTex, rng } from './build.js';
import { FACE, REAR } from './masa.js';
import { SIVA } from './kiosk.js';
import { road, sees, streetMats, DUV, PUV, NUV, CZ, IX, IZ, OX, OZ, RI, RA, RO, WALK, HOUSE_Z, FRONT_Z, BX, U1, U2, VB0, VB1, UE, VE, VU, UB, UR } from './sokak.js';
import { kaynak, iki, GU, neon, huzme } from './gorunum.js';
import { SK as ES, RAF, boru } from './esya.js';
import { SITES, GOODS, EQUIP } from './biz.js';
import { plan } from './icmekan.js';
import * as MH from './mahalle.js';
import * as TB from './tabela.js';
import * as MK from './marka.js';
import { MD, tabelaAtlas, ekranMat } from './mekan.js';

export const ARA = { x0: 19.5, x1: 23.5, z0: CZ + OZ + WALK, z2: CZ + OZ + WALK + 17.4 }; // ara sokak: ağzı güney kaldırımında
export const SHOPS = {
  kasap:   { name: 'KASAP', sub: 'Sucuk · Köfte · Sosis · Tavuk', bg: '#8f1d1d', fg: '#ffffff', wall: '#f3efe8', aw: ['#a82424', '#f4efe6'], keeper: 'isci', hello: ['Taze kangal geldi usta, kokusuna bak!', 'Köftelik kıymayı sabah çektim.', 'Reyondan seç, kasada hesaplarız.'] },
  manav:   { name: 'MANAV ŞARKÜTERİ', sub: 'Sebze · Peynir · Turşu · Sos', bg: '#1f5d33', fg: '#fff6d8', wall: '#e9e4d4', aw: ['#2c7a44', '#f4efe6'], keeper: 'hanim', hello: ['Domatesler Çanakkale, bal gibi evladım!', 'Kaşarın iyisi bende, turşu ev yapımı.', 'Biberler bu sabah geldi.'] },
  firin:   { name: 'FIRIN', sub: 'Tost · Sandviç · Kumru · Lavaş', bg: '#6b3a16', fg: '#ffe9c0', wall: '#e8d3b0', aw: ['#8a4d20', '#f3e2c2'], keeper: 'esnaf', hello: ['Kumru ekmeği fırından yeni çıktı!', 'Sıcacık ekmek, raftan al komşu.'] },
  bakkal:  { name: 'MARKET', sub: 'Soğuk içecek · Koli satış', bg: '#1d3f7a', fg: '#ffffff', wall: '#dfe6ea', aw: ['#2b58a5', '#f2f2ee'], keeper: 'emekli', hello: ['Soğuk içecek var, kasa kasa.', 'Deftere mi yazayım evlat?'] },
  nalbur:  { name: 'ZÜCCACİYE', sub: 'Büfe ekipmanı · Izgara · Fritöz', bg: '#d08a12', fg: '#23180a', wall: '#e6e2da', aw: ['#c98a1c', '#efe9dc'], keeper: 'isadami', hello: ['Döküm ızgara ve fritöz geldi, hepsi garantili!', 'Garantili makine bunlar usta.'] },
  cay:     { name: 'ÇAY OCAĞI', sub: 'Tavşan kanı çay', bg: '#5b1f2a', fg: '#ffe2b0', wall: '#c9a87c', aw: ['#7a2a38', '#e9d8b8'], keeper: 'taksici', hello: ['Bir çay iç, sinirin geçsin usta.', 'Müşteriye çay ver, saatlerce bekler.'] },
  antika:  { name: 'ANTİKACI', sub: 'Eski eşya · Aydınlatma', bg: '#23403c', fg: '#f0dca8', wall: '#8d7a5c', aw: ['#2f5650', '#e8dfc6'], keeper: 'kadin', hello: ['Şu radyo 1968 model, hâlâ çalıyor.', 'Neon tabela dükkâna çok yakışır.'] },
  eczane:  { name: 'ECZANE', bg: '#f4f4f2', fg: '#c8102e', wall: '#eef3f3', aw: null },
  berber:  { name: 'BERBER SALİH', bg: '#22252c', fg: '#f3f3f3', wall: '#c9d6da', aw: ['#23425e', '#f2f2ee'] },
  mobilya: { name: 'MOBİLYACI', sub: 'Sıfır masa · Sandalye · Loca', bg: '#4b3a5e', fg: '#f3e9ff', wall: '#e2dacd', aw: ['#5d4a75', '#efe9dc'], keeper: 'abla', hello: ['Hepsi sıfır, vernikleri yeni kurudu.', 'Loca dükkâna hava katar, müşteri kalkmak istemez.', 'Beğendiğini kucakla, kasada hesaplarız.'] },
  spot:    { name: '2. ELCİ', sub: 'Fiş yok · Soru yok', bg: '#1b1a1d', fg: '#ff5a3c', wall: '#7d7566', aw: null, isik: '#ff3b2a', keeper: 'taksici', kt: '#4a4a50', hello: ['Kapıyı arkandan çek. Kimse görmedi, değil mi?', 'Nereden geldiğini sorma, fiyatına bak.', 'Fiş yok, iade yok. Beğendiysen al git.', 'Bu mal sabaha burada olmaz, benden söylemesi.'] },
  lokanta: { name: 'ESNAF LOKANTASI', bg: '#a63a12', fg: '#fff1d6', wall: '#efe0c4', aw: ['#b5481c', '#f6eddc'] },
};
for (const k in SHOPS) { const L = [...Object.keys(GOODS).filter((i) => GOODS[i].s === k), ...EQUIP.filter((e) => e.s === k).map((e) => e.id)]; if (L.length) SHOPS[k].sells = L; } SHOPS.spot.sells = ['s0', 's1', 's2', 's3', 's4', 's5']; // 2. Elci'nin rafı her gün değişir, içini dukkan.js doldurur
export const ROOM = 6.2; // içine girilen dükkânın derinliği
const SK = Object.keys(SHOPS);
const signRow = {}; SK.forEach((k, i) => signRow[k] = i);

/* ipteki çamaşır: tişört, pantolon ya da havlu; mandallarıyla */
function camasir(B, x, y, z, w, h, c) {
  const t = Math.round(w * 100) % 3, s = new THREE.Shape(), P = (L) => { L.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a * w, -b * h)); s.closePath(); };
  if (t === 0) P([[.3, 0], [.38, .05], [.62, .05], [.7, 0], [1, .2], [.88, .36], [.77, .28], [.79, .97], [.5, 1], [.21, .97], [.23, .28], [.12, .36], [0, .2]]); else if (t === 1) P([[.16, 0], [.84, 0], [.9, .5], [.94, 1], [.6, 1], [.52, .36], [.48, .36], [.4, 1], [.06, 1], [.1, .5]]); else P([[0, 0], [1, 0], [.98, .5], [1, .98], [.7, 1], [.3, .97], [.02, 1]]);
  B.geo('cloth', new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }), new THREE.Matrix4().makeTranslation(x, y, z), c); if (t === 2) for (const e of [.78, .86]) B.box('cloth', x + .02 * w, y - e * h - .012, z + .012, x + .98 * w, y - e * h + .012, z + .015, 0xf6f2e8, 'b'); for (const e of t ? [.2, .8] : [.32, .68]) B.box('wood', x + e * w - .007, y - .035, z - .006, x + e * w + .007, y + .03, z + .02, 0xd8b27a);
}
function signAtlas() {
  return canvasTex(1024 * IKI, 1536 * IKI, (c) => { c.scale(IKI, IKI);
    SK.forEach((k, i) => {
      const s = SHOPS[k]; TB.dukkan(c, i * 128, i, s.name, s.sub, s.bg, s.fg, k);
    });
  });
}
const IKI = matchMedia('(pointer: coarse)').matches ? 1 : 2; // telefonda atlaslar yarı boy
/* sokağa dik duran ışıklı kutular: 4x3 göz */
function yanAtlas() {
  return canvasTex(1024, 768, (c) => { SK.forEach((k, i) => { const s = SHOPS[k]; c.save(); c.translate((i % 4) * 256, (i / 4 | 0) * 256); c.fillStyle = s.bg; c.fillRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 10, 128, 128, 180); g.addColorStop(0, 'rgba(255,235,200,.35)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = s.fg; c.lineWidth = 7; c.strokeRect(12, 12, 232, 232); c.fillStyle = s.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; if (k === 'eczane') { c.fillRect(98, 40, 60, 176); c.fillRect(40, 98, 176, 60); } else if (MK.MARKA[k]) MK.yan(c, k, s.fg); else { const w = s.name.split(' ').slice(0, 2); c.font = '800 76px "Baloo 2",sans-serif'; w.forEach((t, j) => c.fillText(t, 128, 134 + (j - (w.length - 1) / 2) * 74, 208)); } c.restore(); }); });
}
function interiorAtlas() { // 4x3 dükkân içi
  return canvasTex(2048 * IKI, 1536 * IKI, (c) => { c.scale(IKI, IKI);
    SK.forEach((k, i) => {
      const s = SHOPS[k], x = (i % 4) * 512, y = Math.floor(i / 4) * 512, R = rng(i * 77 + 5); c.save(); c.beginPath(); c.rect(x, y, 512, 512); c.clip(); c.translate(x, y);
      c.fillStyle = s.wall; c.fillRect(0, 0, 512, 512); let g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,240,210,.35)'); g.addColorStop(1, 'rgba(20,10,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      const shelf = (y0, item, h) => { const a = c.createLinearGradient(0, y0 - h - 10, 0, y0); a.addColorStop(0, 'rgba(18,10,5,.9)'); a.addColorStop(.35, 'rgba(24,14,8,.72)'); a.addColorStop(1, 'rgba(30,18,10,.6)'); c.fillStyle = a; c.fillRect(10, y0 - h - 10, 492, h + 10); c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.shadowOffsetX = 5; item(y0); c.restore(); const u = c.createLinearGradient(0, y0 - h - 10, 0, y0 - h + 26); u.addColorStop(0, 'rgba(0,0,0,.62)'); u.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = u; c.fillRect(10, y0 - h - 10, 492, 36); const w = c.createLinearGradient(0, y0, 0, y0 + 10); w.addColorStop(0, '#8a6240'); w.addColorStop(.25, '#5e3f27'); w.addColorStop(1, '#2e1d11'); c.fillStyle = w; c.fillRect(6, y0, 500, 10); for (let q = 26; q < 470; q += R.r(60, 110)) { c.fillStyle = '#efe6cc'; c.fillRect(q, y0 + 1, 24, 8); c.fillStyle = '#8a2420'; c.fillRect(q + 4, y0 + 4, 15, 2.4); } };
      const row = (y0, f) => { let q = 20; while (q < 480) q += f(q, y0) + 2; };
      /* ambalajlar: koyulaştırılmış renk, yandan ışık, etiket, marka çizgisi, kapak gölgesi */
      const kar = (h) => '#' + new THREE.Color(h).lerp(new THREE.Color('#4a3a2c'), .26).getHexString();
      const box = (cols, w0, w1, h0, h1) => { let ad = 0, son = null; return (q, y0) => { if (ad < 1) { ad = 1 + (R() * 4 | 0); son = [kar(R.p(cols)), R.r(w0, w1), R.r(h0, h1), R() * 4 | 0, kar(R.p(cols))]; } ad--; const [l, w, h, t, m] = son, X = q, Y = y0 - h; c.fillStyle = l; if (t === 3 && h > w * 1.2) { c.beginPath(); c.roundRect(X, Y + h * .22, w, h * .78, 3); c.fill(); c.fillRect(X + w * .32, Y, w * .36, h * .3); c.shadowColor = 'transparent'; c.fillStyle = '#d8d0bc'; c.fillRect(X, Y + h * .46, w, h * .32); c.fillStyle = m; c.fillRect(X + 1.5, Y + h * .52, w - 3, h * .1); } else { c.fillRect(X, Y, w, h); c.shadowColor = 'transparent'; c.fillStyle = m; c.fillRect(X, Y + h * .12, w, h * .1); c.fillStyle = 'rgba(238,230,208,.86)'; c.fillRect(X + w * .12, Y + h * .32, w * .76, h * .3); c.fillStyle = 'rgba(40,26,18,.75)'; c.fillRect(X + w * .2, Y + h * .39, w * .6, h * .05); c.fillRect(X + w * .2, Y + h * .49, w * .4, h * .035); } const g2 = c.createLinearGradient(X, 0, X + w, 0); g2.addColorStop(0, 'rgba(0,0,0,.34)'); g2.addColorStop(.22, 'rgba(255,255,255,.2)'); g2.addColorStop(.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g2; c.fillRect(X, t === 3 ? Y + h * .22 : Y, w, t === 3 ? h * .78 : h); c.shadowColor = 'rgba(0,0,0,.6)'; return w; }; };
      const ball = (cols, r0, r1) => (q, y0) => { const r = R.r(r0, r1), l = R.p(cols); for (let e = 0; e < 3; e++) { const gg = c.createRadialGradient(q + r * .7, y0 - r * 1.3 - e * r * 1.1, 1, q + r, y0 - r - e * r * 1.1, r); gg.addColorStop(0, 'rgba(255,255,255,.5)'); gg.addColorStop(.3, 'rgba(255,255,255,0)'); gg.addColorStop(.6, 'rgba(0,0,0,.12)'); gg.addColorStop(1, 'rgba(0,0,0,.66)'); c.fillStyle = l; c.beginPath(); c.arc(q + r + (e % 2) * 4, y0 - r - e * r * 1.1, r, 0, 7); c.fill(); c.fillStyle = gg; c.fill(); } return r * 2; };
      const P = ['#c23b2e', '#e0a52a', '#2f6fae', '#3f8d4f', '#e8e2d2', '#7a3a86', '#d96a2a'];
      const ri = RAF.indexOf(k); if (ri >= 0 && TEX.raf) { const I = TEX.raf.image, n = I.width / 3; c.drawImage(I, ri % 3 * n, (ri / 3 | 0) * n, n, n, 0, 0, 512, 512); } // gerçek rafların uzaktan görünüşü
      else if (k === 'kasap') { c.fillStyle = '#cfd6d8'; c.fillRect(0, 60, 512, 10); for (let q = 0; q < 15; q++) { const X = 26 + q * 33, l = R.p(['#5e1a14', '#74241b', '#83382a']), kg = q % 5 === 4; c.strokeStyle = '#8a8f92'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 62); c.lineTo(X, 86); c.stroke(); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; c.shadowOffsetX = 6; if (kg) { c.fillStyle = '#c9826a'; c.beginPath(); c.moveTo(X - 6, 84); c.quadraticCurveTo(X - 24, 170, X - 12, 226); c.quadraticCurveTo(X, 244, X + 13, 224); c.quadraticCurveTo(X + 22, 160, X + 6, 84); c.fill(); c.fillStyle = '#e8d3bc'; c.fillRect(X - 13, 120, 7, 80); } else { c.strokeStyle = l; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - 6, 92); c.lineTo(X - 9, 176); c.quadraticCurveTo(X, 206, X + 9, 176); c.lineTo(X + 6, 92); c.stroke(); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(255,190,160,.28)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X - 9, 96); c.lineTo(X - 12, 174); c.stroke(); } c.restore(); } shelf(330, (y0) => row(y0, box(['#8c2a22', '#b0564a', '#d98f86', '#efd9c8'], 40, 70, 24, 40)), 60); shelf(440, (y0) => row(y0, box(['#7a2018', '#c26a5e', '#e2a79c'], 50, 80, 26, 44)), 60); }
      else if (k === 'manav') { for (const [q, col] of [[150, ['#e03a22', '#c62c1c']], [270, ['#f08a1c', '#f6a52c']], [390, ['#4f9d36', '#7fb43c', '#d8c93a']], [495, ['#7a2c58', '#e0b03a']]]) shelf(q, (y0) => row(y0, ball(col, 13, 19)), 80); }
      else if (k === 'firin') { for (const q of [140, 250, 360, 470]) shelf(q, (y0) => row(y0, (X, Y) => { const w = R.r(48, 84), h = R.r(26, 40), gg = c.createLinearGradient(0, Y - h, 0, Y); gg.addColorStop(0, '#e6a552'); gg.addColorStop(1, '#8a4a18'); c.fillStyle = gg; c.beginPath(); c.ellipse(X + w / 2, Y - h / 2, w / 2, h / 2, 0, 0, 7); c.fill(); c.strokeStyle = '#f7d9a0'; c.lineWidth = 3; for (let e = -1; e < 2; e++) { c.beginPath(); c.moveTo(X + w / 2 + e * 14 - 5, Y - h + 7); c.lineTo(X + w / 2 + e * 14 + 5, Y - h / 2); c.stroke(); } return w; }), 50); }
      else if (k === '-') { for (const q of [120, 225, 330, 435]) shelf(q, (y0) => row(y0, box([...P, '#2b2b33', '#a08050'], 10, 22, 56, 84)), 88); }
      else if (k === 'nalbur') { for (const q of [140, 260, 380, 480]) shelf(q, (y0) => row(y0, (X, Y) => { const w = R.r(34, 74), h = R.r(40, 78), gg = c.createLinearGradient(X, 0, X + w, 0); const l = R.p(['#c9ced2', '#9aa3aa', '#b8322a', '#e8e4da', '#37424a']); gg.addColorStop(0, l); gg.addColorStop(.35, '#fff'); gg.addColorStop(.6, l); gg.addColorStop(1, '#333'); c.fillStyle = gg; c.beginPath(); c.roundRect(X, Y - h, w, h, 8); c.fill(); return w; }), 82); }
      else if (k === 'berber') { c.fillStyle = '#9db7c4'; for (let q = 0; q < 3; q++) { c.fillStyle = '#6b4a2e'; c.fillRect(30 + q * 160, 90, 130, 200); const gg = c.createLinearGradient(0, 90, 130, 290); gg.addColorStop(0, '#dfeef4'); gg.addColorStop(1, '#7f9aa6'); c.fillStyle = gg; c.fillRect(38 + q * 160, 98, 114, 184); } shelf(330, (y0) => row(y0, box(P, 12, 22, 24, 44)), 46); }
      else if (k === 'antika') { for (const q of [150, 290, 440]) shelf(q, (y0) => row(y0, box(['#6b4a2a', '#8d6a3c', '#b58d4a', '#3a4a48', '#7d2f2a', '#c7b48a'], 26, 70, 40, 100)), 104); c.strokeStyle = '#caa45a'; c.lineWidth = 6; c.beginPath(); c.arc(256, 60, 34, 0, 7); c.stroke(); }
      else if (k === 'cay') { shelf(170, (y0) => row(y0, box(['#c0282a', '#caa45a', '#e8e2d2', '#7a2a38'], 20, 38, 40, 66)), 76); c.fillStyle = '#c58f4a'; c.beginPath(); c.roundRect(170, 230, 170, 170, 30); c.fill(); c.fillStyle = '#f0cf94'; c.fillRect(190, 240, 14, 150); c.fillStyle = '#8a5a24'; c.fillRect(215, 190, 80, 44); shelf(440, (y0) => row(y0, box(['#b8452a', '#c96a3a'], 18, 26, 26, 34)), 44); }
      else for (const q of [130, 235, 340, 445]) shelf(q, (y0) => row(y0, box(k === 'eczane' ? ['#ffffff', '#e8f1f4', '#5aa0b8', '#d9473f', '#8bc07a'] : k === 'mobilya' ? ['#7a3a4a', '#3a4f7a', '#c9a24a', '#5b7a4a', '#ded6c4'] : P, 16, 46, 40, 82)), 86);
      c.restore();
    });
  });
}

const WT = [0xffffff, 0xfff0d8, 0xd6e4f4, 0xffdcb4, 0x9aa0a4, 0xf2f6ea, 0x70777c, 0xffe9e0]; // perde ve gece ışığı tonları

/* çanak anten: (x,y,z) sırtının bağlandığı nokta, ağzı dışarı ve yukarı bakar; iki yüzü de görünür */
function canak(B, x, y, z, r, c) {
  const n = 12, C = Math.cos(.55), Sn = Math.sin(.55), P = (q, a, k) => { const u = Math.cos(a) * r * q, v = Math.sin(a) * r * q, w = q * q * r * .34 + k; return [x + u, y + v * C + w * Sn, z - v * Sn + w * C]; };
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, U = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const [p, q] of [[.02, .55], [.55, 1]]) { B.quad('paint', [P(p, a, .012), P(q, a, .012), P(q, b, .012), P(p, b, .012)], U, c); B.quad('paint', [P(p, b, 0), P(q, b, 0), P(q, a, 0), P(p, a, 0)], U, c); } }
  B.geo('iron', boru([P(1, -1.57, 0), P(.35, -1.57, r * .75)], .009, 2, 4), null, 0x55585a); const e = P(.3, -1.57, r * .78); B.box('paint', e[0] - .03, e[1] - .03, e[2] - .03, e[0] + .03, e[1] + .03, e[2] + .05, 0x6a6e70);
}
export class World {
  constructor(scene, renderer, Q) {
    this.scene = scene; this.r = renderer; this.Q = Q; this.col = []; this.doors = []; this.lamps = []; this.anim = []; this.homes = []; this.rooms = []; this.mek = []; this.ev = {}; this.don = []; this.t = 0; this.hour = -1;
    this.bld = []; this.g = new THREE.Group(); scene.add(this.g); this.B = new Batch(60, { flat: 'cloth', iron: 'cloth', metal: 'cloth', paint: 'cloth', lit: 'lamp', concrete: 'stone', tile: 'stone' }); this.B.inc = this.inc = []; /* minik parçalar ayrı ağda: uzakta çizilmez */ this.R = rng(4242);
    MAT.sign = new THREE.MeshStandardMaterial({ map: signAtlas(), vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: .0 }); MAT.sign.emissiveMap = MAT.sign.map; MAT.yan = new THREE.MeshStandardMaterial({ map: yanAtlas(), vertexColors: true, roughness: .4, emissive: 0xffffff, emissiveIntensity: 0 }); MAT.yan.emissiveMap = MAT.yan.map;
    MAT.shopin = new THREE.MeshStandardMaterial({ map: interiorAtlas(), vertexColors: true, roughness: .9, emissive: 0xffffff, emissiveIntensity: .32 }); MAT.shopin.emissiveMap = MAT.shopin.map;
    streetMats(); MAT.uzcam = TB.uzakCamMat(); MAT.tabela = new THREE.MeshStandardMaterial({ map: tabelaAtlas(), vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 }); MAT.tabela.emissiveMap = MAT.tabela.map; MAT.ekr = ekranMat(); this.zn = { n: new THREE.Group(), s: new THREE.Group(), w: new THREE.Group(), e: new THREE.Group() }; this.g.add(this.zn.n, this.zn.s, this.zn.w, this.zn.e); this.B.zones = this.zn; this.nums = 0;
    this.ground(); this.wear(); this.blocks(); this.square(); this.props(); this.wires(); MH.kur(this); this.B.f = null; this.B.zone = '';
    this.B.flush(this.g, MAT, { glass: 1, lamp: 1, shopin: 1, asphalt: 1, paver: 1, cobble: 1, grass: 1, decal: 1, plate: 1, uzak: 1, yan: 1, sign: 1, tabela: 1, uzcam: 1, ekr: 1, ev: 1, ot: 1, kaucuk: 1 });
    this.trees(); this.sky();
  }
  solid(x0, z0, x1, z1) { this.col.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); }

  /* ---------- zemin ---------- */
  zoneOf(z, x = 0) { return x < -57 ? (z < -14 ? 'n' : 'w') : x > 57 ? (z > 9 ? 's' : 'e') : z < -16.9 ? 'n' : z > 10.9 ? 's' : ''; }
  ground() {
    const B = this.B, T = (x, z) => { const p = B._t(x, 0, z); return [p[0], p[2]]; };
    const q = (m, x0, z0, x1, z1, y, c, s) => { // büyük yüzeyi parçala; doku dünya koordinatından gelir, iki yarı eksiz birleşir
      const nx = Math.ceil((x1 - x0) / 16), nz = Math.ceil((z1 - z0) / 16); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, d = z0 + (z1 - z0) * j / nz, e = z0 + (z1 - z0) * (j + 1) / nz, w = T((a + b) / 2, (d + e) / 2); B.zone = this.zoneOf(w[1], w[0]); B.quad(m, [[a, y, e], [b, y, e], [b, y, d], [a, y, d]], [[a, e], [b, e], [b, d], [a, d]].map(([x, z]) => T(x, z).map((k) => k / s)), c, w); }
    };
    const tri = (m, P, y, c, s) => { const w = T(...P[0]); B.zone = this.zoneOf(w[1], w[0]); const [a, b, d] = P, up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0, L = up ? [a, b, d, d] : [a, d, b, b]; B.quad(m, L.map(([x, z]) => [x, y, z]), L.map(([x, z]) => T(x, z).map((k) => k / s)), c, w); };
    const arc = (cx, cz, r, a0, a1, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
    const fan = (o, A) => { for (let i = 0; i < A.length - 1; i++) tri('paver', [o, A[i], A[i + 1]], .14, PV, 2); };
    const AS = 0xd2d1ce, PV = 0xdedad2, H = Math.PI / 2, ya = 0;
    const pv = (x0, z0, x1, z1) => q('paver', x0, z0, x1, z1, .14, PV, 2);
    /* bordür: yola bakan dik yüz ve üst taş */
    const curb = (P) => { for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), k = Math.max(1, Math.round(l / 3)); for (let j = 0; j < k; j++) { const m = (t) => [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; let a = m(j / k), b = m((j + 1) / k), n = [(b[1] - a[1]) / l * k, -(b[0] - a[0]) / l * k]; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = T(c[0] + n[0] * .25, c[1] + n[1] * .25); if (!road(w[0], w[1])) { n = [-n[0], -n[1]]; [a, b] = [b, a]; } // n yola bakar
      const W = T(...c); B.zone = this.zoneOf(W[1], W[0]); const tone = [0xc4c2ba, 0xb7b4ab, 0xcfccc4][(i * 3 + j) % 3], e = [n[0] * .17, n[1] * .17], u = l / k / 3; B.quad('concrete', [[b[0], -.01, b[1]], [a[0], -.01, a[1]], [a[0], .152, a[1]], [b[0], .152, b[1]]], [[0, 0], [u, 0], [u, .06], [0, .06]], tone, W); B.quad('concrete', [[b[0], .152, b[1]], [a[0], .152, a[1]], [a[0] - e[0], .152, a[1] - e[1]], [b[0] - e[0], .152, b[1] - e[1]]], [[0, 0], [u, 0], [u, .06], [0, .06]], tone, W); } } };
    // dış yarı iki kez kurulur: önce sol, sonra yarım tur dönmüş hâliyle sağ
    for (const r of [0, 2]) {
      B.frame(r, 0, 0, CZ); q('asphalt', -OX - .5, -OZ, -IX + 3, OZ, ya, AS, 6.5); q('asphalt', -IX + 3, -OZ, 0, -IZ + 3, ya, AS, 6.5); q('asphalt', -IX + 3, IZ - 3, 0, OZ, ya, AS, 6.5); q('asphalt', -73, -OZ, -OX - .5, -IZ + 2.6, ya, AS, 6.5); q('asphalt', U2, -IZ + 2.6, U1, VB1, ya, AS, 6.5); q('asphalt', VU, VB0, U2, VB1, ya, AS, 6.5); q('asphalt', VU, VB1, UE, VE, ya, AS, 6.5);
      const w = OX + WALK, n = OZ + WALK; pv(-w, -IZ + RA, -OX, OZ); pv(-w, OZ, 0, n); pv(-76.5, -n, 0, -OZ); pv(-64.4, -IZ + RA, -w, -IZ + WALK); pv(-64.4, -IZ, -OX - RA, -IZ + RA); pv(UB, -OZ, U2, VB0); pv(U1, -IZ + WALK, UR, VB1); pv(VU, VB0 - WALK, UB, VB0); pv(UE, VB1, UR, VB1 + WALK); const pg = r ? [8, 11.5] : [4.5, 8]; q('cobble', UR, pg[0], -OX - WALK, pg[1], .14, 0xe6e1d8, 1.6);
      const a1 = arc(-OX - RA, -IZ + RA, RA, -H, 0), a2 = arc(-OX + RO, OZ - RO, RO, Math.PI, H); fan([-OX - RA, -IZ + RA], a1); fan([-OX, OZ], a2);
      curb([[0, OZ], ...a2.slice().reverse(), ...a1.slice().reverse(), [U1, -IZ], [U1, VB1]]); curb([[UE, VB1], [U1, VB1]]); curb([[0, -OZ], [U2, -OZ], [U2, VB0], [VU, VB0]]);
    }
    // iç blok: kaldırım halkası, geçit ve büfe avluları
    B.f = null; const zn = CZ - IZ, zs = CZ + IZ; pv(-IX + RI, zn, IX - RI, -17); pv(-IX + RI, FRONT_Z, IX - RI, zs); for (const s of [-1, 1]) { const a = s < 0 ? -IX : BX, b = s < 0 ? -BX : IX; pv(a, zn + RI, b, zs - RI); for (const z of [zn, zs - RI]) pv(s < 0 ? -IX + RI : BX, z, s < 0 ? -BX : IX - RI, z + RI); }
    q('cobble', -BX, HOUSE_Z, BX, 1, .14, 0xf0ebe2, 1.6); for (const k in SITES) { const t = SITES[k], [a, b] = this.slot(t); q('cobble', a, 1, b, FRONT_Z, .14, 0xe6e1d8, 1.6); }
    const C = [[IX - RI, zs - RI, 0], [-IX + RI, zs - RI, H], [-IX + RI, zn + RI, 2 * H], [IX - RI, zn + RI, 3 * H]], loop = []; for (const [x, z, a] of C) { const A = arc(x, z, RI, a, a + H); fan([x, z], A); loop.push(...A); } loop.push(loop[0]); curb(loop);
    /* yol çizgileri: şerit ayrımı, park çizgisi, yaya geçitleri */
    const ln = (x0, z0, x1, z1, c = 0xcfccc2) => { const y = .012; { const t = T((x0 + x1) / 2, (z0 + z1) / 2); B.zone = this.zoneOf(t[1], t[0]); } B.quad('flat', [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [[0, 0], [1, 0], [1, 1], [0, 1]], c); };
    const X = this.cross = [[-8, 1], [0, 3], [0, 0]]; // güney, kuzey, yanlar: konum
    for (const r of [0, 2]) { B.frame(r, 0, 0, CZ); const cx = r ? -2 : 8; for (let x = -30; x < 30; x += 4) if (Math.abs(x + 1 + cx * (r ? 1 : -1) * -1) > 3.2) { ln(x, -IZ - 3.2, x + 2, -IZ - 3.08); ln(x, -IZ - 6.35, x + 2, -IZ - 6.27, 0xb9b6ac); } for (let z = -14; z < 14; z += 4) if (Math.abs(z + 1) > 3.4) { ln(-IX - 3.2, z, -IX - 3.08, z + 2); ln(-IX - 6.35, z, -IX - 6.27, z + 2, 0xb9b6ac); } for (let x = -72; x < -46; x += 4) ln(x, -IZ - 4.3, x + 2, -IZ - 4.18); for (let z = -14; z < 56; z += 4) if (Math.abs(z + 1 - (r ? 9.7 : 6.2)) > 3) ln(-68.75, z, -68.63, z + 2); for (let x = -100; x < -74; x += 4) ln(x, 64.24, x + 2, 64.36);
      for (let i = 0; i < 9; i++) ln(U2 + .35 + i * .93, r ? 8.2 : 4.6, U2 + .85 + i * .93, r ? 11.2 : 7.6);
      for (let i = 0; i < 9; i++) { ln(-cx - 1.6, -OZ + .35 + i * .93, -cx + 1.6, -OZ + .85 + i * .93); ln(-OX + .35 + i * .93, -1.6, -OX + .85 + i * .93, 1.6); } }
    B.f = null;
  }
  slot(t) { return [t.x - 3.35 - t.w, t.x + 4.85]; } // büfenin iki bina arasındaki boşluğu
  /* lekeler: yatay (y) ya da duvarda dik duran, saydam dokulu dörtgenler */
  decal(i, x, z, w, h, a = 0, c = 0xffffff, y = .008) { const C = Math.cos(a), S = Math.sin(a), P = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]].map(([p, q]) => [x + p * C - q * S, y, z + p * S + q * C]); if (!this.B.f) this.B.zone = this.zoneOf(z); this.B.quad('decal', P, DUV(i), c, [x, z]); }
  /* aşınma: çatlak, yama, yağ, mazgal, rögar, bordür dibinde toz */
  wear() {
    const B = this.B, R = this.R, side = (f) => { for (const r of [0, 2]) { B.frame(r, 0, 0, CZ); f(r); } B.f = null; }; const D = (i, x, z, w, h, a, c) => { const p = B._t(x, 0, z); B.zone = this.zoneOf(p[2]); this.decal(i, x, z, w, h, a, c); };
    side(() => {
      for (let i = 0; i < 9; i++) { D(0, R.r(-40, 0), -IZ - R.r(1.4, 7), R.r(2, 3.6), R.r(2, 3.6), R() * 6.3); if (i < 5) D(0, -IX - R.r(1.4, 7), R.r(-16, 20), R.r(2, 3.4), R.r(2, 3.4), R() * 6.3); }
      for (let i = 0; i < 4; i++) { D(1, -4 - i * 10 + R.r(-3, 3), -IZ - R.r(1.6, 6), R.r(1.4, 3.6), R.r(1, 2), 0, 0xd8d8dc); D(2, R.r(-38, 0), -OZ + R.r(1, 1.8), 1.8, 1.8, 0); } D(1, -IX - 2.4, 7, 1.5, 4.2, 0, 0xcfcfd4); D(1, -IX - 5, -9, 1.7, 2.4, 0);
      for (const x of [-27, -9, 9, 27]) { D(3, x, -IZ - .26, .8, .42, 0); D(3, x + 6, -OZ + .26, .8, .42, 0); } for (const z of [-9, 9]) { D(3, -IX - .26, z, .42, .8, 0); D(3, -OX + .26, z, .42, .8, 0); } for (const [x, z] of [[-22, -IZ - 2.4], [4, -IZ - 5.2], [-IX - 4.6, 2.4], [-52, -IZ - 5]]) D(4, x, z, .72, .72, 0);
      // toz: kaldırım kenarına yaklaştıkça koyulaşır
      for (let x = -30; x < 30; x += 6) { D(5, x + 3, -IZ - .45, 6, .9, Math.PI * (0), 0xffffff); D(5, x + 3, -OZ + .45, 6, .9, Math.PI); } for (let z = -15; z < 15; z += 6) { D(5, -IX - .45, z + 3, 6, .9, -Math.PI / 2 * -1 * -1); D(5, -OX + .45, z + 3, 6, .9, Math.PI / 2 * -1 * -1); }
    });
    for (let i = 0; i < 14; i++) { const y = .147, s = R.r(.9, 1.7); this.decal(i % 3 ? 7 : 2, R.r(-29, 29), i % 2 ? R.r(-6, 0) : R.r(12, 15.4), s, s, R() * 6, 0xffffff, y); }
    for (const z of [HOUSE_Z, 1]) for (let x = -30; x < 30; x += 6) { if (z === 1 && Object.values(SITES).some((t) => { const [a, b] = this.slot(t); return x + 5 > a && x + 1 < b; })) continue; this.decal(5, x + 3, z + (z < 0 ? .7 : -.7), 6, 1.4, z < 0 ? Math.PI : 0, 0xffffff, .147); }
  }

  /* ---------- cephe ---------- */
  facade(o) { // yerel: x 0..w, dışarı +z, y yukarı
    const B = this.B, R = this.R, w = o.w, gh = 3.7, fh = o.fh || 3.0, t = .24, c = o.color, m = o.mat || 'plaster', far = o.far, sh = o.shop || o.mek;
    if (!o.plain && !o.air && !o.gy) { const N = this.nums++, sx = sh ? .04 : w / 2 + 1.0, y0 = sh ? 1.6 : 2.0; B.quad('plate', [[sx, y0, .055], [sx + .26, y0, .055], [sx + .26, y0 + .3, .055], [sx, y0 + .3, .055]], NUV(N * 7 + 3), 0xffffff); }
    { const G = (y0, y1, i, z = .014) => B.quad('decal', [[0, y0, z], [w, y0, z], [w, y1, z], [0, y1, z]], DUV(i), 0xffffff); if (!sh && !o.air && !o.gy) G(.14, 1.5, 5); if (!o.only) G(gh + o.floors * fh - 1.7, gh + o.floors * fh, 6); if (!far && !o.from) G(gh, gh + .8, 5);
      const L = (i, X, Y, W, H = W) => X > .1 && X + W < w - .1 && B.quad('decal', [[X, Y, .02], [X + W, Y, .02], [X + W, Y + H, .02], [X, Y + H, .02]], DUV(i), 0xffffff), q = rng(Math.round(w * 97) + this.bld.length * 31 + o.floors);
      if (!sh && !o.air && !o.plain && !o.gy) { if (w > 6.4) { const W = 1.25, X = q.r(.3, w / 2 - 2.4); B.quad('decal', [[X, -.14, .056], [X + W, -.14, .056], [X + W, 1.11, .056], [X, 1.11, .056]], DUV(8 + (q() * 3 | 0)), 0xffffff); } L(11, w - 1.2, .85, 1.05); if (q() < .5) L(14, .12, 1.0, .9); } if (o.plain && !o.only) { const n = Math.max(1, Math.round(w / 3.1)), W = Math.min(2, w / n - 1.15), k = 1 + (q() * (n - 1) | 0); if (n > 1 && W > 1) { L(8 + (q() * 3 | 0), k * w / n - W / 2, .62, W); if (n > 2) L(11, (k % (n - 1) + 1) * w / n - .75, .85, 1.5); } } // yazı ve afiş iki pencerenin arasına
      if (!o.only && o.floors > 1) for (let k = 0; k < (far ? 1 : 2); k++) { const H = q.r(.75, fh - 1.9); L(q() < .5 ? 12 : 15, q.r(.3, w - 2), gh + (q() * (o.floors - 1) | 0) * fh + 2.6, H * q.r(1, 1.4), H); } } // zemin kiri, saçak akıntısı, yazılar, afişler, dökülen sıva
    if (o.air) { if (!o.only) B.box(m, 0, gh - .14, -t, w, gh, .02, c, 'b'); } else if (o.gy) { /* zemini ayrı kurulur */ } else if (o.mek) MH.mekan(this, o, gh); else if (o.shop) this.shop(o, gh); else if (!o.plain) this.entry(o, gh, m, c);
    else { B.box(m, 0, 0, -t, w, gh, 0, c, 'bd'); B.box('stone', 0, .1, 0, w, .82, .05, 0xb8b0a4, 'bd'); B.box('concrete', 0, .82, 0, w, .88, .08, 0xcfc8bc, 'bd'); // sağır zemin: taş süpürgelik, demirli bodrum ve kapıcı pencereleri
      const q = rng(w * 53 + 11 | 0), n = Math.max(1, Math.round(w / 3.1)); for (let i = 0; i < n; i++) { const X = (i + .5) * w / n - .45; if (q() < .25) continue; const y0 = 1.55, y1 = 2.55; B.quad('win', [[X, y0, .012], [X + .9, y0, .012], [X + .9, y1, .012], [X, y1, .012]], [[.255, .02], [.495, .02], [.495, .48], [.255, .48]], 0xd8d8d8); for (const e of [[X - .05, y0 - .05, X, y1 + .05], [X + .9, y0 - .05, X + .95, y1 + .05], [X, y1, X + .9, y1 + .05], [X + .43, y0, X + .47, y1]]) B.box('paint', e[0], e[1], 0, e[2], e[3], .035, 0xeceae2, 'b'); B.box('concrete', X - .1, y0 - .11, 0, X + 1, y0 - .05, .1, 0xdad4c8, 'b'); for (let e = X + .03; e < X + .9; e += .14) B.box('iron', e, y0 - .03, .075, e + .014, y1 + .03, .089, 0x2a2d30, 'ud'); for (const y of [y0, y1 - .02]) B.box('iron', X - .02, y, .07, X + .92, y + .016, .09, 0x2a2d30); } }
    const qd = rng(Math.round(w * 131) + this.bld.length * 17 + 3), pj = !far && !o.arch && !o.shutter && qd() < .75, cb = !o.solid && qd() < .5; // panjur kutusu ve camlı balkon olan binalar
    const n = Math.max(1, Math.round((w - .8) / 2.15)), ww = o.ww || 1.15, gap = (w - n * ww) / (n + 1), trim = o.trim || 0xf4efe4, fr = o.frame || 0xf5f5f2;
    for (let f = o.from || 0; f < o.floors; f++) {
      const y = gh + f * fh, s = y + .82, h = y + 2.42; if (o.delik && f === o.df) { MH.delikli(B, m, w, y, y + fh, t, c, o.delik); continue; } const bal = o.bal && f > 0 - (o.bal > 1) && !o.cumba;
      B.box(m, 0, y, -t, w, s, 0, c, 'bd'); B.box(m, 0, h, -t, w, y + fh, 0, c, 'b');
      if (o.belt) B.box('plaster', -.02, y - .09, -.02, w + .02, y + .09, .07, trim, 'b');
      let x = 0;
      for (let i = 0; i <= n; i++) { const e = i === n ? w : x + gap; B.box(m, x, s, -t, e, h, 0, c, 'bud'); x = e + ww; }
      for (let i = 0; i < n; i++) {
        const a = gap + i * (ww + gap), b = a + ww; if (o.cumba && f < 2 && b > w * .22 - .16 && a < w * .78 + .16) { B.box(m, a, s, -t, b, h, 0, c, 'bud'); continue; } /* cumbanın arkasında yarım pencere kalmasın */ const k = Math.floor(R() * 8), u = (k % 4) / 4, v = k < 4 ? .5 : 0; const door = bal && (i % 2 === (o.bs || 0));
        const lo = door ? y + .12 : s; if (door) { B.box('plaster', a - .01, y, -.05, b + .01, s, .012, 0x23262a, 'b'); }
        B.quad('win', [[a, lo, -.17], [b, lo, -.17], [b, h, -.17], [a, h, -.17]], R() < .5 ? [[u + .004, v + .01], [u + .246, v + .01], [u + .246, v + .49], [u + .004, v + .49]] : [[u + .246, v + .01], [u + .004, v + .01], [u + .004, v + .49], [u + .246, v + .49]], R.p(WT));
        const F = (x0, y0, x1, y1) => B.box('paint', x0, y0, -.17, x1, y1, -.10, fr, 'b');
        F(a, lo, a + .06, h); F(b - .06, lo, b, h); F(a, h - .06, b, h); F(a, lo, b, lo + .06); if (f < 2 || !o.far) F((a + b) / 2 - .03, lo, (a + b) / 2 + .03, h); if (!far && f < 2 && o.transom !== 0) F(a, h - .48, b, h - .44);
        if (o.arch) { B.box('plaster', a - .12, h, 0, b + .12, h + .16, .06, trim, 'b'); B.box('plaster', a - .12, s - .1, 0, a - .0, h, .045, trim, 'b'); B.box('plaster', b, s - .1, 0, b + .12, h, .045, trim, 'b'); }
        if (pj) { B.box('paint', a, h - .17, -.1, b, h, -.02, fr, 'b'); const in_ = qd() < .3 ? qd.r(.25, .8) : 0; if (in_) { const yb = h - .17 - (h - .17 - lo) * in_; B.box('paint', a + .03, yb, -.095, b - .03, h - .17, -.075, 0xdcd9d0, 'b'); for (let e = yb; e < h - .19; e += .085) B.box('paint', a + .03, e, -.076, b - .03, e + .012, -.068, 0xa9a69c, 'blr'); } }
        if (!door) B.box('concrete', a - .08, s - .08, -.12, b + .08, s, .10, 0xe9e5da);
        if (o.shutter && !door) for (const X of [a - .52, b + .04]) { B.box('wood', X, s, 0, X + .48, h, .045, o.shutter, 'b'); }
        if (!far && !door && R() < .24) { const X = a + .2; B.box('paint', X, y + .12, .02, X + .82, y + .68, .34, 0xe6e6e0); const g = new THREE.CircleGeometry(.2, 16); B.geo('flat', g, new THREE.Matrix4().makeTranslation(X + .3, y + .4, .345), 0x3a3d40); B.quad('decal', [[X, y - .95, .022], [X + .8, y - .95, .022], [X + .8, y + .15, .022], [X, y + .15, .022]], DUV(13), 0xffffff); }
        if (!far && !door && R() < .13) { canak(B, b + .24, h - .3, .3, .27, 0xc4c0b4); B.box('iron', b + .22, h - .32, 0, b + .26, h - .28, .31, 0x55585a); }
        if (!far && R() < .22 && !door) { CV.tekne(B, a + .1, b - .1, s, .0, .2, .16); for (let q = 0; q < 3; q++) B.geo('yaprak', yumak(.15, 5), new THREE.Matrix4().makeTranslation(a + .28 + q * .28, s + .24, .1), R.p([0xd4e4b4, 0xe8eccc, 0xb8cc9a])); for (let q = 0; q < 6; q++) { const cr = .055 + R() * .02, cy = s + .27 + R() * .1, cz = .2 + R() * .06; CV.cicekKoy(B, a + .22 + q * .15, cy, cz, cr, R.p([0xd8465a, 0xf09ab0, 0xf2e6e0]), q, .9); } }
      }
      if (bal) { // balkon
        const a = .35 + (o.bs ? w * .5 : 0), b = o.bw ? w - .35 : a + Math.min(w * .5 - .35, 4.2), d = 1.05; B.box('concrete', a, y - .14, 0, b, y + .02, d, 0xddd8cc);
        if (o.solid) { B.box(m, a, y, d - .12, b, y + .95, d, o.solid); B.box(m, a, y, 0, a + .1, y + .95, d, o.solid); B.box(m, b - .1, y, 0, b, y + .95, d, o.solid); }
        else { const I = 0x2b2f33; B.box('iron', a, y + .96, d - .05, b, y + 1.0, d, I); B.box('iron', a, y + .1, d - .04, b, y + .13, d - .01, I); for (const X of [a, b - .04]) { B.box('iron', X, y + .96, 0, X + .04, y + 1, d, I); if (!far) for (let q = .15; q < d; q += .24) B.box('iron', X + .01, y, q, X + .03, y + .97, q + .02, I, 'ud'); } if (!far) for (let X = a; X < b; X += .19) B.box('iron', X, y, d - .035, X + .02, y + .97, d - .015, I, 'ud'); else B.box('glass', a, y + .1, d - .04, b, y + .96, d - .02, 0x889aa0); }
        const cam = cb && !far && qd() < .55; if (cam) { const n = Math.round((b - a) / .75); B.quad('glass', [[a, y + 1, d - .03], [b, y + 1, d - .03], [b, y + fh - .16, d - .03], [a, y + fh - .16, d - .03]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); for (let e = 0; e <= n; e++) { const X = a + (b - a) * e / n; B.box('paint', X - .018, y + 1, d - .05, X + .018, y + fh - .14, d - .01, fr); } B.box('paint', a, y + fh - .2, d - .06, b, y + fh - .14, d, fr); for (const X of [a, b]) B.quad('glass', [[X, y + 1, 0], [X, y + 1, d], [X, y + fh - .16, d], [X, y + fh - .16, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); }
        if (!far && R() < .45 && !cam) { const cl = [0xe8e4da, 0x7fa3c4, 0xd46a5a, 0xf0d9a0, 0x6d8f6b]; let X = a + .3; while (X < b - .7) { const W = .3 + R() * .35, H = .45 + R() * .35; camasir(B, X, y + 1.5, d + .12, W, H, R.p(cl)); X += W + .08; } B.box('iron', a, y + 1.5, d + .11, b, y + 1.51, d + .12, 0x999999); }
      }
    }
    if (o.cumba) { // cumba: çıkma
      const a = w * .22, b = w * .78, y0 = gh + .05, y1 = gh + Math.min(2, o.floors) * fh - .25, d = 1.0, cc = o.cumba; B.box('wood', a, y0, 0, b, y1, d, cc, 'b');
      B.box('wood', a - .1, y1, 0, b + .1, y1 + .14, d + .12, trim); B.box('wood', a - .05, y0 - .1, 0, b + .05, y0, d + .05, trim);
      for (const X of o.shop || o.mek ? [a + .15, b - .15] : [a + .15, (a + b) / 2, b - .15]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -.8); s.quadraticCurveTo(.15, -.15, .85, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); B.geo('wood', g, new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(X + .05, y0 - .1, .02), trim); }
      for (let f = 0; f < Math.min(2, o.floors); f++) { const y = gh + f * fh, nn = 3, W = .72, G = (b - a - nn * W) / (nn + 1); for (let i = 0; i < nn; i++) { const X = a + G + i * (W + G), k = Math.floor(R() * 8), u = (k % 4) / 4, v = k < 4 ? .5 : 0; B.quad('win', [[X, y + .75, d + .012], [X + W, y + .75, d + .012], [X + W, y + 2.2, d + .012], [X, y + 2.2, d + .012]], [[u + .02, v + .01], [u + .23, v + .01], [u + .23, v + .49], [u + .02, v + .49]], 0xffffff); for (const e of [[X - .08, y + .67, X, y + 2.28], [X + W, y + .67, X + W + .08, y + 2.28], [X, y + 2.2, X + W, y + 2.28], [X - .1, y + .63, X + W + .1, y + .75], [X + W / 2 - .02, y + .75, X + W / 2 + .02, y + 2.2], [X, y + 1.7, X + W, y + 1.73]]) B.box('paint', e[0], e[1], d, e[2], e[3], d + .06, trim, 'b'); } }
    }
    if (o.only) return; const top = gh + o.floors * fh; B.box('plaster', -.12, top, -.3, w + .12, top + .16, .3, trim); B.box('plaster', -.05, top + .16, -.25, w + .05, top + .30, .16, trim);
    // yağmur borusu
    B.cyl('metal', w - .14, o.air ? gh : .2, top, .07, .05, .05, 0x9c9a94, 6);
  }
  entry(o, gh, m, c) { // apartman girişi
    if (o.open) { const B = this.B, w = o.w, t = .4, a = w / 2 - .475, b = w / 2 + .475, mm = 'stone', cc = 0xd8d0c2; B.box(mm, 0, 0, -t, a, gh, 0, cc, 'bd'); B.box(mm, b, 0, -t, w, gh, 0, cc, 'bd'); B.box(mm, a, 2.32, -t, b, gh, 0, cc, 'b'); for (const [p, q] of [[a - .14, a], [b, b + .14]]) B.box('paint', p, .14, 0, q, 2.46, .05, 0x6b4a34, 'b'); B.box('paint', a - .14, 2.32, 0, b + .14, 2.46, .05, 0x6b4a34, 'b'); B.box('concrete', a - .45, 0, -t, b + .45, .2, .42, 0xbfbab0, 'd'); B.box('concrete', a - .5, 2.62, 0, b + .5, 2.75, .8, 0xbfbab0); B.box('lamp', w / 2 - .12, 2.5, .3, w / 2 + .12, 2.6, .54, 0xfff2d8);
      for (const [x0, x1] of [[.7, a - .5], [b + .5, w - .7]]) { const X0 = (x0 + x1) / 2 - .6, X1 = X0 + 1.2; B.box('paint', X0 - .07, 1.0, 0, X1 + .07, 2.55, .03, 0xe6e2d8, 'b'); B.quad('win', [[X0, 1.07, .04], [X1, 1.07, .04], [X1, 2.48, .04], [X0, 2.48, .04]], [[.26, .51], [.49, .51], [.49, .99], [.26, .99]], 0xffffff); for (let q = X0; q <= X1; q += .15) B.box('iron', q, 1.07, .09, q + .018, 2.48, .108, 0x2a2d30, 'ud'); }
      const p = B._t(w / 2, 0, .9); this.homeDoor = { x: p[0], z: p[2] }; return; }
    const B = this.B, w = o.w, a = w / 2 - .8, b = w / 2 + .8, t = .24; const v = (this.bld.length * 5 + this.nums) % 4, mm = o.base || (v < 2 ? 'stone' : 'plaster'), cc = [0xe6dccb, 0xc9ccca, 0x8f8a80, 0xb58f78][v]; if (mm === 'plaster') { B.box('stone', 0, .14, 0, w, .75, .035, 0xcfc8bb, 'bd'); }
    B.box(mm, 0, 0, -t, a, gh, 0, cc, 'bd'); B.box(mm, b, 0, -t, w, gh, 0, cc, 'bd'); B.box(mm, a, 2.5, -t, b, gh, 0, cc, 'b');
    B.box('wood', a, .14, -.2, b, 2.5, -.12, 0x6b4a34, 'b'); B.box('iron', a + .16, .9, -.12, w / 2 - .06, 2.3, -.1, 0x22262a, 'b'); B.box('iron', w / 2 + .06, .9, -.12, b - .16, 2.3, -.1, 0x22262a, 'b'); B.box('concrete', a - .2, .0, -.2, b + .2, .24, .32, 0xcfcabf); B.box('concrete', a - .25, 2.55, 0, b + .25, 2.68, .7, 0xcfcabf); B.box('lamp', w / 2 - .12, 2.44, .2, w / 2 + .12, 2.54, .44, 0xfff2d8);
    for (const [x0, x1] of [[.7, a - .5], [b + .5, w - .7]]) if (x1 - x0 > .9) { const X0 = (x0 + x1) / 2 - .6, X1 = X0 + 1.2; B.box('paint', X0 - .07, 1.0, 0, X1 + .07, 2.55, .03, 0xf2efe6, 'b'); B.quad('win', [[X0, 1.07, .04], [X1, 1.07, .04], [X1, 2.48, .04], [X0, 2.48, .04]], [[.26, .51], [.49, .51], [.49, .99], [.26, .99]], 0xffffff); for (let q = X0; q <= X1; q += .15) B.box('iron', q, 1.07, .09, q + .018, 2.48, .108, 0x2a2d30, 'ud'); }
    if (!o.far) { for (let i = 0; i < 6; i++) { const X = b + .2 + (i % 2) * .16, Y = 1.1 + (i >> 1) * .24; if (X + .15 < b + .52) B.box('paint', X, Y, 0, X + .145, Y + .22, .09, [0x8c9296, 0x7d8488, 0x9b8f7c][i % 3], 'b'); } } // posta kutuları
    if (o.door !== false) { const p = this.B._t(w / 2, 0, .9); this.homes.push({ x: p[0], z: p[2] }); }
  }
  shop(o, gh) {
    if (o.shop === 'spot') return this.batak(o, gh); const B = this.B, w = o.w, k = o.shop, S = SHOPS[k], i = SK.indexOf(k), op = !!S.sells, d = op ? ROOM : 2.6, y1 = 2.75, cc = o.scol || 0xddd2c0, m = o.base || 'stone', dw = op ? 1.3 : 1.05, dx = w - .45 - dw, p = .42;
    B.box(m, 0, 0, -d, p, gh, 0, cc, 'd'); B.box(m, w - p, 0, -d, w, gh, 0, cc, 'd'); B.box(m, p, y1, -.24, w - p, gh, 0, cc, 'd'); B.box('flat', p, y1, -d, w - p, y1 + .1, -.24, 0xe8e2d4);
    const sign = () => { const sv = 1 - (signRow[k] + 1) / 12; B.box('paint', .15, 2.92, 0, w - .15, 3.62, .12, S.bg, 'b'); const sw = Math.min(w - .3, 5.6), sx = (w - sw) / 2; B.quad('sign', [[sx, 2.92, .125], [sx + sw, 2.92, .125], [sx + sw, 3.62, .125], [sx, 3.62, .125]], [[0, sv + .001], [1, sv + .001], [1, sv + 1 / 12 - .001], [0, sv + 1 / 12 - .001]], 0xffffff); TB.yanlar(B, 'sign', w, sx, sw, [[0, sv + .001], [1, sv + .001], [1, sv + 1 / 12 - .001], [0, sv + 1 / 12 - .001]]); };
    B.box('metal', p, 2.62, -.04, w - p, 2.92, .1, 0x9aa1a4); // kepenk kutusu
    if (o.shut) { const n = Math.round((w - 2 * p) / 2.5), u = PUV(11), W = (w - 2 * p) / n; for (let i = 0; i < n; i++) for (const y of [.14, 1.38]) B.quad('plate', [[p + i * W, y, -.08], [p + (i + 1) * W, y, -.08], [p + (i + 1) * W, y + 1.24, -.08], [p + i * W, y + 1.24, -.08]], u, i % 2 ? 0xf4f0ea : 0xffffff); for (let i = 1; i < n; i++) B.box('metal', p + i * W - .04, .14, -.09, p + i * W + .04, 2.62, -.03, 0x7e8588); B.box('flat', p, .14, -.1, w - p, .24, -.02, 0x3c4042); B.quad('plate', [[w * .3, 1.25, -.07], [w * .3 + .6, 1.25, -.07], [w * .3 + .6, 1.85, -.07], [w * .3, 1.85, -.07]], PUV(9), 0xffffff); return sign(); }
    B.box('tile', p, .14, -d, w - p, .16, 0, 0xc9b79c, 'd'); let PL = null; // zemin
    const u = (i % 4) / 4, v = 1 - (Math.floor(i / 4) + 1) / 3; const uu = [[u + .002, v + .004], [u + .248, v + .004], [u + .248, v + .329], [u + .002, v + .329]];
    if (op) PL = this.room(k, w, d, p, dx, dw); else { B.quad('shopin', [[p, .16, -d + .02], [w - p, .16, -d + .02], [w - p, y1, -d + .02], [p, y1, -d + .02]], uu, 0xffffff); B.quad('shopin', [[p + .01, .16, 0], [p + .01, .16, -d], [p + .01, y1, -d], [p + .01, y1, 0]], uu, 0xc4beb4); B.quad('shopin', [[w - p - .01, .16, -d], [w - p - .01, .16, 0], [w - p - .01, y1, 0], [w - p - .01, y1, -d]], uu, 0xc4beb4);
    B.box('lamp', w * .25, y1 - .06, -1.5, w * .75, y1 - .02, -1.3, 0xffffff);
    B.box('wood', p + .3, .16, -1.7, w * .55, 1.05, -1.15, 0x9a6f48); B.box('stone', p + .25, 1.05, -1.75, w * .55 + .05, 1.1, -1.1, 0xf2ede4); } // tezgâh
    const fr = o.sf || 0x2c3338, z = -.16; const F = (x0, y0, x1, y2) => B.box('paint', x0, y0, z - .04, x1, y2, z + .04, fr);
    B.box(m, p, .14, -.24, dx - .06, .62, -.04, cc, 'd'); F(p, .62, dx - .06, .7); F(p, y1 - .09, w - p, y1); F(p, .62, p + .07, y1); F(dx - .1, .14, dx, y1); F(w - p - .07, .14, w - p, y1); F((p + dx) / 2 - .03, .62, (p + dx) / 2 + .03, y1); F(p, 2.2, w - p, 2.26);
    B.quad('glass', [[p, .7, z], [dx, .7, z], [dx, y1, z], [p, y1, z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); if (op) TB.uzakCam(B, p, .14, w - p, y1, z + .012);
    if (MK.MARKA[k]) { const i = signRow[k], a = p + (dx - p) * .75; MK.rozet(B, 'yan', k, [(i % 4 + .5) / 4, 1 - ((i / 4 | 0) + 104 / 256) / 3, 80 / 1024, 80 / 768], (q, e) => [a + q * .3, 1.62 + e * .3, z + .05]); } // vitrin çıkartması
    // açık kapı kanadı
    if (op) { B.box('paint', w - p - .1, .16, z - 1.2, w - p - .05, 2.2, z, fr); B.quad('glass', [[w - p - .11, .4, z - 1.1], [w - p - .11, .4, z - .1], [w - p - .11, 2, z - .1], [w - p - .11, 2, z - 1.1]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); } else B.box('paint', dx, .16, z - dw + .1, dx + .05, 2.2, z, fr);
    // tabela
    sign();
    for (const X of [w * .25, w * .5, w * .75]) { B.box('iron', X - .015, 3.7, 0, X + .015, 3.73, .5, 0x222222); B.box('lamp', X - .09, 3.62, .42, X + .09, 3.7, .56, 0xffffff); }
    // tente
    if (S.aw && !o.shut) { const n = Math.round(w / .36), D = 1.35; for (let q = 0; q < n; q++) { const X0 = .1 + q * (w - .2) / n, X1 = .1 + (q + 1) * (w - .2) / n, c = S.aw[q % 2]; B.quad('cloth', [[X0, 2.42, D], [X1, 2.42, D], [X1, 2.9, .1], [X0, 2.9, .1]], [[0, 0], [1, 0], [1, 1], [0, 1]], c); B.quad('cloth', [[X0, 2.2, D], [X1, 2.2, D], [X1, 2.42, D], [X0, 2.42, D]], [[0, 0], [1, 0], [1, 1], [0, 1]], c); } B.box('iron', .1, 2.4, D - .04, w - .1, 2.43, D, 0x555555); }
    const P = B._t(dx + dw / 2, 0, .95), K = B._t(PL ? PL.k[0] : w - p - .5, 0, PL ? PL.k[1] : -3.75), rot = B.f[0];
    if (S.sells) this.doors.push({ id: k, x: P[0], z: P[2], kx: K[0], kz: K[2], ry: rot * Math.PI / 2 + PL.k[2], name: S.name });
    this.goods(k, w, dx);
  }
  /* içine girilen dükkân: solda ve arkada reyonlar, sağda kasa. Ürünlerin kendisi dukkan.js içinde, yalnız yaklaşınca çizilir */
  room(k, w, D, p, dx, dw) {
    const B = this.B, S = SHOPS[k], f = B.f, x1 = w - p, P = plan(k, w, S.sells.length), solid = (a, b, c, e) => { const P = B._t(a, 0, b), Q = B._t(c, 0, e); this.solid(P[0], P[2], Q[0], Q[2]); };
    /* kabuk: zemin, duvar, tavan. Eşyalar icmekan.js içinde, yalnız yakınken çizilir */
    const duv = k === 'spot' ? 'brick' : 'ev'; B.box(P.zem[0], p, .16, -D, x1, .162, -.2, P.zem[1], 'dbflr'); B.box(duv, p, .16, -D, p + .02, 2.75, -.2, P.duv, 'bdul'); B.box(duv, x1 - .02, .16, -D, x1, 2.75, -.2, P.duv, 'bdur'); B.box(duv, p, .16, -D, x1, 2.75, -D + .024, P.duv, 'bdulr'); B.box('flat', p, 2.74, -D, x1, 2.75, -.24, k === 'spot' ? 0x2e2a26 : 0xefebe0, 'ublrf');
    if (P.alt) { const [m, c, h] = P.alt; B.box(m, p + .02, .16, -D + .024, p + .032, h, -.25, c, 'bdlf'); B.box(m, x1 - .032, .16, -D + .024, x1 - .02, h, -.25, c, 'bdrf'); B.box(m, p + .02, .16, -D + .024, x1 - .02, h, -D + .036, c, 'bdlr'); }
    if (k !== 'spot') { for (const [a, b, c, e] of [[p + .02, -D + .02, p + .05, -.25], [x1 - .05, -D + .02, x1 - .02, -.25], [p, -D + .02, x1, -D + .05]]) { B.box('wood', a, .16, b, c, .25, e, 0x8a7a66, 'd'); B.box('flat', a, 2.68, b, c, 2.74, e, 0xf4f0e6, 'u'); } }
    for (const q of P.sol) solid(...q); solid(0, -D, p, 0); solid(x1, -D, w, 0); solid(p, -.3, dx, -.02); solid(x1 - .1, -1.4, x1, -.02);
    const O = B._t(p, 0, -D), Q = B._t(x1, 0, 0), t = B._t(P.t[0], 0, P.t[1]), g0 = B._t(dx, 0, -.28), g1 = B._t(x1, 0, -.02), c = B._t(w / 2, 0, -D * .52);
    this.rooms.push({ P, w, id: k, name: S.name, r: f[0], ox: f[1], oz: f[3], till: { x: t[0], z: t[2] }, c: { x: c[0], z: c[2] }, box: { x0: Math.min(O[0], Q[0]), z0: Math.min(O[2], Q[2]), x1: Math.max(O[0], Q[0]), z1: Math.max(O[2], Q[2]) }, gate: { x0: Math.min(g0[0], g1[0]), z0: Math.min(g0[2], g1[2]), x1: Math.max(g0[0], g1[0]), z1: Math.max(g0[2], g1[2]) } });
    if (k === 'cay') { const q = this.rooms[this.rooms.length - 1]; q.tavla = [...B._t(1.5, 0, -1.55), ...B._t(1.5 + Math.cos(.5 + Math.PI / 2 * 3) * .66, 0, -1.55 + Math.sin(.5 + Math.PI / 2 * 3) * .66)]; }
    return P;
  }
  /* 2. Elci'nin cephesi: dükkân gibi değil, yarım inik kepenkli bir depo kapısı. Tabela, vitrin ve yan tabela yok */
  batak(o, gh) {
    const B = this.B, w = o.w, p = .42, dw = 1.3, dx = w - .45 - dw, x1 = w - p, D = ROOM, z = 0x8c7a6c;
    B.box('brick', 0, 0, -D, p, gh, 0, z, 'd'); B.box('brick', x1, 0, -D, w, gh, 0, z, 'd'); B.box('brick', p, 0, -.24, dx, gh, 0, z, 'd'); B.box('brick', dx, 2.42, -.24, x1, gh, 0, z, 'd');
    const P = this.room('spot', w, D, p, dx, dw); this.rooms[this.rooms.length - 1].amp = B._t(3.9, 0, -4.1); const DQ = (i, x, y, W, H, k = .02) => B.quad('decal', [[x, y, k], [x + W, y, k], [x + W, y + H, k], [x, y + H, k]], DUV(i), 0xffffff);
    for (const [i, x, y, W, H] of [[5, p, .16, 4.6, 1.5], [5, 4.6, .16, 4.6, 1.5], [6, p, 1.1, 4.6, 1.64], [6, 4.8, 1.1, 4.4, 1.64], [8, 4.3, .7, 1.5, 1.5]]) DQ(i, x, y, W, H, -D + .034); // is, rutubet, yazı
    B.box('metal', dx - .12, 2.3, 0, x1 + .12, 2.72, .3, 0x5a564f); for (let i = 0; i < 6; i++) B.box('metal', dx, 2.02 + i * .05, -.13, x1, 2.06 + i * .05, -.1, i % 2 ? 0x6e6a62 : 0x625e56); B.box('metal', dx, 1.99, -.14, x1, 2.03, -.08, 0x3a3834); for (const x of [dx - .06, x1]) B.box('iron', x, .14, -.02, x + .06, 2.3, .05, 0x34322e); // yukarı sarılmış kepenk
    B.box('iron', x1 - .1, .16, -1.36, x1 - .05, 2.0, -.16, 0x43403a); B.box('iron', x1 - .115, 1.0, -1.28, x1 - .1, 1.3, -1.22, 0x8a8478); // demir kapı
    B.box('paint', 2.2, 1.35, -.02, 3.5, 2.1, .01, 0x15120f); for (let i = 0; i < 4; i++) { const y = 1.38 + i * .18; B.box('wood', 2.05 + i % 2 * .06, y, .01, 3.62 - i % 3 * .05, y + .13, .035, [0x7a6248, 0x6a543e, 0x86704f, 0x725a42][i]); } // tahta çakılmış pencere
    DQ(8, 4.2, .3, 2.2, 2.2); DQ(11, .7, .75, 1.1, 1.1); DQ(15, 5.9, 2.1, 1.5, 1.4); DQ(12, 1.2, 1.9, 1.8, 1.7); DQ(6, p, 1.9, 4, 1.8, .016); DQ(6, 4.4, 1.9, 4.5, 1.8, .016); DQ(5, 0, .14, w, 1.4, .014); B.cyl('metal', .6, .14, gh, .06, .05, .05, 0x5a4a3c, 7);
    B.box('iron', dx + dw / 2 - .02, 2.9, 0, dx + dw / 2 + .02, 2.94, .2, 0x2a2826); const q = B._t(dx + dw / 2, 0, .2), a = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 9), new THREE.MeshBasicMaterial({ color: 0xff3a1c })); a.position.set(q[0], 2.84, q[2]); this.zn.s.add(a); this.goz = { m: a.material, a: 1 }; kaynak(q[0], 2.7, q[2], '#ff3a20', .9, 1.2, () => this.goz.a > .5);
    const E = B._t(dx + dw / 2, 0, .95), K = B._t(P.k[0], 0, P.k[1]); this.doors.push({ id: 'spot', x: E[0], z: E[2], kx: K[0], kz: K[2], ry: B.f[0] * Math.PI / 2 + P.k[2], name: SHOPS.spot.name });
  }
  goods(k, w, dx) {
    { const B = this.B, i = SK.indexOf(k), u = (i % 4) / 4, v = 1 - ((i / 4 | 0) + 1) / 3, X = w - .3, y = 3.86, U = [[u + .002, v + .003], [u + .248, v + .003], [u + .248, v + .33], [u + .002, v + .33]]; B.box('iron', X - .03, y + .84, 0, X + .03, y + .88, .95, 0x26282b); B.box('iron', X - .07, y, .16, X + .07, y + .82, .98, 0x2a2c30, 'lr'); B.quad('yan', [[X + .07, y, .98], [X + .07, y, .16], [X + .07, y + .82, .16], [X + .07, y + .82, .98]], U, 0xffffff); B.quad('yan', [[X - .07, y, .16], [X - .07, y, .98], [X - .07, y + .82, .98], [X - .07, y + .82, .16]], U, 0xffffff); // yan tabela
      const p = B._t(w / 2, 3.2, .3); kaynak(p[0], 3.2, p[2], SHOPS[k].isik ? SHOPS[k].isik : SHOPS[k].bg === '#f4f4f2' ? '#ff8f8f' : new THREE.Color(SHOPS[k].bg).lerp(new THREE.Color('#ffd9a0'), .45).multiplyScalar(1.6), 1.5, 1.1); const s = B._t(w / 2, 1.5, -.6); kaynak(s[0], 1.7, s[2], '#ffd9a4', 1.7, .75); }
    { const Z = { manav: [.45, 0, dx - 1.0, 1.35], bakkal: [.5, 0, 2.05, .56], antika: [.45, 0, 1.35, .55], }[k]; if (Z) { const p = this.B._t(Z[0], 0, Z[1]), q = this.B._t(Z[2], 0, Z[3]); this.solid(p[0], p[2], q[0], q[2]); } } // tezgâh ve kasaların içine girilmesin
    const B = this.B, R = this.R; const M = new THREE.Matrix4();
    const crate = (x, y, z, cols, r) => { const W = .52, D = .36; ES.kasaKutu(B, x, y, z, W, D); const nx = Math.floor(W / (r * 2)), nz = Math.floor(D / (r * 2)); for (let l = 0; l < 2; l++) for (let i = 0; i < nx - l; i++) for (let j = 0; j < nz - l; j++) { const k = .96 + R() * .12; B.geo('paint', ES.meyve(r, r > .058 ? 3 : 0), M.makeScale(k, k, k).setPosition(x + r + l * r + i * r * 2, y + .11 + l * r * 1.3 + r * .4, z + r + l * r + j * r * 2), R.p(cols)); } };
    if (k === 'manav') { const T = [[0xd9301c, 0xc92a18], [0xf08a1c, 0xf49a28], [0x4c8f34, 0x5fa03e], [0xf2c62e, 0xe8bd2a], [0x7a2240, 0x8a2c4c], [0xb8cf4a, 0xa3c03c]]; let q = 0; for (let s = 0; s < 3; s++) for (let x = .5; x < dx - 1.4; x += .56) { const y = .72 - s * .24, z = .12 + s * .4; if (s === 0) B.box('wood', x, .14, z, x + .53, y, z + .37, 0x8c6238); else B.box('wood', x, .14, z, x + .53, y, z + .37, 0x8c6238); crate(x, y, z, T[(q + s * 2) % 6], .045 + (q % 3) * .008); q++; } }
    if (k === 'kasap') for (let i = 0; i < 9; i++) { const g = new THREE.TorusGeometry(.13, .028, 5, 9); B.geo('paint', g, M.makeTranslation(.75 + i * .32, 2.1 - (i % 3) * .1, -.45), R.p([0x7a1f16, 0x8c2a1c, 0x6b1a12])); }
    if (k === 'bakkal') for (let i = 0; i < 6; i++) { const x = .55 + (i % 3) * .5, y = .14 + Math.floor(i / 3) * .3; CV.gazoz(B, x, y, .15, [0xb8382e, 0x3a6aa0, 0xb8382e, 0xd8ae3c, 0x3a6aa0, 0xb8382e][i]); }
    if (k === 'antika') CV.antika(B);
    if (k === '-') for (let i = 0; i < 3; i++) { B.box('wood', .5 + i * .8, .14, .1, 1.2 + i * .8, .75, .6, 0x8a6038); CV.kitapSira(B, R, .57 + i * .8, .75, .32, 9); }
  }

  building(x0, z0, x1, z1, floors, o) {
    if (o.mat === 'brick') o.color = [0xf2e0d0, 0xd9cabd, 0xffeedd][this.bld.length % 3]; // tuğlanın rengi dokusundan gelir
    if (!o.air) this.bld.push([x0, z0, x1, z1]);
    const B = this.B, gh = 3.7, fh = o.fh || 3.0, H = gh + floors * fh, F = o.f, t = .24; const ins = (s, y) => F[s] ? (y === 0 && F[s].mek ? F[s].md || MD : y === 0 && F[s].shop ? (SHOPS[F[s].shop].sells ? ROOM : 2.6) : t - .02) : 0;
    B.f = null; const g1 = gh + (o.from || 0) * fh; if (o.from) B.box('concrete', x0, g1 - .1, z0, x1, g1, z1, 0xe2dccf); for (const y of o.hollow ? [1] : [0, 1]) B.box(o.mat || 'plaster', x0 + ins('W', y), y ? g1 : 0, z0 + ins('N', y), x1 - ins('E', y), y ? H : gh, z1 - ins('S', y), o.color, y ? (o.roof ? 'd' : 'd') : 'du');
    for (const s of ['S', 'E', 'N', 'W']) if (F[s]) { const w = (s === 'S' || s === 'N') ? x1 - x0 : z1 - z0, org = { S: [0, x0, z1], E: [1, x1, z1], N: [2, x1, z0], W: [3, x0, z0] }[s]; B.frame(org[0], org[1], 0, org[2]); const z = B.zone; if (F[s].zone) B.zone = F[s].zone; this.facade(Object.assign({ w, floors, fh, from: o.from || 0, color: o.color, mat: o.mat, trim: o.trim, far: o.far }, o.d || {}, F[s])); B.zone = z; }
    B.f = null;
    if (o.roof) { const e = .45, h = Math.min(x1 - x0, z1 - z0) * .22, ax = (x0 + x1) / 2, y = H + .28, alongX = (x1 - x0) >= (z1 - z0), i = Math.min(x1 - x0, z1 - z0) / 2, az = (z0 + z1) / 2; const a = [x0 - e, y, z1 + e], b = [x1 + e, y, z1 + e], c = [x1 + e, y, z0 - e], d = [x0 - e, y, z0 - e]; const r0 = alongX ? [x0 + i, y + h, az] : [ax, y + h, z1 - i], r1 = alongX ? [x1 - i, y + h, az] : [ax, y + h, z0 + i]; const uv = (p, q) => [p / 2, q / 2]; const L = Math.hypot(i, h);
      const Q4 = (P, w) => B.quad('roof', P, [uv(0, 0), uv(w, 0), uv(w - i, L), uv(i, L)], 0xffffff); if (alongX) { Q4([a, b, r1, r0], x1 - x0); Q4([c, d, r0, r1], x1 - x0); B.quad('roof', [b, c, r1, r1], [uv(0, 0), uv(z1 - z0, 0), uv(i, L), uv(i, L)], 0xffffff); B.quad('roof', [d, a, r0, r0], [uv(0, 0), uv(z1 - z0, 0), uv(i, L), uv(i, L)], 0xffffff); } else { Q4([b, c, r1, r0], z1 - z0); Q4([d, a, r0, r1], z1 - z0); B.quad('roof', [a, b, r0, r0], [uv(0, 0), uv(x1 - x0, 0), uv(i, L), uv(i, L)], 0xffffff); B.quad('roof', [c, d, r1, r1], [uv(0, 0), uv(x1 - x0, 0), uv(i, L), uv(i, L)], 0xffffff); } }
    else { for (const [a, b, c, d] of [[x0, z0, x1, z0 + .2], [x0, z1 - .2, x1, z1], [x0, z0, x0 + .2, z1], [x1 - .2, z0, x1, z1]]) B.box('plaster', a, H, b, c, H + .9, d, o.color, 'd'); const R = this.R; if (!o.far) { const X = Math.min(x0 + 1.5 + R() * 3, x1 - 1), Z = (z0 + z1) / 2; B.cyl('metal', X, H, H + 1.7, Z, .55, .55, 0xc8ccd0, 14); for (let i = 0; i < 3; i++) { const x = X + 1.4 + i * 1.6, z = Math.min(Z + i * .7, z1 - .8); if (x > x1 - .7) break; /* dar çatıda dışarı taşan çanak havada kalıyordu */ B.cyl('iron', x, H, H + 1.34, z, .03, .03, 0x555555, 5); canak(B, x, H + 1.3, z, .42, 0xe4e4e0); } } }
    if (!o.hollow) { const q = (k) => F[k] ? F[k].mek ? F[k].md || MD : F[k].shop && SHOPS[F[k].shop].sells ? ROOM : 0 : 0; this.solid(x0 + q('W'), z0 + q('N'), x1 - q('E'), z1 - q('S')); }
  }
  /* ara sokak: eczanenin yanından girilen dar çıkmaz. 2. Elci dipte, caddeden görünmez */
  ara(z1) {
    const B = this.B, R0 = this.R, { x0, x1, z0, z2 } = ARA, kir = { far: 1, plain: 1, frame: 0x4a4038 }; this.R = rng(4177); B.zone = 's';
    this.building(12, z1, x0, z2, 3, { color: 0xa39a8c, mat: 'brick', far: 1, f: { E: kir } }); this.building(12, z2, 33, z2 + 5, 3, { color: 0x9a9184, far: 1, f: { N: kir } });
    this.building(x1, z1, 33, z2, 2, { color: 0x8f877a, f: { W: { shop: 'spot', frame: 0x3a342e, base: 'plaster', scol: 0x7c7468, sf: 0x1d1d20 } } });
    const zd = (i, x, z, w, h, a = 0, c = 0xffffff, y = .147) => { B.f = null; B.zone = 's'; this.decal(i, x, z, w, h, a, c, y); }, dv = (r, x, z, i, u, y, w, h = w, c = 0xffffff) => { B.zone = 's'; B.frame(r, x, 0, z); B.quad('decal', [[u, y, .026], [u + w, y, .026], [u + w, y + h, .026], [u, y + h, .026]], DUV(i), c); B.f = null; };
    // yer: kararmış parke, orta oluk, yağ ve su lekeleri
    B.box('cobble', x0, .1, z0, x1, .14, z2, 0x9c968c, 'd'); B.box('iron', 21.36, .13, z0 + .6, 21.64, .146, z2 - .6, 0x55524c, 'd');
    for (let i = 0; i < 11; i++) zd([2, 7, 1][i % 3], x0 + .9 + (i * 1.37) % 2.4, z0 + 1 + i * 1.5, 1.5, 1.3, i * 1.9, i % 3 === 2 ? 0x8a8a90 : 0xffffff, .147 + i * .0004); for (const [x, a] of [[x0 + .55, -Math.PI / 2], [x1 - .55, Math.PI / 2]]) for (let z = z0; z < z2 - 5; z += 6) zd(5, x, z + 3, 6, 1.1, a, 0xffffff, .152);
    // duvarlar: yazılamalar, yırtık afişler, klima akıntısı (E: batı duvarı, W: doğu duvarı, N: dip)
    for (const [u, i, w] of [[5.85, 10, 2]]) dv(1, x0, z1, i, u, .5, w); for (const [u, i, w] of [[6.4, 9, 2.3]]) dv(1, x0, z2, i, u, .55, w); for (const [u, i, w] of [[5.85, 8, 2]]) dv(3, x1, z0, i, u, .5, w); dv(2, x1, z2, 10, .25, .8, 2, 2); dv(2, x1, z2, 11, 2.7, .7, 1.1);
    for (const [r, x, z, u, y] of [[1, x0, z1, 5.2, 2.75], [1, x0, z2, 4.4, 2.8], [3, x1, z0, 1.6, 2.7], [3, x1, z0, 5, 3.3]]) { B.zone = 's'; B.frame(r, x, 0, z); ES.klima(B, u, y); B.quad('decal', [[u, y - 1.1, .03], [u + .8, y - 1.1, .03], [u + .8, y + .05, .03], [u, y + .05, .03]], DUV(13), 0xffffff); B.f = null; }
    { B.zone = 's'; B.frame(2, x1, 0, z2); B.box('metal', 2.75, .14, 0, 3.75, 2.3, .07, 0x4d5355, 'b'); B.box('iron', 2.68, .14, 0, 2.75, 2.37, .1, 0x2b2d2f, 'b'); B.box('iron', 3.75, .14, 0, 3.82, 2.37, .1, 0x2b2d2f, 'b'); B.box('iron', 2.68, 2.3, 0, 3.82, 2.37, .1, 0x2b2d2f, 'b'); B.box('iron', 2.86, 1.05, .07, 2.9, 1.3, .12, 0x9aa0a2); B.f = null; } // dipte kilitli demir kapı
    // çöp konteyneri, torbalar, koliler, palet ve kasalar: hepsi batı duvarında, yürüyüş yolu boş
    const zk = z0 + 5.4; B.zone = 's'; B.frame(1, x0 + .62, 0, zk); ES.konteyner(B, 0, 0, 0x39463f); B.f = null; this.solid(x0, zk - .78, x0 + 1.2, zk + .78);
    for (const [x, z, s] of [[.4, 3.9, 1.05], [.85, 4.25, .85], [.42, 7, 1], [3.6, 1.2, .95], [.42, 11.3, 1.1], [.8, 11.8, .9]]) { B.zone = 's'; CV.cop(B, x0 + x, z0 + z, s); } this.solid(x0, z0 + 3.6, x0 + .9, z0 + 4.6); this.solid(x0, z0 + 11, x0 + .8, z0 + 12.1);
    for (const [x, y, z, w, h] of [[.42, .14, 9.6, .62, .42], [.4, .56, 9.62, .5, .34], [.44, .14, 10.4, .5, .5], [.4, .64, 10.36, .4, .28], [.98, .14, 9.8, .42, .3]]) { B.zone = 's'; ES.koli(B, x0 + x, y, z0 + z, w, h); } this.solid(x0, z0 + 9.2, x0 + .95, z0 + 10.8);
    B.zone = 's'; for (let i = 0; i < 5; i++) for (const q of [0, .26, .52, .78]) B.box('wood', x0 + .05 + q, .15 + i * .13, z0 + 12.4, x0 + .25 + q, .18 + i * .13, z0 + 13.6, [0x8a6a48, 0x7a5c3e][(i + q * 4) % 2 | 0]); for (let i = 0; i < 5; i++) for (const z of [12.42, 12.95, 13.48]) B.box('wood', x0 + .05, .18 + i * .13, z0 + z, x0 + 1.03, .28 + i * .13, z0 + z + .1, 0x6e5238); this.solid(x0, z0 + 12.4, x0 + 1.05, z0 + 13.6); // paletler
    for (let i = 0; i < 4; i++) B.geo('flat', new THREE.TorusGeometry(.27, .1, 8, 18).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x0 + .45, .24 + i * .19, z0 + 15.2), 0x1c1c1e); this.solid(x0, z0 + 14.8, x0 + .85, z0 + 15.6); // lastikler
    // üstte brandalar ve sarkan kablolar
    B.zone = 's'; for (const [z, d, y, c] of [[z0 + 2.2, 2.6, 5.3, 0x3f5560], [z1 + 1.6, 3.4, 4.7, 0x5a4a3a]]) for (let i = 0; i < 6; i++) { const f = (t) => y - Math.sin(t * Math.PI) * .45, a = i / 6, b = (i + 1) / 6, X = (t) => x0 + (x1 - x0) * t; for (const p of [[[X(a), f(a), z + d], [X(b), f(b), z + d], [X(b), f(b) + .15, z], [X(a), f(a) + .15, z]], [[X(a), f(a) + .15, z], [X(b), f(b) + .15, z], [X(b), f(b), z + d], [X(a), f(a), z + d]]]) B.quad('cloth', p, [[0, 0], [1, 0], [1, 1], [0, 1]], c); }
    for (let k = 0; k < 7; k++) { const z = z0 + 1.2 + k * 2.4, y = 4 + (k * 7 % 5) * .5; let p = [x0, y, z]; for (let i = 1; i <= 6; i++) { const t = i / 6, q = [x0 + (x1 - x0) * t, y + (k % 2 ? .4 : -.3) * t - Math.sin(t * Math.PI) * .35, z + (k % 3 - 1) * t]; B.quad('flat', [[p[0], p[1] - .014, p[2]], [q[0], q[1] - .014, q[2]], [q[0], q[1] + .014, q[2]], [p[0], p[1] + .014, p[2]]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0x17181a, [21, z]); B.quad('flat', [[q[0], q[1] - .014, q[2]], [p[0], p[1] - .014, p[2]], [p[0], p[1] + .014, p[2]], [q[0], q[1] + .014, q[2]]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0x17181a, [21, z]); p = q; } }
    // ışık: ağızda ölgün armatür, dükkânın üstünde ışık, dip duvarda göz kırpan kırmızı neon
    B.zone = 's'; B.box('iron', x0, 3.3, z0 + 8.6, x0 + .5, 3.35, z0 + 8.65, 0x2a2c2e); B.box('lamp', x0 + .38, 3.16, z0 + 8.52, x0 + .62, 3.3, z0 + 8.74, 0xffd9a0); this.lamps.push(new THREE.Vector3(x0 + .6, 3.1, z0 + 8.6)); this.lamps.push(new THREE.Vector3(x1 - .5, 3.3, z2 - 1.2));
    // caddedeki tek ipucu: köşeye çakılmış mukavva
    const m = this.sprite('2.EL →', '#2a211a', '#b08a5a', x1 + .36, 1.95, z0 - .14, Math.PI + .06, .62, .3); m.rotation.z = .05; this.goren = { x: x1 - .45, z: z0 + 2.4 };
    B.f = null; this.R = R0;
  }
  /* kör yan duvar: iki bina arasındaki boşluğa bakan sıvalı yüz */
  blind(x, d, z0, z1, H) { // d: duvarın baktığı yön (+1 doğu, -1 batı)
    const B = this.B, R = this.R, w = z1 - z0; B.zone = ''; B.frame(d > 0 ? 1 : 3, x, 0, d > 0 ? z1 : z0); const G = (y0, y1, i) => B.quad('decal', [[0, y0, .014], [w, y0, .014], [w, y1, .014], [0, y1, .014]], DUV(i), 0xffffff); G(.14, 1.7, 5); 
    for (let i = 0; i < 3; i++) { const X = 1 + i * 2.9 + R() * .6, Y = 2.5 + (i % 2) * .1; ES.klima(B, X, Y); B.box('flat', X + .78, .2, .01, X + .82, Y, .05, 0xd8d6cf, 'b'); } B.cyl('metal', w * .55, .2, H, .07, .05, .05, 0x96958f, 6); B.f = null;
  }
  blocks() {
    const KM = MH.MERKEZ, C = [0xd9c8a8, 0xc9a48c, 0xbfc4b6, 0xe0d8c6, 0xb98a74, 0xb4bec2, 0xd8c9a2, 0xcdb0a2, 0xcbc2b2, 0xb8ada0], fr = [0xecebe6, 0x5a4032, 0xecebe6, 0x353d3a], B = this.B;
    let q = 0; const st = () => C[q++ % C.length];
    const style = (i) => [{ bal: 1, bs: i % 2 }, { arch: 1, belt: 1, shutter: [0x4f6156, 0x66503f, 0x53626f][i % 3] }, { cumba: [0x80604a, 0x66776f, 0x94604f, 0xb9ab86][i % 4] }, { bal: 1, bw: 1, solid: 0xddd6c8 }, { belt: 1, bal: 1, bs: 1 - i % 2, arch: 1 }][i % 5], S0 = Object.values(SITES).map((t) => this.slot(t)).sort((a, b) => a[0] - b[0]);
    /* üst blok: apartmanlar. Bir cephe kuzey caddeye, bir cephe geçide bakar; üçüncüsü içine girilebilen ev */
    const hz = HOUSE_Z, end = { far: 1, plain: 1, arch: 1 }; [[-BX, -19, 4], [-19, -6.8, 3], [-6.8, 4.8, 3], [4.8, 17.5, 4], [17.5, BX, 3]].forEach(([a, b, n], i) => {
      const home = i === 2, f = { N: Object.assign({ frame: fr[i % 4], zone: 'n' }, style(i + 3), i === 4 ? { shop: 'antika' } : {}), S: Object.assign({ frame: fr[(i + 1) % 4] }, home ? { bal: 1, bs: 0 } : style(i), KM.ust[i] && KM.ust[i][0] === 'S' ? KM.ust[i][1] : {}) }; if (KM.ust[i] && KM.ust[i][0] === 'N') Object.assign(f.N, KM.ust[i][1]); if (i === 0) f.W = end; if (i === 4) f.E = end; this.building(a, -17, b, hz, n, { color: home ? 0xc99a82 : st(), mat: i === 3 ? 'brick' : 'plaster', roof: n < 4, f }); });
    /* alt blok: apartmanlar ve araları büfe yerleri. Market caddeye, çay ocağı geçitteki çay bahçesine bakar */
    const ed = [-BX, ...S0.flat(), BX]; ['', 'bakkal', '', ''].forEach((k, i) => { const a = ed[i * 2], b = ed[i * 2 + 1], n = [3, 2, 3, 3][i], H = 3.7 + n * 3, f = { S: Object.assign(k ? { shop: k } : {}, { frame: fr[i % 4], zone: 's' }, style(i + 1)), N: Object.assign(i === 2 ? { shop: 'cay' } : { door: false }, { frame: fr[(i + 2) % 4] }, i % 2 ? { bal: 1, bs: 1 } : { belt: 1 }) }; if (KM.alt[i]) Object.assign(f[KM.alt[i][0]], KM.alt[i][1]); if (i === 0) f.W = end; if (i === 3) f.E = end; this.building(a, 1, b, FRONT_Z, n, { color: [0xe0d2b4, 0xc9917a, 0xbfc8c4, 0xd6c4a6][i], mat: i === 1 ? 'brick' : 'plaster', roof: i !== 2, f }); if (i) this.blind(a, -1, 1, FRONT_Z, 3.6); if (i < 3) this.blind(b, 1, 1, FRONT_Z, 3.6); });
    this.over(style, fr);
    /* halka yolun dış kıyısı. Dükkânlar dört caddeye dağılmıştır, araları konut */
    const zs = CZ + OZ + WALK, zn = CZ - OZ - WALK, X = OX + WALK; const row = (L, z0, z1, side) => L.forEach(([a, b, n, k, sh, yan], i) => { const mk = !k && KM[side === 'N' ? 'guney' : 'kuzey'][i], f = k ? { shop: k, shut: sh } : mk ? { mek: mk } : {}, uz = !k && (side === 'S' || a < -40 || a > 28) ? 1 : 0; this.building(a, z0, b, z1, n, { color: st(), mat: i % 5 === 3 ? 'brick' : 'plaster', roof: n < 4 || i % 3 === 0, far: uz, f: { [side]: Object.assign(f, k || mk ? { frame: fr[i % 4], far: mk ? uz : 0 } : { far: uz, door: false }, style(i + (k ? 1 : 2))), ...(yan ? { [yan]: { far: 1, plain: 1, frame: 0x4a4038 } } : {}) } }); });
    B.zone = 's'; row([[-X - .5, -36.5, 3], [-36.5, -27, 4], [-27, -18, 3, 'mobilya'], [-18, -9, 2], [-9, 1, 4], [1, 10, 3], [10, ARA.x0, 4, 'eczane', 0, 'E'], [ARA.x1, 29.5, 3, '', 0, 'W'], [29.5, 42, 4], [42, 53, 3], [53, 64, 4], [64, 76.5, 3]], zs, zs + 8, 'N'); this.building(-X - 7, zs, -X, zs + 8, 4, { color: 0xc9b79c, f: {} }); this.ara(zs + 8);
    B.zone = 'n'; row([[-76.5, -64, 3], [-64, -53, 4], [-53, -42, 3], [-42, -31, 4], [-31, -20, 3, 'manav'], [-20, -9, 4], [-9, 2, 3], [2, 13, 4, 'nalbur'], [13, 24, 3], [24, 35, 4], [35, X, 3]], zn - 8, zn, 'S'); this.building(X, zn - 8, X + 7, zn, 4, { color: 0xb8ada0, f: {} });
    for (const s of [-1, 1]) { // batı ve doğu sırası (birbirinin yarım tur dönmüşü) ile kolların kıyıları
      const F = (a, b, c, d) => s < 0 ? [a, b, c, d] : [-c, 2 * CZ - d, -a, 2 * CZ - b], sd = s < 0 ? 'E' : 'W', up = s < 0 ? 'N' : 'S', V = [CZ - IZ + WALK, -6, 5.5, 17, zs]; for (let i = 0; i < 4; i++) { const k = (s < 0 ? ['firin', '', 'berber', ''] : ['', 'kasap', '', 'lokanta'])[i], f = { [sd]: Object.assign(k ? { shop: k } : { far: 1, door: false }, { frame: fr[i % 4] }, style(i + (s < 0 ? 1 : 3))) }; if (!i) f[up] = { far: 1, plain: 1, arch: 1 }; B.zone = ''; const gc = i === (s < 0 ? 1 : 2), mk = !k && !gc && KM[s < 0 ? 'bati' : 'dogu'][i]; if (mk) Object.assign(f[sd], { mek: mk }); this.building(...F(-X - 7, V[i] + (gc && s > 0 ? 3.5 : 0), -X, V[i + 1] - (gc && s < 0 ? 3.5 : 0)), [4, 3, 3, 4][(i + (s > 0)) % 4], { color: st(), roof: i % 2, far: !k, f }); }
    }
    /* arkadaki mahalle: gökyüzüne karşı yükselen uzak binalar */
    /* haritanın altındaki asıl zemin: bina aralarından bakınca boşluk değil çimenlik görünür */
    B.zone = ''; B.f = null; B.quad('grass', [[-200, -.07, 140], [104, -.07, 140], [104, -.07, -140], [-200, -.07, -140]], [[-50, 35], [26, 35], [26, -35], [-50, -35]], 0xb2b896, [0, 0]);
    const R = this.R; B.zone = ''; B.f = null; for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const z = CZ + s * (-84 + i * 12), x = s * (s > 0 && Math.abs(z) < 40 ? 204 + (i * 17) % 9 : 130 + (i * 17) % 22), w = R.r(9, 15), d = R.r(9, 14), H = R.r(19, 31), c = C[(i * 3 + (s > 0)) % 10], F = (P, l) => B.quad('uzak', P, [[0, 0], [l / 11, 0], [l / 11, H / 12], [0, H / 12]], c, [x, z]); F([[x - w / 2, 0, z + d / 2], [x + w / 2, 0, z + d / 2], [x + w / 2, H, z + d / 2], [x - w / 2, H, z + d / 2]], w); F([[x + w / 2, 0, z - d / 2], [x - w / 2, 0, z - d / 2], [x - w / 2, H, z - d / 2], [x + w / 2, H, z - d / 2]], w); F([[x + w / 2, 0, z + d / 2], [x + w / 2, 0, z - d / 2], [x + w / 2, H, z - d / 2], [x + w / 2, H, z + d / 2]], d); F([[x - w / 2, 0, z - d / 2], [x - w / 2, 0, z + d / 2], [x - w / 2, H, z + d / 2], [x - w / 2, H, z - d / 2]], d); B.box('flat', x - w / 2 - .2, H, z - d / 2 - .2, x + w / 2 + .2, H + .5, z + d / 2 + .2, 0xa9a196); B.box('flat', x - w * .2, H + .5, z - d * .2, x + w * .15, H + 2.7, z + d * .2, 0xb8b0a4, 'd'); }
  }
  /* büfelerin üstündeki apartmanlar: zemin katta büfe, arka salon ve geçide çıkan pasaj, üstte daireler */
  over(style, fr) {
    const B = this.B, F = FRONT_Z; this.slots = [];
    Object.values(SITES).forEach((t, i) => { const [a, b] = this.slot(t), g = t.x - 2.75 - t.w, n = [3, 4, 3][i]; this.slots.push([a, b]); const fs = Object.assign({ air: 1, frame: fr[(i + 1) % 4] }, style([3, 0, 4][i])), fn = Object.assign({ air: 1, frame: fr[i % 4] }, style(i + 4)); this.kapaliKat(Object.keys(SITES)[i], a, b, SIVA[i], fs, fn, i); this.building(a, 1, b, F, n, { from: 1, color: SIVA[i], mat: 'plaster', roof: n < 4, hollow: 1, air: 1, f: { S: Object.assign({ zone: 's' }, fs), N: fn } });
      B.f = null; B.zone = '';
      /* büfeyi saran taşıyıcı duvarlar: ölçüler büfenin yerel ekseninde, sıva üst katla aynı. İç duvarlar bu kütleye boşluksuz değer */
      const pc = SIVA[i], w = t.w, X1 = 2.7 + w, H = 3.46, X = (m, x0, y0, z0, x1, y1, z1, c) => B.box(m, t.x - x1, y0 + .14, t.z - z1, t.x - x0, y1 + .14, t.z - z0, c), sol = (x0, z0, x1, z1) => this.solid(t.x - x1, t.z - z1, t.x - x0, t.z - z0), st = 0xcfc4b2;
      X('plaster', X1, 0, FACE, 3.35 + w, H, REAR, pc); X('plaster', -2.87, 0, FACE, -2.7, H, 5.5, pc); X('plaster', -2.7, 0, FACE, -2.6, 2.72, -.66, pc); X('plaster', 2.6 + w, 0, FACE, X1, 2.72, -.66, pc); X('plaster', -2.7, 2.72, FACE, X1, H, -.62, pc);
      X('plaster', -2.7, 2.72, 5.4, X1, H, 5.5, pc); X('plaster', -2.87, 2.75, 5.5, -2.7, H, REAR, pc); X('plaster', -2.7, 2.86, 8.98, X1, H, REAR, pc); X('plaster', -2.87, 0, 8.9, -2.7, 2.75, REAR, pc);
      X('stone', 2.6 + w, 0, FACE - .03, 3.35 + w, .62, FACE, st); X('stone', -2.9, 0, FACE - .03, -2.6, .62, FACE, st); X('stone', -2.9, 0, FACE, -2.87, .62, 5.5, st); X('stone', X1, 0, REAR, 3.35 + w, .62, REAR + .03, st); X('stone', -2.6, 0, FACE - .03, 2.6 + w, .03, -.62, 0xbfb6a6); // taş etek ve eşik
      sol(2.6 + w, FACE - .03, 3.35 + w, REAR + .03); sol(-2.9, FACE - .03, -2.6, 5.5); sol(-2.87, 8.9, -2.7, REAR);
      const p = t.x + 2.87; B.box('plaster', p, 2.95, F - .3, b, 3.6, F, pc); B.box('plaster', p, 2.95, 1, b, 3.6, 1.3, pc); for (const z of [3.2, 6, 8.8]) { B.box('lamp', (p + b) / 2 - .16, 3.52, z - .16, (p + b) / 2 + .16, 3.6, z + .16, 0xfff1d4); }
      B.zone = 's'; TB.harf(this, 'PASAJ', { x: (p + b) / 2, y: 3.12, z: F + .05, h: .3, en: 1.3, metal: .3, c: 0x2a2e32, isik: 0xffb84a }); B.zone = ''; TB.harf(this, 'PASAJ', { x: (p + b) / 2, y: 3.12, z: .95, ry: Math.PI, h: .3, en: 1.3, metal: .3, c: 0x2a2e32, isik: 0xffb84a }); });
  }
  /* büfenin üstündeki birinci kat ayrı gruptadır: üst kat açılınca yerini kiosk.js'teki gerçek kat alır. S cadde cephesi, N arka cephe, T döşeme */
  kapaliKat(id, a, b, color, fs, fn, i) {
    const B0 = this.B, R0 = this.R, q = {}; this.R = rng(900 + i); const yap = (k, p, f) => { q[k] = new THREE.Group(); p.add(q[k]); this.B = new Batch(1e6, B0.alias); f(this.B); this.B.flush(q[k], MAT, { glass: 1, lamp: 1, decal: 1 }); };
    yap('S', this.zn.s, (B) => { B.frame(0, a, 0, FRONT_Z); this.facade(Object.assign({ w: b - a, floors: 1, only: 1, color }, fs)); }); yap('N', this.g, (B) => { B.frame(2, b, 0, 1); this.facade(Object.assign({ w: b - a, floors: 1, only: 1, color }, fn)); }); yap('T', this.g, (B) => { B.f = null; B.box('concrete', a, 3.6, 1, b, 3.7, FRONT_Z, 0xe2dccf); });
    this.B = B0; this.R = R0; (this.kat = this.kat || {})[id] = q;
  }
  /* yan mahalle uzaktan bakınca: bina, yol ve ağaç çizilir; tabela, çıkartma, iç mekân gibi ayrıntı yaklaşınca gelir */
  uzakYan(p) {
    if (!this.yanL) { const G = new Set(['plaster', 'brick', 'stone', 'roof', 'grass', 'asphalt', 'paver', 'cloth', 'win', 'ev', 'bark', 'yaprak', 'uzak'].map((k) => MAT[k])), I = new Set(this.inc.map((q) => q.m)), v = new THREE.Vector3(); this.yanL = []; for (const k of ['w', 'e']) { this.zn[k].updateMatrixWorld(true); this.zn[k].traverse((m) => { if (!m.isMesh || m.isInstancedMesh) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; v.copy(b.center).applyMatrix4(m.matrixWorld); this.yanL.push({ m, x: v.x, z: v.z, r: Math.min(30, b.radius), l: m.layers.mask, u: G.has(m.material) && !I.has(m) ? 110 : 40 }); }); } }
    for (const q of this.yanL) q.m.layers.mask = Math.hypot(q.x - p.x, q.z - p.z) - q.r < q.u ? q.l : 0;
  }
  katAc(id, n) { for (const k in this.kat) { const q = this.kat[k], m = k === id ? n : 0; q.S.visible = m < 2; q.N.visible = q.T.visible = m < 1; } }
  /* duvar ya da direk levhası (rot: baktığı yön) */
  plate(i, x, y, z, r, s = .6, h = s) { const B = this.B; B.frame(r, x, y, z); B.quad('plate', [[-s / 2, -h / 2, .012], [s / 2, -h / 2, .012], [s / 2, h / 2, .012], [-s / 2, h / 2, .012]], PUV(i), 0xffffff); B.box('metal', -s / 2, -h / 2, -.012, s / 2, h / 2, .01, 0x8d9296, 'f'); B.f = null; }

  /* ---------- Ihlamur Geçidi: iki blok arasındaki yaya sokağı ---------- */
  square() {
    const B = this.B, M = new THREE.Matrix4(); B.f = null; B.zone = '';
    // çeşme
    const fx = -9.4, fz = -1.1; CV.cesme(B, fx, fz);
    this.solid(fx - 1.2, fz - 1.2, fx + 1.2, fz + 1.2); this.birds = [-19.5, -5.8, -12.4, -.4]; this.fountain = new THREE.Vector3(fx, 1.5, fz);
    // banklar
    const bench = (x, z, r) => { B.frame(r, x, .14, z); ES.bank(B); B.f = null; const s = r % 2 ? [.35, .85] : [.85, .35]; this.solid(x - s[0], z - s[1], x + s[0], z + s[1]); };
    for (const x of [-16.4, -9, 7.4, 14.6]) bench(x, HOUSE_Z + .6, 0);
    // çay bahçesi: masa ve tabureler
    this.seats = []; for (const [x, z] of [[5.4, -.7], [7.4, -.95], [9.4, -.7]]) { CV.cayMasa(B, x, z); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x, X = x + Math.cos(a) * .8, Z = z + Math.sin(a) * .8; CV.tabure(B, X, Z); this.seats.push({ x: X, z: Z, ry: Math.atan2(x - X, z - Z), y: .59 }); this.solid(X - .13, Z - .13, X + .13, Z + .13); CV.cayBardak(B, x + Math.cos(a) * .24, .821, z + Math.sin(a) * .24); } this.solid(x - .5, z - .5, x + .5, z + .5); }
    // çiçeklikler
    for (const [x, z] of [[-29.2, -1.2], [29.2, -1.2], [29.2, -4.8]]) { CV.tasCiceklik(B, x, z); for (let i = 0; i < 6; i++) B.geo('yaprak', yumak(.2, 6), M.makeTranslation(x - .42 + i * .17, .7, z - .1 + (i % 2) * .2), this.R.p([0xd4e4b4, 0xe8eccc, 0xb8cc9a])); for (let i = 0; i < 18; i++) { const cr = .055 + this.R() * .025, cx = x - .48 + this.R() * .96, cy = .84 + this.R() * .16, cz = z - .24 + this.R() * .48; CV.cicekKoy(B, cx, cy, cz, cr, this.R.p([0xe0485c, 0xf4cc4a, 0xf09ab4]), i); } this.solid(x - .55, z - .3, x + .55, z + .3); }
    // bayrak flamaları
    const flag = (x0, y0, z0, x1, y1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .62); let p = null; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * .9; if (p) { const c = [0xa84440, 0xe8e2d6, 0x56788a, 0xc4a050][i % 4]; B.quad('cloth', [[p[0], p[1], p[2]], [(p[0] + x) / 2, (p[1] + y) / 2 - .34, (p[2] + z) / 2], [(p[0] + x) / 2, (p[1] + y) / 2 - .34, (p[2] + z) / 2], [x, y, z]], [[0, 0], [1, 0], [1, 1], [0, 1]], c); } p = [x, y, z]; } };
    flag(-12, 6.8, HOUSE_Z, -6, 6.4, 1); flag(6, 6.6, 1, 13, 6.9, HOUSE_Z);
  }
  lampPost(x, z, r) {
    const B = this.B; B.frame(r, x, .14, z); ES.fener(B); const p = B._t(0, 3.8, .75); this.lamps.push(new THREE.Vector3(p[0], p[1], p[2])); B.f = null; this.solid(x - .12, z - .12, x + .12, z + .12);
  }
  /* galvaniz sokak lambası */
  steelLamp(x, z, r) { const B = this.B; B.zone = this.zoneOf(z); B.frame(r, x, .14, z); ES.direk(B); const p = B._t(0, 5.4, 1.5); this.lamps.push(new THREE.Vector3(p[0], p[1], p[2])); B.f = null; this.solid(x - .1, z - .1, x + .1, z + .1); }
  /* saksı */
  pot(x, z, s = 1) { const B = this.B, R = this.R; B.zone = this.zoneOf(z); B.f = null; ES.saksi(B, x, z, s, 0xa85c38); for (let i = 0; i < 4; i++) B.geo('yaprak', yumak(.22 * s, 7), new THREE.Matrix4().makeTranslation(x + R.r(-.09, .09) * s, .14 + (.46 + i * .11) * s, z + R.r(-.09, .09) * s), R.p([0xd4e4b4, 0xe8eccc, 0xb8cc9a])); if (R() < .5) for (let i = 0; i < 7; i++) { const cx = R.r(-.24, .24), cy = .62 + R() * .36, cz = R.r(-.24, .24); CV.cicekKoy(B, x + cx * s, .14 + cy * s, z + cz * s, .058 * s, R.p([0xd8566a, 0xf0b0c4, 0xf6ece0]), i); } this.solid(x - .16 * s, z - .16 * s, x + .16 * s, z + .16 * s); }
  /* ayaklı menü panosu */
  board(x, z, i, r) { const B = this.B; B.zone = this.zoneOf(z); for (const s of [0, 2]) { B.frame(r + s, x, .14, z); const P = [[-.3, .06, .24], [.3, .06, .24], [.3, .98, .03], [-.3, .98, .03]]; B.quad('plate', P, PUV(i), 0xffffff); } B.f = null; this.solid(x - .28, z - .28, x + .28, z + .28); }
  props() {
    const B = this.B, w = CZ + OZ + .5, n = CZ - OZ - .5; B.f = null;
    for (const x of [-23.6, -7.2, 9.4, 23.4]) this.steelLamp(x, 15.45, 0); for (const x of [-37, -20.5, .2, 18, 35]) this.steelLamp(x, w, 2); for (const x of [-25, -7, 11, 27]) this.steelLamp(x, -20.45, 2); for (const x of [-33, -15, 3, 21]) this.steelLamp(x, n, 0); for (const z of [-9, 7]) { this.steelLamp(-33.45, z, 3); this.steelLamp(33.45, z, 1); } for (const z of [-5.8, 16.6]) { this.steelLamp(-43.1, z, 1); this.steelLamp(43.1, 2 * CZ - z, 3); }
    B.zone = ''; for (const x of [-20.2, 2.4, 20.4]) this.lampPost(x, HOUSE_Z + .55, 0);
    // çöp ve geri dönüşüm noktası (geçidin batı ağzı, fırının arka duvarı)
    B.zone = ''; { const z = .42; for (const [x, c] of [[-28.6, 0x3b6b4a], [-26.9, 0x3b6b4a]]) ES.konteyner(B, x, z, c); for (const [i, x, c] of [[5, -25.5, 0x2563a8], [6, -24.7, 0xd9a213], [7, -23.9, 0x2f8048]]) { ES.kumbara(B, x, z, c); this.plate(i, x, .72, z - .31, 2, .44); } this.solid(-29.35, -.12, -23.5, 1); this.decal(2, -27.6, -.5, 2.4, 1.6, 0, 0xffffff, .148); this.decal(7, -25, -.7, 1.8, 1.4, 1, 0xffffff, .149); }
    for (const [x, z] of [[-11.4, 15.3], [21.6, 15.3], [-6, w], [26.4, w], [6, -20.3], [29, -6.3]]) { B.zone = this.zoneOf(z); ES.kova(B, x, z); this.solid(x - .22, z - .22, x + .22, z + .22); }
    for (const [x, z, r] of [[-29.4, 11.3, 0], [31.2, -8, 0], [-3.4, -17.3, 0]]) { B.zone = this.zoneOf(z); ES.pano(B, x, z); this.solid(x - .4, z - .2, x + .4, z + .2); }
    for (const [x, z, k] of [[-5.4, .6, 1.1], [-6.2, -6.5, 1.1], [.6, -6.55, .9], [-13.6, -6.5, 1], [10.2, -6.5, 1], [26.4, .5, 1.1], [-23.2, .4, 1.1], [-9, 27.8, 1], [10, 27.8, 1.1], [-27, 27.8, 1], [3.3, 11.45, .9], [-13, 11.45, .9], [-24.7, -17.5, 1], [10.6, -17.5, 1]]) this.pot(x, z, k);
    { const q = rng(515), M = new THREE.Matrix4(); const cop = (x, z, s) => { B.zone = this.zoneOf(z); CV.cop(B, x, z, s); }, koli = (x, z, w, h, y = .14) => { B.zone = this.zoneOf(z); ES.koli(B, x, y, z, w, h); };
      for (const [x, z] of [[-30.4, .3], [-12.6, .55], [16.8, .55], [-15.2, -6.6], [12.4, -6.6], [22, -6.6], [-36.9, 27.7], [18.9, 27.7], [41, 27.7], [-19.8, -17.4], [5.2, -17.4], [16.6, -17.4]]) { cop(x, z, q.r(.85, 1.1)); if (q() < .7) cop(x + .42, z + (z < 0 ? .1 : -.05), q.r(.7, .95)); if (q() < .6) { koli(x - .55, z, q.r(.36, .5), q.r(.25, .36)); if (q() < .5) koli(x - .52, z, .32, .22, .5); } }
      for (const [x, z] of [[-22.2, .5], [27.6, .5], [-20.6, 27.75], [12, 27.75]]) { koli(x, z, .48, .34); koli(x + .5, z, .42, .28); koli(x + .1, z, .36, .24, .48); } }
    this.board(45.4, -28.6, 0, 1); this.board(4.55, .1, 1, 0); this.board(-19.6, -32.5, 2, 0);
    // sokak levhaları ve duvar ilanları
    B.zone = ''; this.plate(4, -30.03, 2.9, 1.7, 3, .62); this.plate(4, 30.03, 2.9, 1.7, 1, .62); B.zone = 's'; this.plate(3, -30.03, 2.9, 10.3, 3, .62); this.plate(3, 30.03, 2.9, 10.3, 1, .62); B.zone = ''; const e = Object.values(SITES).map((t) => this.slot(t)); this.plate(9, e[0][1] - .03, 1.75, 5.2, 3, .8, 1.1); this.plate(10, e[0][1] - .03, 1.7, 4.1, 3, .6, .8); this.plate(9, e[2][1] - .03, 1.75, 4.4, 3, .8, 1.1); this.plate(10, e[1][1] - .03, 1.7, 4.4, 3, .6, .8);
    // taksi durağı
    B.zone = 's'; const tx = -11.6, tz = w - .05; B.box('paint', tx - .05, .14, tz - .05, tx + .05, 3.1, tz + .05, 0x333333); B.box('paint', tx - .6, 2.4, tz - .05, tx + .6, 3.0, tz + .05, 0xf2b705); this.solid(tx - .1, tz - .1, tx + .1, tz + .1);
    this.sprite('TAKSİ', '#111', '#f2b705', tx, 2.7, tz - .07, Math.PI, 1.14, .54); this.sprite('TAKSİ', '#111', '#f2b705', tx, 2.7, tz + .07, 0, 1.14, .54);
    // simit arabası
    B.zone = 's'; const sx = 6.6, sz = 14.7; ES.simitci(B, sx, sz);
    this.solid(sx - .75, sz - .42, sx + .75, sz + .42); this.simit = { x: sx, z: sz };
    // Türk bayrağı (apartman balkonu)
    const ft = canvasTex(384, 256, (c) => { c.fillStyle = '#e30a17'; c.fillRect(0, 0, 384, 256); c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 64, 0, 7); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(144, 128, 51, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, r = i % 2 ? 12.2 : 32; c[i ? 'lineTo' : 'moveTo'](217 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); });
    const fm = new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .9 }); this.flags = []; for (const [x, y, z, r] of [[-4.4, 8.1, HOUSE_Z + 1.15, 0]]) { const g = new THREE.PlaneGeometry(1.8, 1.2, 14, 6); const m = new THREE.Mesh(g, fm); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = true; this.g.add(m); this.flags.push(m); }
  }
  /* beton elektrik direkleri ve sarkan kablolar */
  wires() {
    const B = this.B, H = 8.4, I = 0x17181a, w = CZ + OZ + .5;
    const cable = (a, b, sag, zone = '') => { B.zone = zone; B.f = null; const n = 9, t = .016; let p = a; for (let i = 1; i <= n; i++) { const k = i / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * t, nz = dx / l * t; B.quad('flat', [[p[0], p[1] - t, p[2]], [q[0], q[1] - t, q[2]], [q[0], q[1] + t, q[2]], [p[0], p[1] + t, p[2]]], [[0, 0], [1, 0], [1, 1], [0, 1]], I, [a[0], a[2]]); B.quad('flat', [[p[0] - nx, p[1], p[2] - nz], [p[0] + nx, p[1], p[2] + nz], [q[0] + nx, q[1], q[2] + nz], [q[0] - nx, q[1], q[2] - nz]], [[0, 0], [1, 0], [1, 1], [0, 1]], I, [a[0], a[2]]); p = q; } };
    const pole = (x, z, r, tr) => { B.zone = this.zoneOf(z); B.frame(r, x, 0, z); B.cyl('concrete', 0, .1, H + .5, 0, .17, .11, 0xb9b5ac, 8); for (const y of [H - .5, H + .1]) { B.box('iron', -.85, y, -.04, .85, y + .08, .04, 0x70777a); for (const X of [-.75, -.28, .28, .75]) B.cyl('paint', X, y + .08, y + .22, 0, .035, .045, 0x7a3f28, 6); } if (tr) { B.box('metal', -.34, H - 2.2, .12, .34, H - 1.2, .62, 0x8d9698); for (let i = 0; i < 5; i++) B.box('metal', -.38, H - 2.1 + i * .18, .1, .38, H - 2.04 + i * .18, .66, 0x757e81); } B.box('paint', -.14, 1.5, .14, .14, 1.9, .24, 0x9aa09c); B.f = null; this.solid(x - .16, z - .16, x + .16, z + .16); };
    const S = [-28.5, -4, 13, 29], N = [-17, 3.6, 19.4]; S.forEach((x, i) => pole(x, w, 1, i === 1)); N.forEach((x) => pole(x, -20.4, 1, 0)); pole(-26.6, HOUSE_Z + .5, 1, 1); pole(25.6, HOUSE_Z + .5, 1, 0); pole(-33.4, -2.5, 0, 0); pole(33.4, -2.5, 0, 0);
    for (let i = 0; i < S.length - 1; i++) for (const [d, y] of [[-.75, .22], [.28, .22], [-.28, -.38], [.75, -.38]]) cable([S[i], H + y, w + d], [S[i + 1], H + y, w + d], .75 + (d > 0 ? .12 : 0), 's'); for (let i = 0; i < N.length - 1; i++) for (const [d, y] of [[-.75, .22], [.28, .22], [.75, -.38]]) cable([N[i], H + y, -20.4 + d], [N[i + 1], H + y, -20.4 + d], .7, 'n');
    // direkten binalara inen hatlar, geçidin üstünden çapraz geçenler
    const z0 = HOUSE_Z + .5; cable([-26.6, H, z0], [25.6, H, z0], 2.1); cable([-26.6, H - .4, z0], [-10, 7.4, 1], .8); cable([-26.6, H - .4, z0], [-29, 7, 1], .3); cable([25.6, H - .4, z0], [9, 7.6, 1], .9); cable([25.6, H - .5, z0], [27, 6.8, 1], .4); cable([-26.6, H, z0], [-33.4, H, -2.5], .4); cable([25.6, H, z0], [33.4, H, -2.5], .4); cable([-33.4, H, -2.5], [-28.5, H, w], 1.2); cable([33.4, H, -2.5], [29, H, w], 1.2); cable([33.4, H, -2.5], [19.4, H, -20.4], 1); cable([-33.4, H, -2.5], [-17, H, -20.4], 1);
    for (const [i, x, y] of [[0, -30, 7], [1, -7, 7.6], [2, 16, 7.2], [3, 27, 7.4]]) cable([S[i], H - .4, w], [x, y, CZ + OZ + WALK], .3, 's'); cable([-4, H - .4, w], [-8, 7.2, FRONT_Z], .9, 's'); cable([13, H - .4, w], [7, 7.4, FRONT_Z], .9, 's'); cable([29, H - .4, w], [26, 7.4, FRONT_Z], .9, 's');
  }
  sprite(text, fg, bg, x, y, z, ry, w, h) { return TB.levha(this, x, y, z, ry, w, h, TB.boyali(text, fg, bg), { isik: .5 }); }

  trees() {
    const R = this.R, pos = [[-26.6, 14.9, .85], [-10.6, 14.9, .9], [4.4, 14.9, .85], [25.8, 14.9, .85], [-33, 25.4, .8], [-16.6, 25.4, .8], [6.6, 25.4, .8], [31.8, 25.4, .8], [-21, -19.9, .85], [-11.4, -19.9, .8], [15, -19.9, .85], [29.6, -19.9, .8], [-32.9, -13, .8], [32.9, -13.6, .8], [-32.9, 3, .8], [32.9, 3, .8], [-11.9, -.8, .8], [24.4, -.9, .8]];
    const TB = new Batch(50, { iron: 'cloth' }), leaf = [], leaf0 = leaf; for (let i = 0; i < 4050; i++) R(); // ortak rastgele dizi kaymasın
    pos.forEach(([x, z, s], i) => { CV.agac(TB, leaf, x, z, s, i); this.solid(x - .25, z - .25, x + .25, z + .25); }); TB.flush(this.g); const yan = { w: [], e: [] }; for (const k in yan) { const b = new Batch(80, { iron: 'cloth' }); MH.AGAC[k].forEach(([x, z, s], i) => { CV.agac(b, yan[k], x, z, s, i + 3, k === 'w' && x < -76.5); this.solid(x - .25, z - .25, x + .25, z + .25); }); b.flush(this.zn[k]); }
    const mat = new THREE.MeshStandardMaterial({ map: TEX.leaf, alphaTest: .42, side: THREE.DoubleSide, roughness: .85 }); this.wind = { value: 0 };
    // normal: taç merkezinden dışarı (yumuşak ışık) + rüzgâr
    mat.onBeforeCompile = (sh) => { sh.uniforms.uT = this.wind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; attribute vec3 aN;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = aN;').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize((viewMatrix*vec4(aN,0.)).xyz);').replace('#include <begin_vertex>', 'vec3 transformed = position; float ph=instanceMatrix[3].x*1.3+instanceMatrix[3].z; transformed.x += sin(uT*1.4+ph)*.035; transformed.y += sin(uT*1.9+ph*1.7)*.025;'); sh.fragmentShader = sh.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;').replace('#include <normal_fragment_begin>', '{ float nd=length(vViewPosition); if(nd<3.4 && fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>smoothstep(1.8,3.4,nd)) discard; } float faceDirection=1.0; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
    for (const [leaf, yer] of [[leaf0, this.g], [yan.w, this.zn.w], [yan.e, this.zn.e]]) { if (!leaf.length) continue; const g = new THREE.PlaneGeometry(1, 1), im = new THREE.InstancedMesh(g, mat, leaf.length), O = new THREE.Object3D(), n = new Float32Array(leaf.length * 3), c = new THREE.Color(), TN = [[.98, .95, 1.02], [.9, .92, 1.04], [1.06, .96, .92], [.92, .95, .98]]; leaf.forEach((l, i) => { O.position.copy(l.P); O.quaternion.copy(l.Q); O.scale.setScalar(l.b); O.updateMatrix(); im.setMatrixAt(i, O.matrix); n.set([l.n.x, l.n.y, l.n.z], i * 3); const k = l.l * 1.12, t = TN[l.ton]; im.setColorAt(i, c.setRGB(k * t[0], k * t[1], k * t[2])); });
    g.setAttribute('aN', new THREE.InstancedBufferAttribute(n, 3)); im.castShadow = im.receiveShadow = true; im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: TEX.leaf, alphaTest: .42 }); im.frustumCulled = false; yer.add(im); }
  }

  /* ---------- gökyüzü ve gün ışığı ---------- */
  sky() {
    this.sunDir = new THREE.Vector3(0, 1, 0); this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: this.sunDir }, sunC: { value: new THREE.Color() }, t: { value: 0 }, night: { value: 0 }, env: { value: 0 }, wet: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sunC;uniform float t,night,env,wet;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.03+7.1;a*=.5;}return r;}
      void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 c=mix(hor,top,1.-pow(1.-y,2.6));c+=vec3(.16,.075,.05)*night*pow(1.-y,7.);float s=max(dot(D,normalize(sun)),0.);c+=sunC*(pow(s,8.)*.16+pow(s,90.)*.5+smoothstep(.9994,.9998,s)*12.*(1.-env));
      if(D.y>.02){vec2 p=D.xz/(D.y+.12)*1.15+t*.004;float f=fb(p+fb(p*1.7)*.5);float a=smoothstep(.52-.34*wet,.86-.3*wet,f)*smoothstep(.02,.2,D.y);float l=smoothstep(.9,.45,fb(p+normalize(sun).xz*.22));vec3 cc=mix(hor*.82,vec3(1.)*(.55+.62*(1.-night))*(1.-.5*wet)+sunC*.25,l)*mix(1.,.16,night);c=mix(c,cc,a*.82);if(night>.4){vec2 q=floor(D.xz/(D.y+.4)*170.);c+=step(.9975,h(q))*(1.-a)*(night-.4)*1.2;}}
      if(D.y<0.)c=mix(hor*.75,vec3(.30,.28,.25)*(1.-.85*night),smoothstep(0.,-.25,D.y));gl_FragColor=vec4(c,1.);if(env>.5){float g=dot(gl_FragColor.rgb,vec3(.3,.5,.2));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g)*vec3(1.07,1.,.92),.3*(1.-night))*(1.+.2*(1.-night));}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    /* ağır bulut gölgelendiricisi ekrana değil küp haritaya çizilir (karede en çok bir yüz); ekrandaki kubbe yalnız dokudan okur */
    this.envS = new THREE.Scene(); this.envS.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), mat)); this.pm = new THREE.PMREMGenerator(this.r);
    this.skyT = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: false }); this.skyC = new THREE.CubeCamera(.1, 100, this.skyT); this.skyF = 6; this.skyAt = 0;
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { m: { value: this.skyT.texture } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform samplerCube m;void main(){gl_FragColor=vec4(textureCube(m,normalize(d)).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.dome.frustumCulled = false; this.dome.renderOrder = 5; this.scene.add(this.dome);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(this.Q.sh || 1024, this.Q.sh || 1024); const c = s.camera; const e = 22; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 110; s.bias = -.0004; s.normalBias = .035; this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xfff0dc, 0x8a7a62, .35); this.scene.add(this.hemi); this.scene.fog = new THREE.Fog(0xcfdde6, 24, 190);
    this.pl = []; for (let i = 0; i < 1; i++) { const p = new THREE.PointLight(0xffc27a, 0, 14, 1.7); this.scene.add(p); this.pl.push(p); }
    this.kl = new THREE.PointLight(0xffd9a0, 0, 9, 1.4); this.kl.position.set(0, 2.75, 12); this.scene.add(this.kl); for (const l of this.lamps) kaynak(l.x, l.y, l.z, '#ffb765', .22, 1.5);
    this.renkli = (v) => { if (v && !iki.length) for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffffff, 0, 8, 1.6); this.scene.add(l); iki.push(l); } if (!v) for (const l of iki.splice(0)) l.removeFromParent(); };
    this.sl = new THREE.SpotLight(0xffbe78, 0, 16, 1.05, .75, 1.5); this.sl.castShadow = true; this.sl.visible = false; this.sl.shadow.mapSize.set(1024, 1024); this.sl.shadow.bias = -.0006; this.sl.shadow.normalBias = .03; this.sl.shadow.camera.near = .5; this.scene.add(this.sl, this.sl.target); // yüksek kalitede sokak lambası gerçek gölge düşürür
    this.scene.add(huzme(this.lamps.map((l) => ({ p: l.clone().setY(l.y - .02), h: l.y - .1, r: 1.1 + l.y * .32, k: l.y > 4.5 ? 1 : .8 }))));
    this.setTime(9);
  }
  setTime(h) {
    const W = this.wet || 0, FK = this.sis || 0; if (Math.abs((this.ic || 0) - (this.icD || 0)) < .02 && Math.abs(h - this.hour) < .02 && Math.abs(W - (this.wetD || 0)) < .02 && Math.abs(FK - (this.sisD || 0)) < .02) return; this.icD = this.ic || 0; this.sisD = FK; this.hour = h; const wCh = Math.abs(W - (this.wetE || 0)) > .34; this.wetD = W;
    const K = [[6.5, '#54709a', '#e6b48c', '#ffb880', 1.9, .15], [8.5, '#3a7cc0', '#cddbe0', '#ffd7a4', 3.6, 0], [12, '#2a70bc', '#b8d4e6', '#ffeccc', 4.3, 0], [16, '#3a74b4', '#e0cfae', '#ffcb88', 3.9, 0], [18.2, '#42588e', '#f49c5c', '#ff8e42', 2.9, .16], [19.3, '#1e2a4c', '#b8695a', '#f07a4a', .9, .58], [20.5, '#080d1c', '#1f2338', '#8fa6d8', .42, 1], [24, '#050914', '#141829', '#8fa6d8', .38, 1]];
    let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))), L = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), t), N = (p, q) => p + (q - p) * t;
    const U = this.skyU; U.top.value.copy(L(a[1], b[1])); U.hor.value.copy(L(a[2], b[2])); U.sunC.value.copy(L(a[3], b[3])); const night = N(a[5], b[5]); U.night.value = night; this.night = night;
    if (W > 0) { const g = new THREE.Color('#7d8a94').multiplyScalar(1 - .82 * night); U.top.value.lerp(g.clone().multiplyScalar(.62), W * .85); U.hor.value.lerp(g, W * .85); U.sunC.value.multiplyScalar(1 - W * .55); } if (FK > 0) { const g = new THREE.Color('#b4bdc0').multiplyScalar(1 - .84 * night); U.top.value.lerp(g, FK * .8); U.hor.value.lerp(g, FK * .92); U.sunC.value.multiplyScalar(1 - FK * .3); } U.wet.value = W; // sis
    const az = (h - 13) / 6.5 * 1.45, el = Math.max(.16, Math.sin(Math.PI * Math.min(1, Math.max(0, (h - 5.6) / 14.2))) * 1.02); if (night > .75) this.sunDir.set(-.4, .8, .45).normalize(); else this.sunDir.set(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * .4 + .05).normalize();
    this.sun.color.copy(U.sunC.value); this.sun.intensity = N(a[4], b[4]) * (1.42 - .42 * night) * (1 - W * .78) * (1 - FK * .6); this.scene.fog.color.copy(U.hor.value).multiplyScalar(.95);
    const ic = this.ic || 0; this.hemi.intensity = (.84 + .41 * night + W * .45 * (1 - night)) * (1 - .25 * ic * (1 - night)); this.hemi.color.set('#e2ebff').lerp(new THREE.Color('#6e8cd6'), night * (1 - ic * .7)); this.hemi.intensity *= 1 - .16 * night * (1 - ic); this.scene.fog.far = 190 - W * 80 - (h < 9 ? (9 - h) * 14 : 0); this.scene.fog.near = 22 - W * 12; if (FK > 0) { this.scene.fog.far += (36 - this.scene.fog.far) * FK; this.scene.fog.near += (0 - this.scene.fog.near) * FK; this.hemi.intensity += .25 * FK; }
    for (const k of ['asphalt', 'paver', 'cobble', 'stone']) { const m = MAT[k]; if (m.r0 === undefined) m.r0 = m.roughness; const q = k === 'stone' ? .35 : 1; m.roughness = m.r0 + (.3 - m.r0) * W * q; (m.c0 = m.c0 || m.color.clone()), m.color.copy(m.c0).multiplyScalar(1 - (k === 'stone' ? .13 : .1) * W); m.normalScale.setScalar((k === 'asphalt' ? .8 : k === 'stone' ? .9 : 1) * (1 - .55 * W * q)); } const on = Math.min(1, Math.max(0, (night - .1) / .9) + W * .22 * (1 - night));
    GU.su.value = Math.max(W, .05 + .5 * night); GU.par.value = Math.max(W * .8, (this.yansi ? .12 : 0) + (this.yansi ? .88 : 1) * night); MAT.win.emissiveIntensity = on * 1.55; MAT.uzak.emissiveIntensity = on * .9; for (const [m, k] of TB.ISIK) m.emissiveIntensity = on * k; MAT.lamp.emissiveIntensity = .25 + on * 9; MAT.sign.emissiveIntensity = .12 + on * 1.5; MAT.tabela.emissiveIntensity = .12 + on * 1.4; MAT.yan.emissiveIntensity = .15 + on * 1.7; MAT.shopin.emissiveIntensity = (.34 + on * .75) * (1 - .8 * ic); MAT.lit.emissiveIntensity = 1.5 + on * .6; this.kl.intensity = (5 + on * 8 + 1.5 * ic) * (this.kl.userData.k || 1) * (this.kl.userData.off ? 0 : 1); this.on = on;
    if (this.envH === undefined || Math.abs(this.envH - h) > 2 || wCh) { this.envH = h; this.wetE = W; U.env.value = 1; const old = this.rt; const tm = this.r.toneMapping; this.r.toneMapping = THREE.NoToneMapping; this.rt = this.pm.fromScene(this.envS, 0, .1, 100); this.r.toneMapping = tm; U.env.value = 0; this.scene.environment = this.rt.texture; if (old) old.dispose(); if (this.skyF === 6) this.skyF = 0; } this.scene.environmentIntensity = (1.12 - .1 * night) * (1 - .3 * ic * (1 - night));
  }
  /* gökyüzü küpünü sırayla yeniler: all açılışta altı yüzü birden çizer */
  skyUp(dt, all) {
    if (all) { this.skyC.update(this.r, this.envS); this.skyF = 6; return; } this.skyAt += dt; if (this.skyF === 6) { if (this.skyAt < 12) return; this.skyAt = 0; this.skyF = 0; }
    const r = this.r, o = r.getRenderTarget(); r.setRenderTarget(this.skyT, this.skyF); r.render(this.envS, this.skyC.children[this.skyF++]); r.setRenderTarget(o);
  }
  update(dt, focus, gy = 0) {
    const zv = gy > 5.5 && Math.abs(focus.x) > 76 ? { n: 1, s: 1, w: 1, e: 1 } : sees(focus.x, focus.z); // üst kattan her yer görünür
    if ((this.incN = (this.incN || 0) + 1) % 8 === 1 || Math.hypot(focus.x - this.incX, focus.z - this.incZ) > 3) { this.incX = focus.x; this.incZ = focus.z; /* ışınlanınca beklemeden */ const K = [0, 34, 62]; this.uzakYan(focus); for (const q of this.inc) { const d = Math.hypot(q.x - focus.x, q.z - focus.z) - 18; q.m.castShadow = q.D > 1 || this.golge; /* incecik çubuğun gölgesi yalnız yüksek ayarda */ q.m.visible = d < K[q.D] * (this.Q && this.Q.far < 40 ? (this.Q.far < 30 ? .7 : 1) : 1.6); } }
    this.zn.n.visible = !!zv.n; this.zn.s.visible = !!zv.s; this.zn.w.visible = !!zv.w; this.zn.e.visible = !!zv.e; MH.kare(this, dt, focus);
    this.t += dt; this.skyU.t.value = this.t; this.wind.value += dt * (1 + 1.8 * (this.ruz || 0));
    if (this.goz) { const g = this.goz, t = this.t % 7.3; g.a = t < .09 || t > .16 && t < .22 || t > 3.1 && t < 3.16 ? .15 : 1; g.m.color.setRGB(1, .2, .1).multiplyScalar((.8 + .9 * (this.on || 0)) * g.a); }
    this.dome.position.copy(focus); const k = 44 / this.sun.shadow.mapSize.x, fx = Math.round(focus.x / k / 4) * k * 4, fz = Math.round(focus.z / k / 4) * k * 4; this.sun.target.position.set(fx, 0, fz); this.sun.position.set(fx, 0, fz).addScaledVector(this.sunDir, 60);
    for (const f of this.flags) { if (f.position.distanceToSquared(focus) > 700) continue; const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .9; p.setZ(i, Math.sin(x * 3.6 - this.wind.value * 4.5) * .09 * x * (1 + .8 * (this.ruz || 0))); } p.needsUpdate = true; }
    const p = this.pl[0]; if (this.on > .02) { let b = null, bd = 1e9; for (const l of this.lamps) { const d = (l.x - focus.x) ** 2 + (l.z - focus.z) ** 2; if (d < bd) { bd = d; b = l; } } if (!this._l || (b !== this._l && bd + 6 < (this._l.x - focus.x) ** 2 + (this._l.z - focus.z) ** 2)) this._l = b; if (p.position.distanceToSquared(this._l) > .01) { this._pk = Math.max(0, (this._pk === undefined ? 0 : this._pk) - dt * 3); if (!this._pk) p.position.copy(this._l); } else this._pk = Math.min(1, (this._pk || 0) + dt * 3); } p.intensity = this.on * 36 * (this._pk || 0); const gz = this.golge && this.on > .05; if (this.sl.visible !== !!gz) this.sl.visible = !!gz; if (gz) { this.sl.position.copy(p.position); this.sl.target.position.set(p.position.x, 0, p.position.z + .01); this.sl.intensity = p.intensity * 3.2; p.intensity *= .35; }
  }
}
