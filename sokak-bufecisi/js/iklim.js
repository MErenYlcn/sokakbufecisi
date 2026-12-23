/* Oda iklimi: her bölmenin sıcaklığı, buharı ve kokusu ayrı hesaplanır; komşu bölmeler birbirine karışır.
   Klima ve vantilatör elektrikle çalışır, havalandırma tadilatı mutfağı boşaltır. */
import * as BZ from './biz.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ID = ['on', 'arka', 'kor', 'mer', 'ust'];
export function createIklim(g) {
  const O = {}, S = () => g.S(); for (const k of ID) O[k] = { t: 22, b: 0, k: 0 };
  /* sokağın sıcaklığı: hava ve saate bağlı */
  const dis = () => ({ yagmur: 14, sis: 13, ruzgar: 17 }[g.hava()] || 23) + 5 * Math.sin(cl((S().h - 7) / 14, 0, 1) * Math.PI);
  const komsu = () => { const s = S(), k = BZ.up(s, 'kor') > 0, m = BZ.up(s, 'kat') > 0, L = []; if (BZ.up(s, 'salon')) L.push(...(k ? [['on', 'kor', .05], ['kor', 'arka', .05]] : [['on', 'arka', .12]])); if (m) L.push(['arka', 'mer', .04], ['mer', 'ust', .05]); return L; };
  const ekle = (id, t, b, k) => { const o = O[id === 'mut' ? 'on' : id]; o.t = cl(o.t + t, 5, 42); o.b = cl(o.b + b, 0, 100); o.k = cl(o.k + k, 0, 100); };
  const konfor = (id) => { const o = O[id]; return cl(1 - Math.max(0, o.t - 27) * .06 - Math.max(0, 17 - o.t) * .06 - Math.max(0, o.b - 45) * .008 - Math.max(0, o.k - 35) * .01, .2, 1); };
  function update(dt) {
    const s = S(), r = g.run(), e = g.elektrik(), D = dis(), hv = BZ.up(s, 'hava');
    if (r) { let y = 0, n = 0; for (const m of [...r.machines, ...r.heat]) if (m.s === 'cooking') n += m.k === 'fritoz' ? 1.6 : m.k ? 1.3 : .7; else if (m.s === 'burnt') y++; ekle('on', n * dt * .055, n * dt * .85, n * dt * .4 + y * dt * 2.4); }
    for (const id of ID) { if (id !== 'on' && !BZ.kurulu(s, id)) continue; const o = O[id], c = BZ.cihaz(s, id), acikH = id === 'on' ? .05 : .012, v = (e && c.v ? .03 : 0) + (id === 'on' ? hv * .022 : hv * .006); o.t += ((id === 'on' ? D : D * .5 + 11) - o.t) * dt * (acikH + v * .5); o.b -= o.b * dt * (acikH * .8 + v); o.k -= o.k * dt * (acikH * .5 + v * .8); if (e && c.k) { o.t += (23 - o.t) * dt * .09; o.b -= o.b * dt * .03; } o.t += g.kisi(id) * dt * .012; }
    for (const [a, b, h] of komsu()) { const A = O[a], B = O[b]; for (const q of ['t', 'b', 'k']) { const d = (A[q] - B[q]) * Math.min(.4, h * dt); A[q] -= d; B[q] += d; } }
  }
  const sifirla = () => { const D = dis(); for (const k of ID) O[k] = { t: k === 'on' ? D : D * .5 + 11, b: 0, k: 0 }; };
  return { O, ekle, konfor, update, sifirla, dis, ferahlat: (id) => { O[id].k *= .3; }, ozet: (id) => { const o = O[id]; return { t: Math.round(o.t), b: Math.round(o.b), k: Math.round(o.k), f: Math.round(konfor(id) * 100) }; } };
}
