/* Banka şubesinin cephesi: kompozit panel, düz ışıklı tabela, boydan cam ve buzlu folyo, duvara gömülü bankamatik, çıkma tabela */
import * as THREE from 'three';
const yer = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
const KOYU = 0x2a2f33, ACIK = 0xd3d7d6, CELIK = 0xb9bfc2, ANA = 0x0c5f53;
/* çınar yaprağı arması */
function arma(c, x, y, r, zemin, renk) {
  c.fillStyle = zemin; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = renk; c.beginPath();
  const n = [[0, -.72], [.2, -.3], [.62, -.38], [.42, .02], [.6, .34], [.14, .3], [.05, .74], [-.05, .74], [-.14, .3], [-.6, .34], [-.42, .02], [-.62, -.38], [-.2, -.3]]; n.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); c.fill();
}
/* ana tabela: 1024x128 */
export function tabela(c, y, ad, bg, fg) {
  c.fillStyle = bg; c.fillRect(0, y, 1024, 128); arma(c, 214, y + 64, 42, '#ffffff', bg); c.fillStyle = fg; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 74px Nunito,sans-serif'; c.fillText(ad, 278, y + 68, 640); c.textBaseline = 'alphabetic';
}
/* küçük baskılar: 1024x256 (arma, bankamatik başlığı, ekran, iki afiş, saat levhası) */
const P = { arma: [0, 0, 128, 128], bank: [128, 0, 384, 64], ekran: [128, 64, 192, 128], saat: [320, 64, 128, 160], a1: [512, 0, 170, 256], a2: [682, 0, 170, 256] };
export function baski(c, y) {
  c.save(); c.translate(0, y); c.fillStyle = '#0c5f53'; c.fillRect(0, 0, 1024, 256); arma(c, 64, 64, 46, '#ffffff', '#0c5f53'); const T = (t, x, Y, b, k, w = 800, e) => { c.fillStyle = k; c.font = `${w} ${b}px Nunito,sans-serif`; c.fillText(t, x, Y, e); };
  c.textAlign = 'left'; T('Bankamatik', 146, 45, 40, '#ffffff'); T('7/24', 400, 45, 36, '#ffd166');
  c.fillStyle = '#eaf4f2'; c.fillRect(128, 64, 192, 128); c.fillStyle = '#0c5f53'; c.fillRect(128, 64, 192, 26); c.textAlign = 'center'; T('Kartınızı takınız', 224, 83, 17, '#fff'); for (let i = 0; i < 6; i++) { const x = 136 + (i % 2) * 92, Y = 100 + (i / 2 | 0) * 29; c.fillStyle = '#c9e2dc'; c.fillRect(x, Y, 84, 22); T(['Para çek', 'Yatır', 'Bakiye', 'Havale', 'Fatura', 'Diğer'][i], x + 42, Y + 16, 13, '#0c4a41'); }
  c.fillStyle = '#f7f8f7'; c.fillRect(320, 64, 128, 160); T('Çalışma', 384, 90, 19, '#0c5f53'); T('saatleri', 384, 110, 19, '#0c5f53'); T('Hafta içi', 384, 142, 16, '#333', 700); T('09.00–17.00', 384, 162, 18, '#111'); T('Öğle arası', 384, 190, 16, '#333', 700); T('12.30–13.30', 384, 210, 18, '#111');
  for (const [x, bg, a, b, d, k] of [[512, '#f1f5f3', 'Kendi', 'işini kur', 'Esnaf kredisi', '#0c5f53'], [682, '#0c5f53', 'Biriken', 'büyür', 'Damla hesabı', '#ffffff']]) {
    c.fillStyle = bg; c.fillRect(x, 0, 170, 256); T(a, x + 85, 42, 32, k); T(b, x + 85, 74, 32, k); T(d, x + 85, 246, 17, k, 700);
    if (x < 600) { c.fillStyle = '#e4b04a'; c.fillRect(x + 30, 128, 110, 84); c.fillStyle = '#7a4a2a'; c.fillRect(x + 42, 160, 40, 34); c.fillRect(x + 96, 150, 32, 62); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#c23a2e'; c.beginPath(); c.moveTo(x + 24 + i * 20.4, 108); c.lineTo(x + 44.4 + i * 20.4, 108); c.lineTo(x + 44.4 + i * 20.4, 136); c.arc(x + 34.2 + i * 20.4, 136, 10.2, 0, Math.PI); c.fill(); } }
    else for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) { c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(x + 29 + i * 28, 210 - j * 20, 12, 7, 0, 0, 7); c.fill(); c.fillStyle = '#d9a032'; c.fillRect(x + 17 + i * 28, 211 - j * 20, 24, 6); }
  }
  c.restore();
}
/* w cephe eni, p yan duvar, dx/dw kapı, x1 iç kenar, T tavan kotu, u(tabela) ve yuva(baskı satırı) atlas yerleri */
export function cephe(B, W, { w, p, dx, dw, x1, T, U, yuva }) {
  const uv = (k) => { const [a, b, c, d] = P[k], h = (q) => yuva[1] - q / 256 * (yuva[1] - yuva[0]), e = .0008; return [[a / 1024 + e, h(b + d) + e], [(a + c) / 1024 - e, h(b + d) + e], [(a + c) / 1024 - e, h(b) - e], [a / 1024 + e, h(b) - e]]; };
  const kb = (m, ...q) => B.box(m, ...q), on = (k, a, b, c, d, z) => B.quad('tabela', [[a, b, z], [c, b, z], [c, d, z], [a, d, z]], uv(k), 0xffffff), z = -.14, A = 2.15, y0 = .24, ust = 3.72;
  /* duvarlar: solda bankamatik gözü, iki yanda açık renk kompozit kaplama, derzli */
  kb('concrete', p, 0, -.24, A, T, -.02, 0xe6e8e6);
  const kapla = (a, b, y, Y) => { const n = Math.max(1, Math.round((Y - y) / .92)); for (let i = 0; i < n; i++) kb('paint', a + .006, y + (Y - y) * i / n + .006, -.02, b - .006, y + (Y - y) * (i + 1) / n - .006, .045, ACIK); kb('paint', a, y, -.02, b, Y, .03, 0x6d7476); };
  kapla(0, .34, .1, 2.82); kapla(x1 - .04, w, .1, 2.82); kapla(.34, .62, .1, 2.82); kapla(A - .3, A, .1, 2.82); kapla(.62, A - .3, 2.2, 2.82); kapla(.62, A - .3, .1, .62); kb('stone', 0, 0, 0, dx - .1, .14, .07, 0x5b6063);
  /* camekân: ince koyu doğrama, boydan boya cam */
  const K = (a, b, c, d, t = .03) => kb('paint', a, b, z - t, c, d, z + t, KOYU), n = 3; kb('paint', A, .1, -.22, dx, y0, -.04, KOYU); for (let i = 0; i < n; i++) { const a = A + (dx - A) * i / n, b = A + (dx - A) * (i + 1) / n; B.quad('glass', [[a, y0, z], [b, y0, z], [b, T, z], [a, T, z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); K(a, y0, a + .045, T); K(b - .045, y0, b, T); }
  K(A, y0, dx, y0 + .05); K(A, T - .06, x1, T); K(dx - .02, .14, dx + .03, T); K(x1 - .05, .14, x1, T);
  /* buzlu folyo: aşağıda sık, yukarı doğru incelen çizgiler */
  for (let i = 0; i < 15; i++) { const y = .82 + i * .05, h = .044 - i * .0026; kb('paint', A + .05, y, z + .018, dx - .03, y + h, z + .02, i === 14 ? ANA : 0xdfe9e6, 'bdlr'); }
  { const a = A + (dx - A) / n; on('a1', a + .5, 1.62, a + 1.13, 2.57, z + .022); on('a2', a + (dx - A) / n + .5, 1.62, a + (dx - A) / n + 1.13, 2.57, z + .022); }
  /* kayar otomatik kapı: kanat camın arkasına çekilmiş, üstte mekanizma ve algılayıcı */
  kb('paint', dx - 1.2, 2.24, -.27, dx, 2.42, -.18, KOYU); kb('paint', dx, 2.24, -.26, x1, 2.42, -.06, KOYU); B.quad('glass', [[dx, 2.42, z], [x1, 2.42, z], [x1, T, z], [dx, T, z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); kb('paint', dx + dw / 2 - .1, 2.27, -.06, dx + dw / 2 + .1, 2.33, -.02, 0x111315);
  { const a = dx - 1.16, b = dx - .02, Z = -.21; B.quad('glass', [[a, .2, Z], [b, .2, Z], [b, 2.24, Z], [a, 2.24, Z]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff); for (const [q, s, r, t] of [[a, .17, b, .24], [a, .17, a + .05, 2.24], [b - .05, .17, b, 2.24]]) kb('paint', q, s, Z - .02, r, t, Z + .02, KOYU); }
  on('saat', x1 + .02, 1.35, x1 + .27, 1.66, .047);
  /* tabela kasası: yüzeyi düz, altında ışık hattı ve gömme spotlar */
  kb('paint', 0, 2.82, 0, w, ust, .2, ANA); { const sw = Math.min(w - 1.2, 6.6), sx = (w - sw) / 2; B.quad('tabela', [[sx, 2.88, .203], [sx + sw, 2.88, .203], [sx + sw, 3.68, .203], [sx, 3.68, .203]], U, 0xffffff); const [l, b] = U[0], [r, t] = U[2], e = .03; for (const [a, c, i, j] of [[.02, sx, l + e, l], [sx + sw, w - .02, r, r - e]]) B.quad('tabela', [[a, 2.88, .203], [c, 2.88, .203], [c, 3.68, .203], [a, 3.68, .203]], [[i, b], [j, b], [j, t], [i, t]], 0xffffff); }
  kb('metal', -.01, 2.8, 0, w + .01, 2.845, .23, CELIK); kb('metal', -.01, ust - .02, 0, w + .01, ust + .03, .24, CELIK); kb('lamp', .1, 2.79, .15, w - .1, 2.802, .185, 0xffffff);
  /* duvara gömülü bankamatik */
  { const a = .62, b = A - .3, m = (a + b) / 2; kb('paint', a, .62, -.02, b, 2.2, .02, ANA); on('bank', a + .03, 1.99, b - .03, 2.17, .024); kb('paint', a + .06, .7, .02, b - .06, 1.94, .07, 0xc3c9ca); kb('paint', a + .1, 1.36, .05, m + .2, 1.86, .085, 0x15181a); on('ekran', a + .15, 1.41, m + .15, 1.81, .087);
    kb('paint', a + .1, .98, .05, b - .1, 1.05, .22, 0x9aa2a4); kb('paint', a + .16, 1.05, .09, m + .02, 1.062, .2, 0x33383b); for (let i = 0; i < 12; i++) kb('metal', a + .19 + (i % 4) * .085, 1.06, .1 + (i / 4 | 0) * .032, a + .255 + (i % 4) * .085, 1.07, .124 + (i / 4 | 0) * .032, [0xe4e7e8, 0xe4e7e8, 0xe4e7e8, 0xc23a2e][i % 4]);
    kb('paint', m + .27, 1.62, .06, b - .1, 1.8, .09, 0x15181a); kb('lit', m + .31, 1.7, .088, b - .14, 1.715, .094, 0x58e08a); kb('paint', m + .27, 1.4, .06, b - .1, 1.52, .09, 0x15181a); kb('paint', a + .16, .8, .06, b - .16, .9, .085, 0x15181a); kb('metal', a + .19, .82, .08, b - .19, .835, .1, CELIK);
    for (const X of [a - .05, b]) kb('metal', X, .95, .04, X + .05, 1.95, .34, CELIK); kb('paint', a - .08, 2.24, 0, b + .08, 2.29, .5, KOYU); kb('lamp', m - .3, 2.232, .2, m + .3, 2.242, .3, 0xffffff); }
  { const q = B._t((.32 + A) / 2, 0, .3); W.dis.push({ l: 'Hesap durumuna bak', k: 'bankamatik', x: q[0], y: 1.4, z: q[2], r: 1.5 }); }
  /* çıkma tabela, kameralar, siren kutusu, çöp kovası */
  { const X = w - .5, Z = .3; kb('paint', X, 2.9, Z, X + .13, 3.62, Z + .72, 0xf1f3f2); kb('metal', X + .045, 3.2, .18, X + .085, 3.28, Z, CELIK); const u = uv('arma'); B.quad('tabela', [[X + .132, 2.94, Z + .68], [X + .132, 2.94, Z + .04], [X + .132, 3.58, Z + .04], [X + .132, 3.58, Z + .68]], u, 0xffffff); B.quad('tabela', [[X - .002, 2.94, Z + .04], [X - .002, 2.94, Z + .68], [X - .002, 3.58, Z + .68], [X - .002, 3.58, Z + .04]], u, 0xffffff); }
  for (const [X, r] of [[A - .14, -.5], [dx - .35, .5]]) { kb('metal', X - .02, 2.64, .03, X + .02, 2.68, .14, 0xe4e6e6); B.geo('paint', new THREE.CylinderGeometry(.036, .036, .2, 14), yer(X, 2.62, .2, Math.PI / 2 + .3, 0, r), 0xeceeee); B.geo('paint', new THREE.CylinderGeometry(.027, .027, .012, 14), yer(X + Math.sin(-r) * -.1, 2.59, .3, Math.PI / 2 + .3, 0, r), 0x101214); }
  kb('paint', x1 + .04, 2.36, .045, x1 + .28, 2.62, .13, 0xf4f5f3); kb('lit', x1 + .1, 2.34, .06, x1 + .22, 2.36, .115, 0x3a7dff);
  B.cyl('metal', A + .02, .14, .86, .24, .14, .14, 0x8f979a, 20); B.cyl('paint', A + .02, .86, .9, .24, .146, .146, KOYU, 20); W.solid(...(() => { const a = B._t(A - .13, 0, .1), b = B._t(A + .17, 0, .38); return [a[0], a[2], b[0], b[2]]; })());
}
