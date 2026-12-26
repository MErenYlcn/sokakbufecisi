/* Grafik ayarları: her satır tek başına açılıp kapanır. Hazır ayarlar hepsini birden kurar */
export const AD = ['Düşük', 'Orta', 'Yüksek'];
const HZ = [{ coz: 0, gol: 1, efk: 0, yan: 0, doku: 0, kal: 0 }, { coz: 1, gol: 2, efk: 1, yan: 0, doku: 1, kal: 1 }, { coz: 2, gol: 3, efk: 2, yan: 1, doku: 1, kal: 2 }], AK = ['Kapalı', 'Açık'];
const L = [['coz', 'Çözünürlük', 'Görüntünün netliği. Düşük olunca oyun hızlanır.', AD], ['gol', 'Gölgeler', 'Bina, ağaç ve insan gölgeleri.', ['Kapalı', ...AD]], ['efk', 'Işık efektleri', 'Parlama, ışık huzmeleri ve köşe karartması.', ['Kapalı', 'Az', 'Tam']], ['yan', 'Yer yansımaları', 'Islak ve gece zeminde ayna gibi yansıma.', AK], ['doku', 'Yüzey detayı', 'Taş, tuğla ve asfaltın kabartısı.', AK], ['kal', 'Kalabalık', 'Sokaktaki insan ve araba sayısı.', ['Az', 'Orta', 'Çok']]];
export const hazir = (i) => ({ ...HZ[i] }), hangi = (g) => HZ.findIndex((h) => L.every(([k]) => h[k] === g[k]));
/* kayıttan gelen ayar: eksik ya da bozuk satır hazır ayardan tamamlanır; eski kayıttaki tek ayar (q) karşılığına çevrilir */
export function yukle(g, q) { const t = hazir(HZ[q] ? q : 1); if (g && typeof g === 'object') for (const [k, , , S] of L) if (Number.isInteger(g[k]) && g[k] >= 0 && g[k] < S.length) t[k] = g[k]; return t; }
export const oku = (g) => ({ pr: [.9, 1.25, 1.75][g.coz], sh: [512, 512, 1024, 2048][g.gol], sf: [4, 4, 2, 1][g.gol], ped: [3, 5, 8][g.kal], cars: [2, 3, 4][g.kal], far: [22, 32, 60][g.kal] });
export const ayna = (g) => Math.min(g.coz, g.yan ? 2 : 1);
const sec = (k, v, S) => `<div class="seg" role="group">${S.map((t, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${i === v}"${i === v ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`;
export const hazirUI = (h) => AD.map((t, i) => `<button data-h="${i}" aria-pressed="${i === h}"${i === h ? ' class="on"' : ''}>${t}</button>`).join('') + (h < 0 ? '<button class="on" disabled>Özel</button>' : '');
export const ui = (g, akis) => [...L.map(([k, ad, a, S]) => [k, ad, a, S, g[k]]), ['akis', 'Akıcılığı koru', 'Oyun yavaşlarsa netlik kendiliğinden düşer.', AK, +akis]].map(([k, ad, a, S, v]) => `<div class="set"><span>${ad}<small>${a}</small></span>${sec(k, v, S)}</div>`).join('');
