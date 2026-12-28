/* Sokak riski: malzeme kapan hırsız ve tezgâhta sorun çıkaran müşteri. Kamera ve alarm levhası caydırır.
   Günde en çok birer olay olur; ilk gün hiç olmaz. */
import * as BZ from './biz.js';
import { PALET, TESLIMK } from './ekler.js';
const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
export function createSuc(g) {
  const S = () => g.S(); let P = [], A = null; // P: günün planı, A: süren olay
  const oran = () => (S().owned.kamera ? .45 : 1) * (S().owned.levha ? .65 : 1);
  function basla(kal) { A = null; P = []; const d = S().day; if (d < 2) return; const h = (a, b) => rand(Math.max(a, S().h + .4), Math.max(b, S().h + .5)); if (kal) return; if (Math.random() < .3 * oran()) P.push({ k: 'hirsiz', h: h(10, 20) }); if (Math.random() < .32 * (S().owned.levha ? .5 : 1)) P.push({ k: 'huysuz', h: h(9.5, 19.5) }); }
  const birak = (d, v) => { if (!A) return; const p = A.p; A = null; p.angry = false; p.carry = null; g.EK().leave(p, d, v); };
  function gel(k) {
    if (k === 'hirsiz') {
      const kutu = S().boxes.some((b) => b.t <= 0), hf = kutu ? [PALET[0] + .45, PALET[1] - .1, 'palet'] : BZ.up(S(), 'salon') || Math.random() < .5 ? [TESLIMK[0].d[0], 1.9, 'raf'] : [2.35, -1.35, 'tezgah']; const mal = kutu ? null : Object.keys(BZ.COST).filter((id) => g.stk(id) >= 6); if (!kutu && !mal.length) return;
      const p = g.kisi('isci', { top: '#23262b', bottom: '#2a2d33' }, 6); A = { k, p, st: 'gel', t: 0, hf, mal: mal && pick(mal) }; A.way = g.EK().route(p.g.position, hf[0], hf[1]); if (S().owned.kamera) { g.msg('Kamera uyarısı: Şüpheli biri dükkânın çevresinde dolanıyor.'); g.bildir(); } return;
    }
    const p = g.kisi('taksici', { top: '#6b3a2a' }, -6); A = { k, p, st: 'gel', t: 0, way: null }; A.way = g.EK().route(p.g.position, -2.35, -1.3);
  }
  function kap() { // çalınan mal: paletten bir koli ya da raftan birkaç ürün
    const s = S(); if (A.hf[2] === 'palet') { const i = s.boxes.findIndex((b) => b.t <= 0); if (i < 0) return false; A.al = s.boxes.splice(i, 1)[0]; A.kutu = 1; g.kutular(); } else { const id = A.mal, n = Math.min(6, g.stk(id)); if (!n) return false; s.stock[id] -= n; A.al = { id, n }; g.stok(); } A.p.carry = 'bag'; return true;
  }
  function yakala() {
    const a = A; if (!a || a.k !== 'hirsiz') return; if (a.al) { const s = S(); if (a.kutu) { s.boxes.push(Object.assign(a.al, { t: 0 })); g.kutular(); } else { s.stock[a.al.id] = Math.min(g.cap(), g.stk(a.al.id) + a.al.n); g.stok(); } } a.p.talk = 1.5; g.V().soyle(a.p, pick(['Tamam usta, bırakıyorum!', 'Şey, ben bakıyordum sadece.']), 1); g.msg(a.al ? 'Hırsızı yakaladın, mal yerine döndü.' : 'Şüpheliyi uzaklaştırdın.'); g.xp(10); g.sfx('done'); const d = a.p.g.position.x > g.pw().x ? 1 : -1; birak(d, 4.2); g.saved();
  }
  /* sorun çıkaran kovalanınca */
  function kov() { if (!A || A.k !== 'huysuz') return false; birak(undefined, 4.2); g.xp(8); g.sfx('done'); g.msg('Sorun çıkaranı kovaladın, dükkân rahatladı.'); return true; }
  const COZ = [['Sakinleştir', () => { const a = A; if (Math.random() < .55 + BZ.beceri(S(), 'paz') * .12) { g.V().soyle(a.p, 'Haklısın usta, kusura bakma.'); g.xp(6); g.msg('Tartışma tatlıya bağlandı.'); birak(); } else { g.V().soyle(a.p, 'Bana ders verme!', 1); a.kiz = (a.kiz || 0) + 1; g.homurtu(); } }], ['Çay ısmarla: ₺8', () => { if (S().money < 8) return g.warn('Paran yetmiyor.'); S().money -= 8; S().fin.malzeme += 8; g.V().soyle(A.p, 'Eh, eyvallah usta.'); g.msg('Çayı alınca sakinleşti.'); g.hud(); birak(); }]];
  function acts(o) { if (!A || A.st === 'gel' && A.k === 'huysuz') return; const q = A.p.g.position; if (!g.facing(q.x, q.y + 1.2, q.z, A.k === 'hirsiz' ? 2.7 : 3.4, .7)) return; if (A.k === 'hirsiz') o.push([A.al ? 'Hırsızı durdur' : 'Hırsızı uzaklaştır', yakala]); else o.push(...COZ); }
  function update(dt) {
    const s = S(), r = g.run(); if (!r) return; if (!A) { const i = P.findIndex((q) => s.h >= q.h); if (i >= 0 && r.open) gel(P.splice(i, 1)[0].k); return; }
    const p = A.p, E = g.EK(); A.t += dt;
    if (A.k === 'hirsiz') {
      if (A.st === 'gel') { if (E.walk(p, A.way, 1.7, dt)) { A.st = 'kap'; A.t = 0; p.mode = 'work'; } if (A.t > 60) birak(); return; }
      if (A.st === 'kap') { p.turnTo(g.kr() + (A.hf[2] === 'raf' ? Math.PI / 2 : 0), dt); if (A.t < 3.2) return; p.mode = 'stand'; if (!kap()) return birak(); A.st = 'kac'; A.t = 0; const d = p.g.position.x < g.pw().x ? -1 : 1, q = g.kp(d * -7, 0, g.far()); A.way = E.route(p.g.position, d * -7, g.far()); A.way.push([Math.max(-31, Math.min(31, q.x + d * 24)), q.z]); g.warn(`Hırsız ${g.nm(A.al.id).toLocaleLowerCase('tr')} kaptı! Peşinden koş.`); g.sfx('angry'); return; }
      if (E.walk(p, A.way, A.t < 5 ? 3.0 : 3.5, dt)) { const c = g.birim(A.al.id) * A.al.n; g.msg(`Hırsız kaçtı. Kayıp: ${A.al.n} ${g.nm(A.al.id).toLocaleLowerCase('tr')}, yaklaşık ${g.tr(c)}.${s.owned.kamera ? '' : ' Güvenlik kamerası çoğunu caydırır.'}`); const q = p; A = null; g.sil(q); g.saved(); }
      return;
    }
    if (A.st === 'gel') { if (E.walk(p, A.way, 1.6, dt)) { A.st = 'bagir'; A.t = 0; A.n = 0; p.angry = true; g.V().soyle(p, pick(['Geçen sefer paramın üstünü eksik verdin!', 'Bu ne biçim dükkân, müdürü çağır!', 'Sıra mıra dinlemem, önce ben!']), 1); g.homurtu(); g.msg('Tezgâhın önünde biri sorun çıkarıyor. Yanına git, sakinleştir.'); } return; }
    p.turnTo(g.kr(), dt); for (const c of g.waits()) c.pat -= dt * .35; if (A.t > (A.n + 1) * 9) { A.n++; g.V().soyle(p, pick(['Duyuyor musun beni!', 'Herkese anlatacağım bunu!']), 1); g.homurtu(); } if (A.t > 36 || A.kiz > 2) { BZ.addReview(s, 1, 'Dükkânda kavga vardı, sahibi ilgilenmedi.'); g.bildir(); g.msg('Söylene söylene gitti, kötü yorum bıraktı.'); birak(); g.saved(); }
  }
  const bitir = () => { if (A) { const q = A.p; if (A.al) { if (A.kutu) S().boxes.push(Object.assign(A.al, { t: 0 })); else S().stock[A.al.id] = g.stk(A.al.id) + A.al.n; } A = null; g.sil(q); } P = []; };
  return { kov, basla, update, acts, bitir, yakala, gel, get A() { return A; }, get P() { return P; } };
}
