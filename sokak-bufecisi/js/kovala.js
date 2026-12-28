/* Kovalama: süpürge, terlik, su tabancası ve düdükle insanları kaçırma ve bunun sonuçları.
   Haklı kovalama (hırsız, sorun çıkaran, yemeğini bitirip masayı boşaltmayan) puan getirir; bekleyen müşteriyi kovalamak itibar kaybettirir. */
import * as THREE from 'three';
import * as BZ from './biz.js';
const pick = (a) => a[Math.floor(Math.random() * a.length)], HIZ = 4.3;
const BAG = { supurge: ['Vurma usta, gidiyorum!', 'Süpürgeyle mi kovalıyorsun!', 'Tamam tamam, kaçtım!'], terlik: ['Annem gibi terlik attı!', 'Ah! Terlik geldi!', 'Kafama geldi usta!'], tabanca: ['Sırılsıklam oldum!', 'Dur usta, ıslandım!', 'Yazın iyi gelirdi bu!'], duduk: ['Kulağım gitti!', 'Ne oluyor, kaçın!', 'Hakem mi bu ya?'] };
const YORUM = { supurge: 'Usta beni süpürgeyle kovaladı, şaka gibi!', terlik: 'Sipariş beklerken terlik yedim. Bir daha gelmem.', tabanca: 'Üstüme su sıktılar, rezalet!', duduk: 'Kulağımın dibinde düdük çaldı, kaçtım.' };
export function createKovala(g) {
  const S = () => g.S(); let seri = 0, son = -9, cez = 0;
  /* vurulan kişinin üstünde küçük toz ve yıldızlar */
  const iz = (p, k) => { const q = p.g.position, su = k === 'tabanca'; for (let i = 0; i < 9; i++) g.puff(q.x + (Math.random() - .5) * .5, q.y + .9 + Math.random() * .7, q.z + (Math.random() - .5) * .5, su ? 0xbfe4f4 : 0xffe08a, su ? .07 : .05, .7, .8, 3, (Math.random() - .5) * 1.6, (Math.random() - .5) * 1.6, .95); };
  const gulen = (p) => { const L = g.waits().filter((c) => c.p !== p && Math.hypot(c.p.g.position.x - p.g.position.x, c.p.g.position.z - p.g.position.z) < 6); if (L.length && Math.random() < .5) g.soyle(pick(L).p, pick(['Hahaha, kaç kaç!', 'Bu dükkân sinemadan güzel!', 'Aman ben uslu duruyorum usta.'])); };
  const puan = (p, n, t) => { seri = g.time() - son < 9 ? seri + 1 : 1; son = g.time(); g.xp(n); g.float(seri > 1 ? `Kovalama ×${seri}` : t, p.g.position.clone().setY(p.g.position.y + 2.1), 'sm'); };
  const kotu = (c, k, t) => { g.kayip(); if (Math.random() < .5) { BZ.addReview(S(), 1, YORUM[k]); g.bildir(); } g.sad(c, -.06); g.msg(t + ' İtibarın düştü.'); };
  /* p'yi k aletiyle kovala. Dönüş: tepki verdi mi */
  function vur(p, k) {
    const E = g.EK(), A = g.SU().A, bag = () => g.soyle(p, pick(BAG[k]), 1); iz(p, k);
    if (A && A.p === p) { bag(); if (A.k === 'hirsiz') { g.SU().yakala(); E.kacir(p, HIZ); } else g.SU().kov(); puan(p, 0, 'Güle güle!'); return true; }
    if (g.denetci(p)) { if (cez < g.time()) { cez = g.time() + 20; S().money -= 40; S().fin.fatura += 40; g.hud(); g.soyle(p, 'Görevli memura bu yapılır mı? Ceza yazıyorum!', 1); g.warn('Denetçi kovalanmaz: −₺40.'); } return true; }
    if (E.W.some((q) => q.p === p)) { const q = E.W.find((x) => x.p === p); q.s.mo = Math.max(0, q.s.mo - 3); g.soyle(p, pick(['Usta ben çalışıyorum, bana niye?', 'Ayıp oluyor usta!']), 1); return true; }
    if (p.kac) { puan(p, 1, 'Koş koş!'); if (Math.random() < .5) bag(); E.kacir(p, 5); return true; }
    const c = g.tezgah(p); if (c) { bag(); g.kovTezgah(c, HIZ); gulen(p); kotu(c, k, 'Bekleyen müşteriyi kovaladın.'); return true; }
    const m = E.C.find((q) => q.ps.includes(p)); if (m) { const n = m.masa.n; bag(); gulen(p); const r = E.kovMasa(m, HIZ); if (r === 'otur') { puan(p, 6, 'Masa boşaldı!'); g.msg(`Masa ${n} kalktı, hesabını da ödedi.`); g.sfx('done'); } else kotu(m, k, r === 'yer' ? `Masa ${n} yemeğini bırakıp hesap ödemeden kaçtı.` : `Masa ${n} siparişini beklemeden kaçtı.`); return true; }
    const h = E.Q.find((q) => q.p === p); if (h) { bag(); E.settle(h, .2); E.kacir(p, HIZ); g.msg('Parayı tezgâha atıp kaçtı, bahşiş vermedi.'); return true; }
    if (E.kacir(p, HIZ)) { bag(); puan(p, 1, 'Yallah!'); return true; }
    if (g.yaya(p, HIZ)) { bag(); puan(p, 1, 'Yallah!'); return true; }
    g.soyle(p, pick(['Usta ayıp oluyor!', 'Hop, komşu komşuya bunu yapar mı?', 'İndir şunu elinden!']), 1); return true;
  }
  /* düdük: yakındaki herkes. Dönüş: kaç kişi kaçtı */
  function herkes(k, m) { const w = g.pw(), L = g.people.filter((p) => p.g.visible && !g.EK().W.some((q) => q.p === p) && !g.denetci(p) && g.kacar(p) && Math.abs(p.g.position.y - w.y) < 1.2 && Math.hypot(p.g.position.x - w.x, p.g.position.z - w.z) < m); for (const p of L) vur(p, k); return L.length; }
  /* fırlayan terlik: hedefe döne döne gider, yere düşer, sahibine geri gelir */
  let T = null; function firlat(o, p, yon, son2) { const a = o.getWorldPosition(new THREE.Vector3()), m = o.clone(); m.traverse((q) => { q.castShadow = false; }); g.scene().add(m); m.position.copy(a); o.visible = false; const w = p ? p.g.position.clone().setY(p.g.position.y + 1.35) : a.clone().addScaledVector(yon, 6).setY(g.pw().y + .1); T = { o, m, a, b: w, p, t: 0, d: Math.max(.22, a.distanceTo(w) / 13), son: son2 }; }
  function update(dt) { if (!T) return; T.t += dt; const k = Math.min(1, T.t / T.d); if (T.p) T.b.copy(T.p.g.position).setY(T.p.g.position.y + 1.35); T.m.position.lerpVectors(T.a, T.b, k); T.m.position.y += Math.sin(k * Math.PI) * .35; T.m.rotation.x += dt * 19; T.m.rotation.y += dt * 7; if (k < 1) return; const q = T; T = null; q.m.removeFromParent(); q.o.visible = true; if (q.p) { g.sfx('clack'); vur(q.p, 'terlik'); } else g.sfx('place'); q.son && q.son(); }
  return { vur, herkes, firlat, update, sifirla() { if (T) { T.m.removeFromParent(); T.o.visible = true; T = null; } seri = 0; }, get ucan() { return !!T; } };
}
