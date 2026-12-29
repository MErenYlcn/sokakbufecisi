/* Dükkânların kendi markası: ad, amblem ve yazı stili. Ana tabela, çıkma tabela ve vitrin çıkartması aynı amblemi kullanır.
   Listede olmayan dükkân (dernek, kütüphane, 2. Elci) sade tabelasıyla kalır */
const DUZ = 'Nunito,"DejaVu Sans",sans-serif', YUV = '"Baloo 2",sans-serif', SER = 'Georgia,"Noto Serif","DejaVu Serif",serif', T = Math.PI * 2;
/* ad, tur: tabeladaki küçük yazı, z: amblem zemini, r: amblem rengi, v: vurgu, f: yazı stili, b: rozet biçimi */
export const MARKA = {
  kasap: { ad: 'Kınalı Kasap', tur: 'Sucuk · Köfte · Sosis · Tavuk', z: '#fff6ea', r: '#8f1d1d', v: '#d9a441', f: 'y', b: 'daire' },
  manav: { ad: 'Bereket Manav', tur: 'Sebze · Peynir · Turşu · Sos', z: '#fff6d8', r: '#c8371f', v: '#3f8a3c', f: 'y', b: 'daire' },
  firin: { ad: 'Başak Fırını', tur: 'Tost · Sandviç · Kumru · Lavaş', z: '#ffe9c0', r: '#6b3a16', v: '#c9822b', f: 's', b: 'cicek' },
  bakkal: { ad: 'SEPET MARKET', tur: 'Soğuk içecek · Koli satış', z: '#ffd23f', r: '#1d3f7a', v: '#e0452f', f: 'd', b: 'kare' },
  nalbur: { ad: 'Bakır Tencere', tur: 'Züccaciye · Izgara · Fritöz', z: '#23180a', r: '#e39a4c', v: '#ffd98a', f: 's', b: 'daire' },
  cay: { ad: 'Demli Çay Ocağı', tur: 'Tavşan kanı çay', z: '#ffe2b0', r: '#a3251c', v: '#5b1f2a', f: 'si', b: 'daire' },
  antika: { ad: 'Eski Zaman', tur: 'Antika · Aydınlatma', z: '#f0dca8', r: '#23403c', v: '#a06a22', f: 's', b: 'cicek' },
  mobilya: { ad: 'Meşe Mobilya', tur: 'Masa · Sandalye · Loca', z: '#f3e9ff', r: '#4b3a5e', v: '#c98f4e', f: 'd', b: 'kare' },
  berber: { ad: 'Berber Salih', tur: 'Saç · Sakal', z: '#f3f3f3', r: '#22252c', v: '#c8322b', f: 'si', b: 'daire' },
  lokanta: { ad: 'Esnaf Lokantası', tur: 'Sulu yemek · Çorba', z: '#fff1d6', r: '#a63a12', v: '#e0912f', f: 'y', b: 'daire' },
  atari: { z: '#ffd84a', r: '#241446', v: '#ff4f8b', f: 'p', b: 'kare' }, atari2: { z: '#7fe6ff', r: '#2a1340', v: '#ff4f8b', f: 'p', b: 'kare' },
  emlak: { z: '#fff4d6', r: '#0f3d5c', v: '#e0912f', f: 'd', b: 'kare' }, emlak2: { z: '#fff4d6', r: '#1f6f8f', v: '#3f8a3c', f: 'd', b: 'kare' }, kafe: { z: '#ffe9c8', r: '#4a2a1a', v: '#b5652a', f: 'si', b: 'daire' },
  kafe2: { z: '#ffffff', r: '#16587a', v: '#4fa8c8', f: 'si', b: 'daire' }, sahaf: { z: '#f2e2be', r: '#3f2a1c', v: '#a8402c', f: 's', b: 'cicek' },
  cicek: { z: '#2f7a43', r: '#ffffff', v: '#ffc93c', f: 'y', b: 'daire' }, terzi: { z: '#fff0da', r: '#6a3a5c', v: '#d8465a', f: 'si', b: 'daire' },
  nakis: { z: '#fff0da', r: '#d8465a', v: '#2f5a5c', f: 'y', b: 'cicek' }, muzik: { z: '#ffd166', r: '#1c2348', v: '#d8465a', f: 'd', b: 'daire' },
  spor: { z: '#ffffff', r: '#1d1d20', v: '#d8322b', f: 'd', b: 'kare' }, sinema: { z: '#ffcf6b', r: '#2a1016', v: '#a8281e', f: 's', b: 'daire' },
  sergi: { z: '#26343a', r: '#f3ead6', v: '#e0912f', f: 's', b: 'daire' }, atolye: { z: '#26343a', r: '#f3ead6', v: '#e0912f', f: 'y', b: 'kare' },
};
/* çizim yardımcıları; amblemler -50..50 aralığında çizilir */
const yol = (c, P, dolgu, kapa = 1) => { c.beginPath(); P.forEach((p, i) => (p.length === 2 ? c[i ? 'lineTo' : 'moveTo'](...p) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p))); if (kapa) c.closePath(); if (dolgu) { c.fillStyle = dolgu; c.fill(); } };
const top = (c, x, y, a, b, k, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, T); c.fillStyle = k; c.fill(); }, kut = (c, x, y, w, h, k, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = k; c.fill(); }, ciz = (c, P, k, w) => { c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = k; yol(c, P, null, 0); c.stroke(); };
const ayna = (c, f) => { for (const s of [1, -1]) { c.save(); c.scale(s, 1); f(s); c.restore(); } };
const buhar = (c, y, k) => { for (const x of [-12, 0, 12]) ciz(c, [[x, y], [x - 7, y - 6, x, y - 11], [x + 7, y - 16, x, y - 22]], k, 3.4); };
const CIZ = {
  kasap(c, { z, r, v }) { ayna(c, () => { yol(c, [[14, -22], [30, -20, 36, -38], [44, -18, 26, -8], [16, -8]], v); yol(c, [[18, -10], [34, -14, 42, -4], [32, 8, 18, 2]], r); }); yol(c, [[-22, -18], [0, -28, 22, -18], [24, 4, 15, 18], [17, 36, 0, 38], [-17, 36, -15, 18], [-24, 4, -22, -18]], r); top(c, 0, 25, 14, 10, z); for (const x of [-6, 6]) top(c, x, 25, 2.6, 3.6, r); for (const x of [-11, 11]) top(c, x, -2, 3.2, 3.8, z); yol(c, [[-7, -23], [0, -30, 7, -23], [4, -12, 0, -9], [-4, -12, -7, -23]], v); },
  manav(c, { z, r, v }) { yol(c, [[0, -14], [-12, -24, -26, -14], [-40, 6, -20, 32], [-10, 40, 0, 34], [10, 40, 20, 32], [40, 6, 26, -14], [12, -24, 0, -14]], r); top(c, -17, 0, 4.5, 10, z, .35); ciz(c, [[0, -14], [0, -26, 5, -34]], '#6b3a1c', 4.5); yol(c, [[4, -24], [10, -42, 34, -38], [28, -20, 4, -24]], v); },
  firin(c, { r, v }) { ciz(c, [[0, 40], [0, -18]], r, 4); top(c, 0, -28, 6.5, 12, v); ayna(c, () => { for (let i = 0; i < 4; i++) top(c, 11, -14 + i * 13, 5.6, 11.5, i % 2 ? r : v, .62); }); },
  bakkal(c, { z, r, v }) { ciz(c, [[-22, -8], [-6, -34]], r, 6); ciz(c, [[22, -8], [6, -34]], r, 6); top(c, -9, -12, 9, 9, v); top(c, 9, -14, 8, 10, '#3f8a3c'); yol(c, [[-36, -10], [36, -10], [27, 32], [-27, 32]], r); for (let i = -2; i <= 2; i++) ciz(c, [[i * 11.5, -1], [i * 9.3, 23]], z, 4); },
  nalbur(c, { r, v }) { kut(c, -27, -8, 54, 38, r, 9); kut(c, -31, -14, 62, 7, v, 3); ayna(c, () => { c.lineWidth = 5; c.strokeStyle = r; c.beginPath(); c.arc(29, 6, 8, -1.4, 1.4); c.stroke(); }); yol(c, [[-24, -17], [0, -34, 24, -17]], r); top(c, 0, -29, 5, 4.5, v); kut(c, -19, 0, 5, 20, v, 2.5); },
  cay(c, { r, v }) { c.translate(0, 5); c.scale(.86, .86); const B = [[-17, -26], [-15, -8, -10, 0], [-19, 14, -12, 26], [12, 26], [19, 14, 10, 0], [15, -8, 17, -26]]; yol(c, B, '#ffffff'); c.save(); yol(c, B); c.clip(); kut(c, -30, -17, 60, 50, r); c.restore(); yol(c, B); c.lineWidth = 2.6; c.strokeStyle = v; c.stroke(); top(c, 0, 31, 29, 6.5, v); top(c, 0, 29.6, 21, 3.6, '#f6e8cc'); c.save(); c.translate(0, -8); buhar(c, -22, v); c.restore(); },
  antika(c, { z, r, v }) { top(c, 0, 6, 30, 30, v); top(c, 0, 6, 24, 24, '#fffaf0'); kut(c, -4.5, -33, 9, 11, v, 2); c.lineWidth = 4; c.strokeStyle = v; c.beginPath(); c.arc(0, -36, 6.5, 0, T); c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.translate(0, 6); c.rotate(i * T / 12); kut(c, -1.2, -21.5, 2.4, i % 3 ? 3.4 : 6.4, r); c.restore(); } ciz(c, [[0, 6], [-10, -4]], r, 4); ciz(c, [[0, 6], [9, -9]], r, 3); top(c, 0, 6, 3, 3, r); void z; },
  mobilya(c, { r, v }) { for (const x of [-20, 14]) kut(c, x, -36, 6, 74, r, 2); for (const y of [-32, -20, -8]) kut(c, -16, y, 32, 6, r, 2); kut(c, -26, 5, 52, 9, v, 4); kut(c, -24, 13, 5, 25, r, 2); kut(c, 19, 13, 5, 25, r, 2); },
  berber(c, { r, v }) { ayna(c, (s) => { c.save(); c.rotate(.42); yol(c, [[-3.6, 6], [-2.6, -40], [4.4, -34], [4, 6]], s > 0 ? r : '#5a5f68'); c.lineWidth = 6; c.strokeStyle = v; c.beginPath(); c.ellipse(2, 22, 8, 12, 0, 0, T); c.stroke(); c.restore(); }); top(c, 0, 4, 4, 4, '#ffffff'); },
  lokanta(c, { r, v }) { yol(c, [[-34, 0], [34, 0], [30, 32, 0, 32], [-30, 32, -34, 0]], r); kut(c, -14, 31, 28, 6, r, 2); kut(c, -38, -5, 76, 7, v, 3.5); buhar(c, -12, r); },
  atari(c, { r, v }) { kut(c, -36, -20, 72, 42, r, 16); kut(c, -27, -4, 20, 7, '#fff', 1); kut(c, -20.5, -10.5, 7, 20, '#fff', 1); top(c, 13, 5, 5.5, 5.5, v); top(c, 25, -5, 5.5, 5.5, '#4fd0c0'); ciz(c, [[0, -20], [0, -32], [14, -36]], r, 4); },
  emlak(c, { z, r, v }) { yol(c, [[-38, 0], [0, -36], [38, 0], [30, 7], [0, -21], [-30, 7]], v); yol(c, [[-26, 6], [0, -18], [26, 6], [26, 36], [-26, 36]], r); top(c, 0, 9, 8, 8, z); yol(c, [[-3.5, 14], [3.5, 14], [6, 30], [-6, 30]], z); },
  kafe(c, { r, v }) { yol(c, [[-27, -8], [22, -8], [22, 28, -2.5, 28], [-27, 28, -27, -8]], r); c.lineWidth = 5; c.strokeStyle = r; c.beginPath(); c.arc(23, 5, 9.5, -1.5, 1.7); c.stroke(); kut(c, -32, 31, 60, 5, v, 2.5); c.save(); c.translate(-3, 0); buhar(c, -14, v); c.restore(); },
  sahaf(c, { r, v }) { ayna(c, () => { yol(c, [[0, -16], [16, -28, 38, -20], [38, 22], [16, 14, 0, 28]], r); for (const y of [-10, 0, 10]) ciz(c, [[7, y + 2], [18, y - 6, 31, y - 3]], '#f2e2be', 2.6); }); kut(c, -1.6, -16, 3.2, 44, '#f2e2be'); yol(c, [[18, -24], [27, -24], [27, 2], [22.5, -4], [18, 2]], v); },
  cicek(c, { r, v }) { for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * T / 12); top(c, 0, -25, 6.8, 14, r); c.restore(); } top(c, 0, 0, 12, 12, v); },
  terzi(c, { z, r, v }) { top(c, -4, 6, 27, 27, r); c.lineWidth = 3; c.strokeStyle = z; c.beginPath(); c.arc(-4, 6, 20, 0, T); c.stroke(); for (const [x, y] of [[-10, 0], [2, 0], [-10, 12], [2, 12]]) top(c, x, y, 3.4, 3.4, z); ciz(c, [[34, -36], [8, 2]], '#8a8f94', 4); ciz(c, [[33, -34], [44, -10, 26, 6], [16, 22, 34, 34]], v, 2.8); },
  nakis(c, { r, v }) { kut(c, -21, -34, 42, 9, v, 3); kut(c, -21, 23, 42, 9, v, 3); kut(c, -15, -25, 30, 48, r); for (let i = 0; i < 6; i++) ciz(c, [[-15, -19 + i * 8], [15, -23 + i * 8]], 'rgba(255,255,255,.45)', 2.2); ciz(c, [[15, 14], [36, 20, 32, -8], [30, -24, 38, -32]], r, 2.8); },
  muzik(c, { r, v }) { top(c, -15, 24, 11, 8, r, -.35); top(c, 20, 16, 11, 8, r, -.35); kut(c, -8, -26, 5, 50, r); kut(c, 27, -34, 5, 50, r); yol(c, [[-8, -26], [32, -34], [32, -20], [-8, -12]], v); },
  spor(c, { r, v }) { kut(c, -24, -4, 48, 8, r, 2); ayna(c, () => { kut(c, 18, -26, 10, 52, v, 4); kut(c, 29, -18, 8, 36, r, 3); kut(c, 38, -6, 6, 12, r, 2); }); },
  sinema(c, { z, r, v }) { top(c, 0, 0, 34, 34, r); for (let i = 0; i < 5; i++) { const q = i * T / 5 - T / 4; top(c, Math.cos(q) * 20, Math.sin(q) * 20, 8, 8, z); } top(c, 0, 0, 5, 5, v); ciz(c, [[8, 33], [26, 38], [42, 30]], r, 6); },
  sergi(c, { z, r }) { yol(c, [[-34, 4], [-32, -30, 4, -30], [38, -28, 34, 0], [30, 14, 12, 10], [0, 10, 4, 22], [6, 34, -8, 32], [-32, 28, -34, 4]], r); [['#d8465a', -18, -9], ['#e0912f', -2, -18], ['#4f9a5a', 15, -14], ['#3f7fae', -20, 9]].forEach(([k, x, y]) => top(c, x, y, 5.6, 5.6, k)); top(c, -8, 21, 3.6, 3.6, z); },
};
CIZ.atari2 = CIZ.atari; CIZ.emlak2 = CIZ.emlak; CIZ.kafe2 = CIZ.kafe; CIZ.atolye = CIZ.sergi;
/* rozetiyle amblem: ortası x,y, yarıçapı r */
export function amblem(c, id, x, y, r) {
  const m = MARKA[id]; c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.shadowColor = 'transparent';
  const bic = (a, k) => { c.fillStyle = k; c.beginPath(); if (m.b === 'kare') c.roundRect(-a, -a, 2 * a, 2 * a, a * .3); else if (m.b === 'cicek') { for (let i = 0; i <= 96; i++) { const q = i / 96 * T, d = a * (.965 + .035 * Math.cos(q * 16)); c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } } else c.arc(0, 0, a, 0, T); c.fill(); };
  const ic = m.b === 'kare' ? 44 : 50; bic(ic, m.z); if (m.b !== 'kare') { c.lineWidth = 1.8; c.strokeStyle = m.v; c.beginPath(); c.arc(0, 0, 45, 0, T); c.stroke(); }
  const s = m.b === 'kare' ? .92 : .84; c.scale(s, s); CIZ[id](c, m); c.restore();
}
const fontu = (f, b) => (f === 's' ? `700 ${b}px ${SER}` : f === 'si' ? `italic 700 ${b}px ${SER}` : f === 'd' || f === 'p' ? `800 ${b}px ${DUZ}` : `800 ${b}px ${YUV}`);
/* ana tabelanın yazısı: solda amblem, yanında ad ve altında ne sattığı; ikisi birlikte ortalanır */
export function yazi(c, y, id, ad, alt, fg, kabart) {
  const m = MARKA[id], r = 54; ad = m.ad || ad; alt = m.tur || alt; let b = m.f === 'y' ? 76 : 66; c.textBaseline = 'middle'; c.textAlign = 'left';
  if (m.f === 'p' || m.f === 'd') ad = ad.toLocaleUpperCase('tr'); c.font = fontu(m.f, b); const en = 1000 - 2 * r - 26; let w = c.measureText(ad).width; if (w > en) { b *= en / w; c.font = fontu(m.f, b); w = en; } const f = c.font, X0 = 512 - (w + 2 * r + 24) / 2, X = X0 + 2 * r + 24, Y = y + 50;
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = m.z; c.beginPath(); if (m.b === 'kare') c.roundRect(X0 + r * .12, y + 64 - r * .88, r * 1.76, r * 1.76, r * .26); else c.arc(X0 + r, y + 64, r - 2, 0, T); c.fill(); c.restore(); amblem(c, id, X0 + r, y + 64, r);
  c.font = f; kabart(ad, X, Y); if (alt) { c.font = `800 25px ${DUZ}`; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillText(alt, X + 3.5, y + 105.5, w > 300 ? 620 : 420); c.fillStyle = fg; c.fillText(alt, X + 2, y + 104, w > 300 ? 620 : 420); }
}
/* çıkma tabela gözü (256x256): üstte amblem, altta kısa ad */
export function yan(c, id, fg, ad) { const m = MARKA[id]; amblem(c, id, 128, 104, 80); let b = 40; const t = (m.ad || ad); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg; c.font = fontu(m.f, b); const w = c.measureText(t).width; if (w > 216) c.font = fontu(m.f, b * 216 / w); c.fillText(t, 128, 215); }
/* rozeti 3B yüzeye basar. U: atlastaki [orta u, orta v, yarı u, yarı v]; at(a, b) -1..1 düzleminden yerel noktaya */
export function rozet(B, mat, id, U, at) {
  const kare = MARKA[id].b === 'kare', n = 24, P = []; for (let i = 0; i < n; i++) { const q = i / n * T, x = Math.cos(q), y = Math.sin(q), k = kare ? .865 / Math.pow(x ** 6 + y ** 6, 1 / 6) : .955; P.push([x * k, y * k]); }
  const uv = ([a, b]) => [U[0] + a * U[2], U[1] + b * U[3]]; for (let i = 0; i < n; i += 2) { const q = [[0, 0], P[i], P[i + 1], P[(i + 2) % n]]; B.quad(mat, q.map(([a, b]) => at(a, b)), q.map(uv), 0xffffff); }
}
/* cepheye asılan ışıklı rozet: duvardan uzanan kolda iki yüzlü tabela */
export function asma(B, mat, id, U, X, Y, Z, r) {
  const k = parseInt(MARKA[id].v.slice(1), 16), d = .05, a = MARKA[id].b === 'kare' ? r * .87 : r; B.box('iron', X - .015, Y + a + .05, 0, X + .015, Y + a + .08, Z + r, 0x26282b); for (const q of [-.55, .55]) B.box('iron', X - .006, Y + a - .06, Z + q * r - .006, X + .006, Y + a + .06, Z + q * r + .006, 0x26282b);
  if (MARKA[id].b === 'kare') B.box('paint', X - d, Y - a, Z - a, X + d, Y + a, Z + a, k, 'lr'); else for (let i = 0, n = 24; i < n; i++) { const p = i / n * T, q = (i + 1) / n * T; B.quad('paint', [[X + d, Y + Math.sin(p) * a, Z - Math.cos(p) * a], [X - d, Y + Math.sin(p) * a, Z - Math.cos(p) * a], [X - d, Y + Math.sin(q) * a, Z - Math.cos(q) * a], [X + d, Y + Math.sin(q) * a, Z - Math.cos(q) * a]], [[0, 0], [1, 0], [1, 1], [0, 1]], k); }
  if (MARKA[id].b !== 'kare') for (const s of [1, -1]) for (let i = 0, n = 24; i < n; i += 2) { const o = (j) => { const q = j / n * T; return [X + s * (d - .001), Y + Math.sin(q) * a, Z - s * Math.cos(q) * a]; }; B.quad('paint', [[X + s * (d - .001), Y, Z], o(i), o(i + 1), o(i + 2)], [[0, 0], [1, 0], [1, 1], [0, 1]], k); }
  for (const s of [1, -1]) rozet(B, mat, id, U, (p, q) => [X + s * (d + .002), Y + q * r * .97, Z - s * p * r * .97]);
}
