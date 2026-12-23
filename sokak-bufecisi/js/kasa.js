/* Yazar kasa ekranı: ürünleri okut, kart çek ya da para üstünü say. Açıkken oyun durur. */
import * as BZ from './biz.js';
const PARA = [200, 100, 50, 20, 10, 5], RK = { 200: '#7b5ea8', 100: '#3f7fb8', 50: '#c8763a', 20: '#4f9a55', 10: '#b8493f', 5: '#8a6a4a' };
export function createKasa(g) {
  const $k = document.querySelector('#ks'); let A = null; // A: {c, h, L, n, verilen, us, son}
  const cizgi = '<svg viewBox="0 0 46 14" aria-hidden="true"><path d="M2 1v12M5 1v12M9 1v12M11 1v12M15 1v12M18 1v12M20 1v12M25 1v12M28 1v12M30 1v12M34 1v12M38 1v12M40 1v12M44 1v12" stroke="#1c1410" stroke-width="1.6"/></svg>';
  /* müşterinin uzattığı para: toplamı karşılayan akla yakın banknotlar */
  function uzatir(t) { const L = [...new Set([10, 20, 50, 100, 200, Math.ceil(t / 10) * 10, Math.ceil(t / 50) * 50, Math.ceil(t / 100) * 100])].filter((n) => n >= t).sort((a, b) => a - b).slice(0, 3); return L[Math.floor(Math.random() * L.length)] || t; }
  function ac(c, bit) { const h = c.hs, L = c.lines.map((l) => ({ ad: l.kind === 'dish' ? BZ.MENU[l.id].n : BZ.DRINKS[l.id].name, im: g.icon(l), p: l.p || l.price, ok: 0 })); A = { c, h, L, top: h.top + h.kom, us: 0, bit, son: 0 }; A.verilen = h.kart ? 0 : uzatir(A.top); ciz(); g.panel('kasa'); }
  const ustu = () => Math.floor((A.verilen - A.top) / 5) * 5, /* küsurat üstü kalsın */ hepsi = () => A.L.every((q) => q.ok);
  function ciz() {
    const { h, L } = A, n = L.filter((q) => q.ok).reduce((a, q) => a + q.p, 0), T = hepsi(), u = T && !h.kart ? ustu() : 0;
    $k.innerHTML = `<header><h2>Kasa</h2><span class="k-t">${A.c.masa ? 'Masa ' + A.c.masa.n : 'Tezgâh'}</span><button class="btn sm" data-x>Sonra</button></header><div class="k-g"><div class="k-b">${L.map((q, i) => `<button class="k-u${q.ok ? ' ok' : ''}" data-u="${i}" ${q.ok ? 'disabled' : ''}><img src="${q.im}" alt=""><b>${g.esc(q.ad)}</b>${cizgi}</button>`).join('')}</div>
    <div class="k-e"><div class="k-s">${L.filter((q) => q.ok).map((q) => `<p><span>${g.esc(q.ad)}</span><span>${g.tr(q.p)}</span></p>`).join('')}${T && h.tip ? `<p><span>Bahşiş</span><span>${g.tr(h.tip)}</span></p>` : ''}<p class="t"><span>Toplam</span><span>${g.tr(T ? A.top : n)}</span></p></div>
    ${!T ? '<p class="k-n">Ürünlere dokun, barkodları okut.</p>' : h.kart ? '<p class="k-n">Müşteri kartını uzattı.</p><button class="btn red" data-k>Kartı çek</button>' : u ? `<p class="k-n">${g.tr(A.verilen)} verdi. Para üstü: <b>${g.tr(u)}</b></p><div class="k-p">${PARA.map((p) => `<button data-p="${p}" style="background:${RK[p]}">₺${p}</button>`).join('')}</div><div class="k-v"><span>Elinde: <b>${g.tr(A.us)}</b></span><button class="btn sm" data-s ${A.us ? '' : 'disabled'}>Sıfırla</button><button class="btn red sm" data-o ${A.us ? '' : 'disabled'}>Ver</button></div>` : `<p class="k-n">${g.tr(A.verilen)} verdi, tam para.</p><button class="btn red" data-k>Parayı al</button>`}</div></div>`;
  }
  function bitir(fazla) { const { bit } = A; A = null; g.panel(null); bit(fazla); }
  $k.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || !A) return; const d = b.dataset; if (d.x !== undefined) { A = null; g.ses('tap'); return g.panel(null); }
    if (d.u !== undefined) { const q = A.L[+d.u]; if (q.ok) return; q.ok = 1; g.ses('bip'); } else if (d.p) { A.us += +d.p; g.ses('tap'); } else if (d.s !== undefined) { A.us = 0; g.ses('tap'); } else if (d.k !== undefined) return bitir(0);
    else if (d.o !== undefined) { const f = A.us - ustu(); if (f < 0) { g.ses('warn'); ciz(); $k.querySelector('.k-n').innerHTML = `Eksik verdin, <b>${g.tr(-f)}</b> daha ekle.`; return; } return bitir(f); }
    ciz();
  };
  return { ac, get A() { return A; }, ustu: () => (A ? ustu() : 0), kapat: () => { A = null; } };
}
