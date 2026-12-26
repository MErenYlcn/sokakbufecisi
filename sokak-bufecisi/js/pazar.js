/* Fiyatlar ve tazelik (yalnız veri ve kural): oyuncunun koyduğu fiyat, esnafın her gün değişen fiyatı, malzemenin ömrü. */
import { MENU, DRINKS, LIST, GOODS, beceri, up } from './biz.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v) => Number.isFinite(v), obj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/* ---------- satış fiyatı ---------- */
export const EN = [.6, 1.8], normal = (id) => (MENU[id] ? MENU[id].p : DRINKS[id].price);
export const sat = (S, id) => { const p = normal(id), v = S.fy[id]; return num(v) ? cl(v, Math.ceil(p * EN[0]), Math.floor(p * EN[1])) : p; };
export const oran = (S, id) => sat(S, id) / normal(id), adim = (id) => Math.max(1, Math.round(normal(id) * .05));
export function koy(S, id, v) { const p = normal(id); v = cl(Math.round(v), Math.ceil(p * EN[0]), Math.floor(p * EN[1])); if (v === p) delete S.fy[id]; else S.fy[id] = v; }
export const sinif = (r) => (r <= .92 ? ['Uygun', 'ok'] : r < 1.08 ? ['Normal', ''] : r < 1.25 ? ['Pahalı', 'or'] : ['Çok pahalı', 'bad']);
/* menünün ortalaması, sık istenen ürün daha çok sayılır */
export function ortalama(S) { let a = 0, b = 0; for (const q of LIST) { const w = MENU[q.id] ? MENU[q.id].w : q.c === 'tezgah' ? .15 : .5; a += oran(S, q.id) * w; b += w; } return a / b; }
export const cekim = (S) => { const o = ortalama(S) - 1; return cl(1 - o * (o > 0 ? 1.6 : 1.1), .3, 1.25); };
/* fiyat arttıkça o ürün daha az istenir. Öğrenci fiyata en çok, gurme en az bakar */
export const istek = (S, id, tip) => oran(S, id) ** -({ ogrenci: 3, gurme: .8 }[tip] || 2);
const DAY = { ogrenci: 1.04, normal: 1.1, memur: 1.15, grup: 1.1, gurme: 1.35 };
/* siparişine bakan müşteri: 2 kalkıp gider, 1 söylenir, 0 sorun etmez, −1 sevinir */
export function bakis(S, c) { let a = 0, b = 0; for (const l of c.lines) { a += l.price; b += normal(l.id); } if (!b) return 0; const r = a / b / (1 + .04 * beceri(S, 'paz')), e = DAY[c.tip] || DAY.normal; if (r > e && Math.random() < Math.min(.92, .16 + (r - e) * 4)) return 2; return r > Math.max(1.03, e - .06) ? 1 : r < .9 ? -1 : 0; }

/* ---------- esnafın günlük fiyatı: ilk gün düz, sonra her uyanışta değişir ---------- */
const zar = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, sira = (id) => Object.keys(GOODS).indexOf(id) + 1;
export const piyasa = (S, id) => (S.uy < 1 ? 1 : Math.round((.78 + zar(S.uy, sira(id)) * .44) * 100) / 100);

/* ---------- tazelik. OMUR: alındıktan kaç gece sonra bozulur; burada olmayan ürün bozulmaz ---------- */
export const OMUR = { beyaz: 7, baget: 7, ayvalik: 8, hamburger: 7, lavas: 8, marul: 7, domates: 8, biber: 8, patates: 14, kasar: 12, cheddar: 12, kofte: 9, doner: 9, sinitzel: 9, sosis: 11, salam: 11, sucuk: 15 };
export const omur = (S, id) => OMUR[id] + (S.shop && up(S, 'depo') ? 2 : 0);
/* S.taz[id] = [[adet, alındığı gece], ...], eskisi başta. T(id): elindeki bütün adet (raf, depo, koli, yoldaki). Eksilen en eskiden düşer, fazlası tazedir */
export function esitle(S, T) { for (const id in OMUR) { const L = S.taz[id] || (S.taz[id] = []); let f = T(id) - L.reduce((a, q) => a + q[0], 0); if (f > 0) { const s = L[L.length - 1]; if (s && s[1] === S.uy) s[0] += f; else L.push([f, S.uy]); } while (f < 0 && L.length) { const n = Math.min(-f, L[0][0]); L[0][0] -= n; f += n; if (!L[0][0]) L.shift(); } if (!L.length) delete S.taz[id]; } }
const eski = (S, id, k) => (S.taz[id] || []).reduce((a, q) => a + (S.uy + k - q[1] >= omur(S, id) ? q[0] : 0), 0);
/* bu gece bozulacaklar: [[id, adet], ...] */
export const bozulacak = (S, k = 1) => Object.keys(S.taz).map((id) => [id, eski(S, id, k)]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]);
/* gece: bozulan mal raftan, depodan ve kolilerden çöpe gider */
export function boz(S) {
  const L = []; for (const [id, n] of bozulacak(S, 0)) { let k = n; const al = (v) => { const x = Math.min(k, v); k -= x; return x; }; if (S.stock[id]) S.stock[id] -= al(S.stock[id]); if (S.ambar[id]) { S.ambar[id] -= al(S.ambar[id]); if (!S.ambar[id]) delete S.ambar[id]; } for (const b of S.boxes) if (b.id === id && k) b.n -= al(b.n); if (n - k) L.push([id, n - k]); }
  S.boxes = S.boxes.filter((b) => b.n > 0); return L;
}
/* kayıttan gelen alanların denetimi */
export function merge(d, e) {
  if (obj(e.fy)) for (const k in e.fy) if ((k in MENU || k in DRINKS || /^oz[1-3]$/.test(k)) && num(e.fy[k]) && e.fy[k] > 0) d.fy[k] = Math.round(e.fy[k]);
  if (obj(e.taz)) for (const k in OMUR) if (Array.isArray(e.taz[k])) { const L = e.taz[k].filter((q) => Array.isArray(q) && q[0] > 0 && num(q[1])).map((q) => [q[0] | 0, cl(q[1] | 0, 0, d.uy)]).sort((a, b) => a[1] - b[1]); if (L.length) d.taz[k] = L; }
  if (Array.isArray(e.boz)) d.boz = e.boz.filter((q) => Array.isArray(q) && q[0] in GOODS && q[1] > 0).map((q) => [q[0], q[1] | 0]);
  if (obj(e.hsr)) for (const [k, m] of [['f', 4], ['b', 10], ['kap', 3], ['ilac', 9]]) d.hsr[k] = num(e.hsr[k]) ? cl(e.hsr[k] | 0, 0, m) : 0;
}
/* tarif menüden çıkınca arkasındakilerin numarası kayar, fiyatları da onlarla gider */
export function ozKay(S, j) { for (let i = j + 1; i <= 3; i++) { const v = S.fy['oz' + (i + 1)]; if (num(v)) S.fy['oz' + i] = v; else delete S.fy['oz' + i]; } }
