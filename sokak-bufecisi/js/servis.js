/* 3.0 servis: ürün eline gelir, müşteriye sen verirsin. Paketleme, masa tepsisi, elle doğrama, baharat, döner ocağı,
   arabaya servis, telefon siparişi, yoğun saat, sürprizler, raf düzeni ve köhne dükkân. Oyuna `g` ile bağlanır.
   run.el eldekidir: {k:'urun', it} | {k:'poset', L} | {k:'tepsi', c}; it: {kind, id} ya da {kind:'dish', bread, ings, perf, cit, bah, pk} */
import * as THREE from 'three';
import * as BZ from './biz.js';
import { makeCar } from './vehicles.js';
import { gecitYol, gecitKoy, gecitEngel } from './depo.js';
import { buildPoset, buildTepsi, buildEl, buildPaket } from './istasyon.js';

const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), kucuk = (t) => t.toLocaleLowerCase('tr');
const POZ = { urun: { p: [.21, -.25, -.56], r: [.22, -.25, 0] }, icecek: { p: [.17, -.24, -.42], r: [.05, 0, 0] }, poset: { p: [.25, -.42, -.62], r: [.04, -.3, 0] }, tepsi: { p: [.04, -.33, -.8], r: [.22, 0, 0] } };
export const BAH = { pul: 'Pul biber', kekik: 'Kekik' }, POSMAX = 8, KESIM = 4;

export function createServis(g) {
  const S = () => g.S(), R = () => g.run(), K = () => g.K(), nm = (id) => BZ.GOODS[id].name; let uy = {}, bicT = 0, kdT = 0, hazT = 0;
  const ist = (l) => (l.kind === 'drink' ? BZ.DRINKS[l.id].name : BZ.MENU[l.id].n), ad = (t) => { if (t.kind === 'drink') return BZ.DRINKS[t.id].name; const m = Object.values(BZ.MENU).find((q) => q.b === t.bread && q.i.join() === t.ings.join()); return m ? m.n : 'Ürün'; };
  const esles = (t, l) => (l.kind === 'drink' ? t.kind === 'drink' && t.id === l.id : t.kind !== 'drink' && t.bread === l.bread && t.ings.join() === l.ings.join());
  const parca = (t) => (t.kind === 'drink' ? [t.id] : [t.bread, ...t.ings].filter(Boolean)), notu = (l) => [l.bah && BAH[l.bah], l.cit && 'Çıtır'].filter(Boolean).join(', ');
  const bekler = (c) => c && c.st === 'wait', yeni = (c, t) => c.lines.filter((l) => !l.done && esles(t, l)).sort((a, b) => (b.bah && (t.bah || []).includes(b.bah) ? 1 : 0) - (a.bah && (t.bah || []).includes(a.bah) ? 1 : 0))[0];
  const elde = () => { const r = R(), e = r.el; return [...(e && e.k === 'urun' ? [e.it] : []), ...(e && e.k === 'poset' ? e.L : []), ...r.poset]; };
  /* siparişi süren herkes: tezgâh, masa, araba, telefon. En sabırsızı önde */
  const istek = () => g.waits().filter((c) => c && (c.st === 'wait' || c.st === 'tel')).sort((a, b) => a.pat - b.pat);
  /* henüz ne verilmiş ne de paketlenmiş satırlar */
  function kalan() { const H = elde(), o = []; for (const c of istek()) for (const l of c.lines) { if (l.done) continue; const i = H.findIndex((t) => esles(t, l)); if (i >= 0) H.splice(i, 1); else o.push(l); } return o; }

  /* ---------- el ---------- */
  function model(e) { if (e.k === 'poset') return buildPoset(e.L, false); if (e.k === 'tepsi') return e.c.tray; const o = e.it.pk ? buildPaket(e.it) : buildEl(e.it); return o; }
  function tut(e, from) { const r = R(); if (r.el) return false; const o = model(e); if (e.k !== 'tepsi') { g.scene().add(o); o.position.copy(from); } e.o = o; r.el = e; g.take(o, POZ[e.k === 'urun' && e.it.kind === 'drink' ? 'icecek' : e.k]); return true; }
  /* eldekini bırakır; dönüş: dünyadaki yeri */
  function bos() { const r = R(), e = r && r.el; if (!e) return null; const p = e.o.getWorldPosition(new THREE.Vector3()); g.birak(e.o); r.el = null; return p; }
  function al(it, from) { if (!tut({ k: 'urun', it }, from)) return false; if (!uy.al) { uy.al = 1; const c = istek().find((q) => yeni(q, it)); g.msg(!c ? `${ad(it)} elinde. Tabağa bırakabilirsin.` : c.masa ? `${ad(it)} elinde. Masa ${c.masa.n} için tepsiye koy.` : c.paket ? `${ad(it)} elinde. Bu sipariş paket, paketleme köşesine götür.` : `${ad(it)} elinde. Müşteriye bak ve ver.`); } return true; }
  /* pişen ya da hazırlanan ürün: ele, el doluysa tabağa */
  function cikar(it, from, end) { it.kind = 'dish'; if (g.oto && otoVer(it, from)) { end(); return true; } if (!R().el && !g.oto) { al(it, from); end(); return true; } return g.toPlate(it, from, end); }

  /* ---------- tezgâh yardımcısı: ürünü sahibine kendisi ulaştırır ---------- */
  function otoVer(t, from) {
    const L = istek().map((c) => [c, yeni(c, t)]).filter((q) => q[1] && (q[0].st !== 'tel')); const q = L.find(([c]) => !c.paket) || L[0]; if (q && !q[0].paket) { const [c, l] = q; l.oto = 1; g.fly(ucan(t), from, c.masa ? g.topPos(K().servis, .1) : g.yer(c), .4, .28); ver(c, l, t); return true; }
    if ((q || istek().some((c) => c.st === 'tel' && yeni(c, t))) && R().poset.length < POSMAX) { t.pk = 1; t.oto = 1; koyP(t, from); return true; } return false;
  }
  const otoIcecek = (t, from) => otoVer(t, from), poseteKoy = (t, from) => { const e = R().el, L = e.L.concat(t); t.pk = 1; bos(); tut({ k: 'poset', L }, from); g.ses('box'); };
  const ucan = (t) => { const o = t.pk ? buildPaket(t) : buildEl(t); o.scale.multiplyScalar(1.15); return o; };

  /* ---------- verme ---------- */
  function ver(c, l, t) {
    if (l.bah && !l.oto && !t.oto) { if ((t.bah || []).includes(l.bah)) c.pf = (c.pf || 0) + 5; else { c.adj = (c.adj || 0) - .06; g.V().soyle(c.p, `${BAH[l.bah]} istemiştim ama neyse.`); } } else if (!l.bah && (t.bah || []).length) { c.adj = (c.adj || 0) - .05; g.V().soyle(c.p, 'Baharat istememiştim usta.'); }
    if (l.cit && !l.oto && !t.oto) { if (t.cit) c.pf = (c.pf || 0) + 6; else c.adj = (c.adj || 0) - .04; }
    if (t.bay) { c.adj = (c.adj || 0) - .08; g.V().soyle(c.p, 'Bu çay bayatlamış usta.'); } else if (t.taze) { c.pf = (c.pf || 0) + 2; if (Math.random() < .5) g.V().soyle(c.p, pick(['Tavşan kanı, eline sağlık!', 'Oh, mis gibi demlenmiş.'])); }
    if (t.el && !t.oto) { c.pf = (c.pf || 0) + t.el * 2; if (t.el > 1 && Math.random() < .4) g.V().soyle(c.p, pick(['Sosu tam kararında, eline sağlık!', 'Tost dediğin böyle olur usta!', 'El emeği belli oluyor.'])); }
    if (c.paket) { if (t.pk) c.pf = (c.pf || 0) + 2; else if (t.kind !== 'drink') { c.adj = (c.adj || 0) - .08; if (!c.pks) { c.pks = 1; g.V().soyle(c.p, 'Paket istemiştim usta.'); } } }
    if (c.masa) (c.tL = c.tL || []).push(l); g.serve(c, l, t.perf); if (c.masa && c.st === 'wait') tepsiCiz(c);
  }
  /* tezgâhtaki ya da arabadaki müşteriye eldekini verir. Dönüş: bir şey verildi mi */
  function uzat(c, at) {
    const r = R(), e = r.el; if (!e || !bekler(c)) return false;
    if (e.k === 'urun') { const l = yeni(c, e.it); if (!l) { g.warn(`Bu müşteri ${kucuk(ad(e.it))} istemedi.`); return false; } const it = e.it, p = bos(); g.fly(ucan(it), p, at, .34, .16); g.sfx('place'); ver(c, l, it); return true; }
    if (e.k !== 'poset') return false; let n = 0; const L = e.L.slice(); for (const t of L) { const l = c.st === 'wait' && yeni(c, t); if (l) { e.L.splice(e.L.indexOf(t), 1); n++; t._l = l; } } if (!n) { g.warn('Poşettekiler bu müşterinin değil.'); return false; }
    const V = L.filter((t) => t._l), kalL = e.L, p = bos(); g.fly(buildPoset(V, false), p, at, .4, .16); g.sfx('place'); if (kalL.length) tut({ k: 'poset', L: kalL }, p); for (const t of V) { const l = t._l; delete t._l; if (c.st === 'wait') ver(c, l, t); } if (c.st === 'wait') g.msg(`Eksik kaldı: ${c.lines.filter((l) => !l.done).map(ist).join(', ')}.`); return true;
  }
  const musteri = (i) => { const c = R().cust[i]; if (!c) return; if (!R().el) return; uzat(c, g.yer(c)); };

  /* ---------- paketleme ---------- */
  function posetCiz() { const G = K().poset; G.clear(); G.add(buildPoset(R() ? R().poset : [], true)); G.traverse((m) => { m.castShadow = false; }); }
  function koyP(t, from) { R().poset.push(t); g.fly(ucan(t), from, g.topPos(K().paket, .2), .34, .2, () => R() && posetCiz()); g.ses('box'); }
  function paket() {
    const r = R(), e = r.el; if (e && e.k === 'tepsi') return g.warn('Elinde tepsi var.');
    if (e && e.k === 'poset') { if (r.poset.length) { if (r.poset.length + e.L.length > POSMAX) return g.warn('Tezgâhtaki poşet dolu.'); } r.poset.push(...e.L); bos(); posetCiz(); return g.sfx('place'); }
    if (e) { if (r.poset.length >= POSMAX) return g.warn('Poşet doldu. Önce onu ver.'); const t = e.it; t.pk = 1; koyP(t, bos()); if (!uy.pk) { uy.pk = 1; g.msg('Paketlendi, poşete girdi. Sipariş tamamlanınca poşeti al.'); } return; }
    if (!r.poset.length) return g.warn('Poşet boş. Önce ürünü eline al, buraya getir.'); const L = r.poset; r.poset = []; posetCiz(); tut({ k: 'poset', L }, g.topPos(K().poset, .05)); g.ses('box');
  }
  /* tezgâhtaki poşet kimin siparişini tamamlıyor */
  const posetKim = (L) => istek().find((c) => { if (c.masa || c.st !== 'wait' || !(c.paket || c.dis)) return false; const H = L.slice(); return c.lines.filter((l) => !l.done).every((l) => { const i = H.findIndex((t) => esles(t, l)); if (i < 0) return false; H.splice(i, 1); return true; }); });

  /* ---------- masa tepsisi ---------- */
  const masalar = () => g.EK().C, tepsili = () => masalar().filter((c) => c.ts !== undefined);
  function tepsiCiz(c) { if (c.ts === undefined) { let i = 0; while (tepsili().some((q) => q.ts === i)) i++; c.ts = i; } if (c.tray) c.tray.removeFromParent(); c.tray = buildTepsi((c.tL || []).map((l) => g.food(l))); rafta(c); }
  function rafta(c) { const G = K().serG; G[Math.min(2, c.ts)].add(c.tray); c.tray.position.set(0, c.ts > 2 ? (c.ts - 2) * .15 : 0, 0); c.tray.rotation.set(0, 0, 0); c.tray.scale.setScalar(1); }
  const hazirT = () => masalar().filter((c) => c.st === 'servis' && !c.by && c.tray).sort((a, b) => a.pat - b.pat)[0], masaIst = (t) => istek().find((c) => c.masa && yeni(c, t));
  function servis() {
    const r = R(), e = r.el; if (e && e.k === 'tepsi') { const c = e.c; bos(); c.by = null; if (c.ts === undefined) c.ts = 0; rafta(c); return g.sfx('place'); }
    if (e && e.k === 'poset') return g.warn('Paketli ürün masaya gitmez.'); if (e) { const c = masaIst(e.it); if (!c) return g.warn('Masalardan bunu isteyen yok.'); const l = yeni(c, e.it), it = e.it; bos(); g.sfx('place'); return ver(c, l, it); }
    const c = hazirT(); if (!c) { const w = istek().find((q) => q.masa); return g.warn(w ? `Masa ${w.masa.n} için eksik: ${w.lines.filter((l) => !l.done).map(ist).join(', ')}.` : 'Hazır tepsi yok.'); } al2(c);
  }
  function al2(c) { c.by = 'el'; g.scene().attach(c.tray); if (tut({ k: 'tepsi', c }, null)) { c.ts = undefined; if (!uy.tp) { uy.tp = 1; g.msg(`Tepsi elinde. Masa ${c.masa.n}, ${{ on: 'dükkânın önünde', arka: 'arka salonda', ust: 'üst katta' }[BZ.secOf(c.masa.d)] || 'salonda'}. Götürüp önlerine koy.`); } } }
  /* masaya bakınca: önlerine koy */
  function masa(c) { const e = R().el; if (!e || e.k !== 'tepsi' || e.c !== c) return; bos(); c.by = null; c.pf = (c.pf || 0) + 3; g.EK().give(c); g.V().soyle(c.p, pick(['Ellerine sağlık usta!', 'Oh, mis gibi!', 'Sağ ol, afiyetle yeriz.'])); g.sfx('done'); }
  /* masa kalkarsa tepsisi de gider */
  function birakti(c) { const r = R(); if (r && r.el && r.el.k === 'tepsi' && r.el.c === c) { bos(); g.msg(`Masa ${c.masa.n} kalktı, tepsi boşa gitti.`); } c.ts = undefined; }

  /* ---------- çöp, tabak ---------- */
  function at() { const r = R(), e = r.el; if (!e) return; if (e.k === 'tepsi') return g.warn('Bu tepsi masanın, götür ya da yerine bırak.'); bos(); g.V().kirlet('cop', 1); g.ses('clack'); g.msg(e.k === 'poset' ? 'Poşet çöpe gitti.' : `${ad(e.it)} çöpe gitti.`); }
  function tabak(i) { const r = R(), e = r.el, t = r.plates[i]; if (e) { if (e.k !== 'urun') return g.warn('Önce elindekini bırak.'); if (t) return g.warn('Bu tabak dolu.'); r.plates[i] = e.it; bos(); g.plateView(i, e.it); return g.sfx('place'); } if (!t) return; r.plates[i] = null; g.plateView(i, null); al(t, g.topPos(K().plates[i], .05)); }

  /* ---------- doğrama ---------- */
  const dogN = (id) => S().dog[id] || 0;
  function dogBasla(id) { const r = R(); if (r.dog) { if (r.dog.id === id) return dogra(); return g.warn(`Tahtada ${kucuk(nm(r.dog.id))} var, önce onu doğra.`); } if (g.stk(id) < 1) return g.out(id); r.dog = { id, n: 0 }; const m = g.ing(id); m.scale.setScalar(1.5); g.fly(m, g.topPos(K().items[id], .1), g.topPos(K().dog, .05), .3, .2, () => R() && R().dog && dogCiz()); g.sfx('place'); if (!uy.dog) { uy.dog = 1; g.msg('Doğrama tahtasına bak ve dört kez kes.'); } }
  function dogCiz() { const G = K().dogY, d = R() && R().dog; G.clear(); if (!d) return; for (let i = 0; i <= d.n; i++) { const m = g.ing(d.id); m.scale.setScalar(d.n ? .95 : 1.5); m.position.set((i - d.n / 2) * .05, 0, (i % 2) * .03 - .015); m.rotation.y = i * .7; G.add(m); } }
  function dogra() { const d = R().dog; if (!d) return g.warn('Tahta boş. Tezgâhtan domates, biber ya da marul al.'); if (bicT > .12) return; bicT = .3; d.n++; g.ses('clack'); if (d.n < KESIM) return dogCiz(); S().dog[d.id] = Math.min(BZ.DOGN * 2, dogN(d.id) + BZ.DOGN); R().dog = null; K().dogY.clear(); g.sfx('part'); g.msg(`${nm(d.id)} doğrandı, ${dogN(d.id)} porsiyon hazır.`); }
  const dogla = (id) => { S().dog[id] = Math.min(BZ.DOGN * 2, dogN(id) + BZ.DOGN); g.ses('clack'); };

  /* ---------- baharat ---------- */
  function bah(k) {
    const r = R(), e = r.el, b = r.board, t = e && e.k === 'urun' && e.it.kind !== 'drink' && !e.it.pk ? e.it : !e ? b : null; if (!t || (t === b && !b.ings.length)) return g.warn('Baharat, tahtadaki ya da elindeki yemeğe serpilir.'); t.bah = t.bah || []; if (t.bah.includes(k)) return g.warn(`${BAH[k]} zaten var.`); t.bah.push(k); g.sfx('ingredient', 3); const p = e ? e.o.getWorldPosition(new THREE.Vector3()) : g.topPos(K().board, .12); for (let i = 0; i < 12; i++) g.puff(p.x + rand(-.05, .05), p.y + .12, p.z + rand(-.05, .05), k === 'pul' ? 0xb3301a : 0x6d7a3a, .02, .5, 0, 2.2, rand(-.1, .1), rand(-.1, .1), 1); g.msg(`${BAH[k]} serpildi.`);
  }

  /* ---------- döner ocağı ---------- */
  const donH = () => R().don;
  function donerlik() {
    const d = donH(), r = R(); if (g.stk('doner') < 1) return g.out('doner'); if (r.el) return g.warn('Önce elindekini bırak.'); if (d < .6) return g.warn('Döner daha çiğ, yüzü kızarsın.'); const uy2 = g.fits('doner'); if (!uy2 && r.tray.length >= 4) return g.warn('Pişenler tepsisi dolu.');
    const iyi = d >= .9 && d < 1.45, from = g.topPos(K().don, .2); r.don = Math.max(0, d - .62); if (r.don > .7) r.don = .35; g.use('doner'); if (iyi) { g.float('Tam kıvamında!', from.clone(), 'sm'); if (uy2) r.board.perf = true; } if (uy2) g.toBoard('doner', from); else g.tepsiye('doner', from); g.ses('clack');
  }

  /* ---------- düğme yazıları: undefined ise oyunun kendi yazısı geçerli ---------- */
  function lbl(k, a) {
    const r = R(), e = r.el, d = r.dog;
    if (k === 'musteri') { const c = r.cust[a]; if (!c) return ''; if (!e || c.st !== 'wait') return ''; if (e.k === 'urun') return yeni(c, e.it) ? `Ver: ${ad(e.it)}` : ''; return e.k === 'poset' && e.L.some((t) => yeni(c, t)) ? 'Poşeti ver' : ''; }
    if (k === 'paket') return e ? (e.k === 'urun' ? 'Paketle' : e.k === 'poset' ? 'Poşeti bırak' : '') : r.poset.length ? `Poşeti al: ${r.poset.length} ürün` : '';
    if (k === 'servis') { if (e && e.k === 'tepsi') return 'Tepsiyi bırak'; if (e) { const c = e.k === 'urun' && !e.it.pk && masaIst(e.it); return c ? `Masa ${c.masa.n} tepsisine koy` : ''; } const c = hazirT(); return c ? `Tepsiyi al: Masa ${c.masa.n}` : ''; }
    if (k === 'bah') return e ? (e.k === 'urun' && e.it.kind !== 'drink' && !e.it.pk && !(e.it.bah || []).includes(a) ? BAH[a] + ' serp' : '') : r.board && r.board.ings.length && !(r.board.bah || []).includes(a) ? BAH[a] + ' serp' : '';
    if (k === 'dogra') return !e && d ? `${nm(d.id)} kes ${d.n}/${KESIM}` : ''; if (k === 'donerlik') return !g.has('donerlik') || g.stk('doner') < 1 || e ? '' : r.don >= .6 ? 'Döner kes' : ''; if (k === 'kohne') return '';
    if (k === 'plate') return e ? (e.k === 'urun' && !e.it.pk && !r.plates[a] ? 'Tabağa bırak' : '') : r.plates[a] ? `${ad(r.plates[a])} al` : ''; if (k === 'temiz' && a === 'cop' && e && e.k !== 'tepsi') return 'Çöpe at';
    if (e) { if (k === 'drink' && e.k === 'poset') return undefined; if (k === 'machine') return r.machines[a].s === 'ready' && r.plates.includes(null) ? 'Tostu tabağa al' : r.machines[a].s === 'cooking' ? undefined : ''; if (k === 'isi') return undefined; return ''; }
    if (k === 'ing') { if (a === 'doner' && g.has('donerlik')) return ''; if (BZ.DOGRA[a] && dogN(a) < 1) return d || g.stk(a) < 1 ? '' : nm(a) + ' doğra'; } return undefined;
  }
  /* el doluyken yalnız bunlar yapılır */
  const izin = (k, a) => { const e = R().el; if (!e || ['musteri', 'paket', 'servis', 'plate', 'bah', 'kasa', 'isi', 'machine'].includes(k) || (k === 'temiz' && a === 'cop') || (k === 'drink' && e.k === 'poset')) return true; g.warn(e.k === 'tepsi' ? 'Elinde tepsi var. Götür ya da yerine bırak.' : 'Elin dolu. Önce ver, tabağa bırak ya da çöpe at.'); return false; };

  /* ---------- sıradaki doğru hamle ---------- */
  function adim() {
    const r = R(), e = r.el; if (e) {
      if (e.k === 'tepsi') return ['masa', e.c, `Tepsiyi Masa ${e.c.masa.n} önüne götür.`];
      if (e.k === 'poset') { const i = r.cust.findIndex((c) => bekler(c) && e.L.some((t) => yeni(c, t))); if (i >= 0) return ['musteri', i, 'Poşeti müşteriye ver.']; if (A && A.c.st === 'wait' && e.L.some((t) => yeni(A.c, t))) return ['araba', undefined, 'Poşeti geçitteki arabaya götür.']; return istek().some((c) => c.st === 'tel') ? ['paket', undefined, 'Kurye gelene kadar poşeti tezgâha bırak.'] : ['cop', undefined, 'Bu poşeti isteyen kalmadı.']; }
      const c = istek().find((q) => yeni(q, e.it)), l = c && yeni(c, e.it); if (!c) { const p = r.plates.findIndex((q) => !q); return p >= 0 ? ['plate', p, 'İsteyen yok, tabağa bırak.'] : ['cop', undefined, 'İsteyen yok, çöpe at.']; } if (l.bah && e.it.kind !== 'drink' && !e.it.pk && !(e.it.bah || []).includes(l.bah)) return ['bah', l.bah, `${BAH[l.bah]} serp.`];
      if (c.masa) return ['servis', undefined, `Masa ${c.masa.n} tepsisine koy.`]; if ((c.paket || c.dis) && r.poset.length < POSMAX) return ['paket', undefined, 'Bu sipariş paket. Paketle.']; return ['musteri', c.slot, `${ad(e.it)} elinde, müşteriye ver.`];
    }
    const h = hazirT(); if (h && !(g.EK().mod() === 1)) return ['servis', undefined, `Masa ${h.masa.n} hazır, tepsiyi al.`]; if (r.poset.length && posetKim(r.poset)) return ['paket', undefined, 'Poşet tamam, al ve ver.']; if (r.dog) return ['dogra', undefined, `${nm(r.dog.id)} kes.`]; return null;
  }

  /* ---------- arabaya servis ---------- */
  let A = null; const RENK = [0xb9bdc0, 0x7a1f22, 0x1f3850, 0xe6e4dc, 0x51604a], kukla = () => ({ g: { position: new THREE.Vector3(), visible: false }, talk: 0, give: 0, mood: 0 });
  function disi(tur, adi, lines, pat, tip = 'normal') { const c = { dis: tur, ad: adi, p: kukla(), lines, paket: 1, st: 'yol', pat, max: pat, lt: 0, slot: -1 }; g.V().girdi(c, tip); return c; }
  function arabaGel() { if (A || g.gecitVar()) return false; const L = g.order(0, 'normal'); if (!L.length) return false; const van = makeCar(pick(['hatch', 'sedan']), pick(RENK)); g.scene().add(van); A = { yol: gecitYol(g), van, s: 0, v: 5, st: 'gel', c: disi('araba', 'Araba', L, 150) }; gecitKoy(A.yol, van, 0); R().dis.push(A.c); g.msg('Arabaya servis: bir araç geçide giriyor.'); g.ses('notify'); return true; }
  function arabaGit() { if (!A) return; A.van.removeFromParent(); A = null; }
  function arabaUp(dt) {
    if (!A) return; const { van, c } = A; if (A.st === 'dur') { if (c.st === 'wait') { c.pat -= dt; if (c.pat <= 0) { c.st = 'out'; g.kacti(c); biter(c); A.st = 'git'; A.v = 0; g.msg('Arabadaki müşteri beklemekten vazgeçti.'); } } else { A.t = (A.t || 0) + dt; if (A.t > 1.6) { A.st = 'git'; A.v = 0; } } return; }
    const son = A.st === 'gel' ? A.yol.dur : A.yol.len, kal = son - A.s, var1 = gecitEngel(g, van); A.bek = var1 ? (A.bek || 0) + dt : 0; const want = var1 ? 0 : Math.min(Math.abs(van.position.x) > 31 ? 4.6 : 3.4, A.st === 'gel' ? Math.sqrt(Math.max(0, kal) * 2.4) + .15 : 9); A.v = Math.max(0, A.v + cl(want - A.v, -9 * dt, 2.4 * dt)); A.s = Math.min(son, A.s + A.v * dt); gecitKoy(A.yol, van, A.s); van.userData.don(A.v * dt); c.p.g.position.copy(van.position);
    if (kal < .06 || (A.st === 'gel' && kal < 1.6 && A.bek > 1)) { if (A.st === 'git') return arabaGit(); A.st = 'dur'; A.v = 0; c.st = 'wait'; g.masaTicket(c); g.korna(van.position); g.msg(`Geçitte araba bekliyor: ${c.lines.map(ist).join(', ')}. Paketleyip camına götür.`); }
  }
  const biter = (c) => { const L = R() && R().dis, i = L ? L.indexOf(c) : -1; if (i >= 0) L.splice(i, 1); if (c.el) { c.el.remove(); c.el = null; } };
  /* dışarıdaki müşterinin siparişi bitti */
  function disBitti(c) { if (c.dis === 'sct') { biter(c); return g.sct().hazir(c); } const at = A && A.c === c ? A.van.position.clone().setY(1.9) : g.topPos(K().paket, .6); g.settle(c, c.pat / c.max, at); c.st = 'out'; biter(c); }
  const arabaYakin = () => { if (!A || A.st !== 'dur' || A.c.st !== 'wait') return false; const p = g.pw(), w = A.van.position; return !g.ust() && Math.hypot(p.x - w.x, p.z - w.z) < 3.3 && g.facing(w.x, 1.1, w.z, 3.6, .45); };
  const araba = () => { if (A && A.st === 'dur') uzat(A.c, A.van.position.clone().setY(1.15)); };

  /* ---------- telefonla toplu sipariş ---------- */
  function telGel() { const r = R(); if (r.tel || g.sct().P || r.dis.some((c) => c.dis === 'tel')) return false; const L = g.order(3, 'grup'); if (L.length < 2) return false; const c = disi('tel', 'Telefon', L, 240, 'grup'); c.say = 'Telefon siparişini almaya geldim.'; c.st = 'cal'; c.pf = 8; c.kt = 60; r.tel = { c, t: 55 }; g.kart('tel', `Telefonla toplu sipariş: ${L.length} ürün, ${g.tr(L.reduce((a, l) => a + l.price, 0))}. Kurye alacak.`, 'Kabul et', telAl); g.ses('notify'); return true; }
  function telAl() { const r = R(), t = r && r.tel; if (!t) return 'Bu sipariş artık beklemiyor.'; r.tel = null; g.kartKapa('tel'); t.c.st = 'tel'; r.dis.push(t.c); g.masaTicket(t.c); g.sfx('part'); g.msg('Telefon siparişi hazırlıkta. Hepsini paketle, kurye bir dakikaya gelir.'); return 'Telefon siparişi hazırlığa alındı.'; }
  function telRed() { const r = R(); if (r && r.tel) { r.tel = null; g.kartKapa('tel'); } return 'Sipariş geri çevrildi.'; }
  function telUp(dt) { const r = R(); if (r.tel && (r.tel.t -= dt) <= 0) { r.tel = null; g.kartKapa('tel'); g.msg('Telefon siparişi cevapsız kaldı.'); } const c = r.dis.find((q) => q.dis === 'tel'); if (!c || (c.kt -= dt) > 0) return; const s = [1, 0, 2].find((i) => !r.cust[i]); if (s === undefined) return; biter(c); c.dis = null; c.pat = c.max = 110; c.tel = 1; g.gelsin(s, c, 'kurye'); g.msg('Kurye telefon siparişini almaya geliyor.'); }

  /* ---------- yoğun saat ve sürprizler ---------- */
  const SUR = { tel: () => telGel(), araba: () => arabaGel(), unlu: () => { const r = R(); r.unlu = 1; g.kart('unlu', 'Mahallede ünlü bir oyuncu varmış, birazdan sana uğrayacak!'); g.ses('notify'); return true; }, kafile: () => { const r = R(); r.kaf = 3; r.cd = 2; g.kart('kaf', 'Gezi otobüsü durdu, acıkan yolcular geliyor!'); g.ses('horn'); return true; } };
  function basla() { const r = R(), d = S().day, h = S().h; uy = d > 3 ? { al: 1, pk: 1, tp: 1, dog: 1 } : {}; r.sur = []; if (d < 2) return; const ekle = (k, a, b) => { const t = rand(a, b); if (t > h + .1) r.sur.push({ k, h: t }); }; /* gün kısa: en çok bir araba ve bir sürpriz */ if (d % 3 !== 1) ekle('araba', 8.4, 11); if (d % 3 !== 2) ekle(d % 2 ? 'tel' : pick(['unlu', 'kafile']), 13.5, 16.5); }
  function rushUp() { const r = R(), y = r.open && BZ.yogun(S().h); if (y && !r.yg) { r.yg = 1; r.ygN = r.happy; g.kart('yog', 'Yoğun saat! Müşteri biraz artar, her mutlu müşteri +₺4 prim.'); g.ses('horn'); } else if (!y && r.yg) { r.yg = 0; const n = r.happy - r.ygN, p = n * 4; if (p) { S().money += p; S().fin.ciro += p; S().fin.bahsis += p; r.earned += p; g.hud(); } g.msg(n ? `Yoğun saat bitti: ${n} mutlu müşteri, +${g.tr(p)} prim.` : 'Yoğun saat bitti.'); } }
  /* müşteri gelme aralığı çarpanı */
  const hiz = () => { const r = R(); return r.kaf > 0 ? .6 : (r.yg ? .85 : 1) * (r.unluT > 0 ? .8 : 1); };
  /* tezgâha gelen yeni müşteriye 3.0 istekleri eklenir */
  function donat(c) { const r = R(), d = S().day; if (r.kaf > 0) r.kaf--; if (c.tel) return; if (r.unlu && !c.yan) { r.unlu = 0; c.unlu = 1; c.say = 'Methini duydum usta, göster hünerini.'; c.pat = c.max *= 1.25; } if (d > 1 && !c.unlu && Math.random() < (c.tip === 'memur' || c.tip === 'ogrenci' ? .5 : .25)) c.paket = 1; istekEk(c.lines); }
  /* baharat ve kızarma isteği */
  function istekEk(L) { if (S().day < 2) return L; for (const l of L) if (l.kind === 'dish' && l.bread) { if (Math.random() < .2) l.bah = l.ings.some((k) => ['doner', 'kofte', 'sucuk'].includes(k)) && Math.random() < .6 ? 'pul' : pick(['pul', 'kekik']); else if (BZ.PRESS[l.bread] && Math.random() < .25) l.cit = 1; } return L; }
  function odendi(c) { if (!c.unlu) return; c.unlu = 0; const r = R(); r.unluT = 70; BZ.addReview(S(), 5, 'Ünlü oyuncu paylaştı: “Şehrin en iyi büfesi burası!”'); g.msg('Ünlü misafir seni paylaştı! Bir süre daha çok müşteri gelecek.'); g.xp(15); }

  /* ---------- köhne dükkân ---------- */
  let kis = {}; function koh() { const s = S(), q = s.shop && s.koh[s.shop]; K().setKoh(q || null); posetCiz(); }
  function kohneIs(k) { const s = S(), q = s.koh[s.shop], D = BZ.KOHNE[k]; if (!q || !q[k]) return; if (!kis[k] && D.c) { if (s.money < D.c) return g.warn('Paran yetmiyor.'); s.money -= D.c; s.fin.yatirim += D.c; g.hud(); } kis[k] = (kis[k] || 0) + 1; const w = K().koh[k].wp, z = k === 'duvar' ? g.pw() : w; g.ses(k === 'duvar' || k === 'orumcek' ? 'wet' : 'box'); for (let i = 0; i < 9; i++) g.puff(z.x + rand(-.4, .4), (k === 'moloz' ? .3 : 1.7) + rand(-.2, .3), z.z + rand(-.4, .4), k === 'duvar' ? 0xf2ede0 : 0x9a9184, rand(.14, .3), .9, .3, 0, 0, 0, .55); if (kis[k] < D.x) return; delete q[k]; kis[k] = 0; koh(); g.xp(12); g.sfx('done'); const n = BZ.kohneN(s); if (n) g.msg(`${D.n} tamam. Kalan iş: ${n}.`); else { s.money += 120; g.hud(); g.msg('Dükkân yenilendi! Mahalle esnafından +₺120 hayırlı olsun hediyesi.'); g.ses('perfect'); } g.saved(); }
  /* dükkân kapalıyken: tadilat ve raf */
  function acts(o) {
    const s = S(), r = R(); if (r && r.el) { const e = r.el; if (e.k === 'tepsi') { const c = e.c, m = c.masa.d, w = g.kp(m.x, 0, m.z); if (Math.hypot(w.x - g.pw().x, w.z - g.pw().z) < 2.5 && g.ust() === !!m.u) o.push(['Önlerine koy', () => masa(c)]); } else if (arabaYakin() && A.c.lines.some((l) => !l.done && (e.k === 'urun' ? esles(e.it, l) : e.L.some((t) => esles(t, l))))) o.push(['Arabaya ver', araba]); return; }
    if (g.ust()) return; if (!r && s.shop) for (const k in s.koh[s.shop] || {}) { if (!s.koh[s.shop][k]) continue; const w = K().koh[k].wp, D = BZ.KOHNE[k], p = g.pw(), [x, z] = g.kl(p); if (Math.abs(x) > 2.6 || z < .3 || z > 5.5) continue; const y = k === 'moloz' ? .35 : w.y; if (k === 'duvar' ? g.facing(w.x, 1.6, w.z, 3.3, .82) : g.facing(w.x, y, w.z, 2.7, k === 'orumcek' ? .9 : .75)) { o.push([`${D.a}${D.c && !kis[k] ? ': ' + g.tr(D.c) : kis[k] ? ` ${kis[k]}/${D.x}` : ''}`, () => kohneIs(k)]); break; } }
    if (s.shop && s.raf < 70 && !g.hand()) { const w = K().rack.getWorldPosition(new THREE.Vector3()), [x, z] = g.kl(g.pw()); if (Math.abs(x) < 2.6 && z > 2.6 && z < 5.4 && g.facing(w.x, 1.1, w.z, 2.2, .75)) o.push(['Rafı düzenle', raf]); }
  }
  function raf() { S().raf = 100; K().setRaf(100); g.ses('box'); g.xp(3); g.msg('Raf düzenli: kasalar hizalandı, etiketler önde.'); g.saved(); }

  /* ---------- her adım ---------- */
  function update(dt) {
    const r = R(), s = S(); for (const q of r.sur) if (!q.ok && s.h >= q.h) { q.ok = 1; if (r.open && s.h < q.h + 1 && !SUR[q.k]()) { if ((q.d = (q.d || 0) + 1) < 4) { q.ok = 0; q.h += .25; } } } if (r.unluT > 0) r.unluT -= dt; rushUp(); arabaUp(dt); telUp(dt);
    if (g.has('donerlik')) { if (s.stock.doner > 0) r.don = Math.min(1.8, r.don + dt / 6.5); if (r.don > .9 && Math.random() < dt * 3) { const p = K().don.getWorldPosition(new THREE.Vector3()); g.puff(p.x + rand(-.06, .06), p.y + .4, p.z + rand(-.06, .06), 0xffffff, .12, 1.1, .3, 0, 0, 0, .3); } } hazT -= dt; if (hazT <= 0) { hazT = 9; const h = hazirT(); if (h && h.t > 9 && !r.el && g.EK().mod() !== 1) g.msg(`Masa ${h.masa.n} tepsisi hazır bekliyor, götür.`); }
  }
  const col = new THREE.Color(), ham = new THREE.Color(0xe0a98c), kiz = new THREE.Color(0xb06a34), kuru = new THREE.Color(0x5a2c14);
  /* yalnız görüntü: vardiya olsun olmasın her adım */
  function gor(dt) {
    const s = S(), r = R(), k = K(); if (!s.shop) return; { const q = r && r.cay, v = q && q.s !== 'dem' ? q.n : 0; k.cayB.forEach((b, i) => { b.visible = i < v; }); k.cayAlev.visible = !!q && (q.s === 'dem' || q.s === 'hazir'); } if (bicT > 0) { bicT -= dt; const v = Math.max(0, bicT / .3); k.bicak.position.set(.02, .035 + Math.abs(Math.sin(v * Math.PI)) * .09, .02); k.bicak.rotation.set(0, Math.PI / 2, 0); } else if (!r || !r.dog) { k.bicak.position.set(.12, .03, .09); k.bicak.rotation.set(Math.PI / 2, 0, .2); }
    if (g.has('donerlik')) { const n = s.stock.doner || 0, d = r ? r.don : 0; k.don.visible = n > 0; k.don.scale.set(.55 + .45 * Math.min(1, n / 14), 1, .55 + .45 * Math.min(1, n / 14)); if (r) k.don.rotation.y += dt * .8; k.donR.emissiveIntensity = r ? 1.6 : 0; k.donM.color.copy(d < 1 ? col.copy(ham).lerp(kiz, d) : col.copy(kiz).lerp(kuru, Math.min(1, (d - 1) / .8))); }
    kdT -= dt; if (kdT > 0) return; kdT = .45; k.setRaf(s.raf); k.serF.visible = k.serG[1].children.length + k.serG[2].children.length > 0 || k.serG[0].children.length > 1; const el = g.V().elektrik() && (r ? 1 : 2), L = r ? istek().map((c) => ({ ad: c.masa ? 'Masa ' + c.masa.n : c.dis ? c.ad : `Tezgâh ${c.slot + 1}`, tur: c.masa ? 'Tepsi' : c.paket ? 'PAKET' : '', f: c.max ? c.pat / c.max : 1, l: c.lines.map((l) => [ist(l), l.done ? 1 : 0, notu(l)]) })) : []; k.setKds(L, r && r.yg ? 'YOĞUN SAAT' : 'SİPARİŞLER', el);
  }
  function sifirla() { const r = R(); if (r && r.el) { if (r.el.k === 'tepsi') r.el.c.by = null; bos(); } arabaGit(); if (r) { for (const c of (r.dis || []).slice()) biter(c); r.poset = []; r.dog = null; } K().poset.clear(); K().dogY.clear(); K().setKds([], '', 2); g.kartKapa('tel'); }
  return { otoIcecek, poseteKoy, ist, notu, ad, esles, parca, elde, istek, kalan, yeni, cikar, al, tut, bos, ver, uzat, musteri, paket, servis, masa, masaIst, birakti, at, tabak, dogN, dogBasla, dogra, dogla, bah, donerlik, lbl, izin, adim, tepsiCiz, posetCiz, rafta, hazirT, arabaGel, araba, disBitti, disi, biter, telGel, telAl, telRed, hiz, donat, istekEk, odendi, koh, kohneIs, acts, raf, update, gor, basla, sifirla, mesgul: () => !!(R() && R().dis.length), dolu: () => !!A, SUR, get A() { return A; } };
}
