/* Açılış hikâyesi: yeni oyunda oyunun kendi sahnelerinde çekilen kısa film. Dokununca sıradaki sahne, "Geç" ile sabah başlar.
   Film sürerken kayıt yapılmaz; kapanırsa bir sonraki açılışta baştan oynar. */
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s), ez = (k) => k * k * (3 - 2 * k);
export function createHikaye(g) {
  let F = null, saat = null; const el = $('#film'), yz = $('#film-t'), mk = $('#film-m'), kr = $('#film-k'), kisiler = [], esya = [];
  const kisi = (tur, p, bak, o = {}) => { const t = g.kisi(tur, o); if (!t) return null; t.g.position.copy(p); t.ry = Math.atan2(bak.x - p.x, bak.z - p.z); t.g.rotation.y = t.ry; kisiler.push(t); return t; };
  const sil = () => { for (const t of kisiler.splice(0)) g.kisiSil(t); for (const o of esya.splice(0)) { o.removeFromParent(); o.traverse((m) => m.isMesh && m.geometry.dispose()); } };
  const dede = () => { const d = kisi('dede', g.kp(.15, .17, 1.15), g.kp(.4, 0, -3), { sapka: 'asci' }); return d; };
  /* a, b: kameranın yolu; c, d: baktığı nokta */
  const S = [
    { s: 6.5, h: 7.9, sehir: 1, menu: 1, m: 'Bizim mahalle. Sabahları taze ekmek kokar, herkes birbirini adıyla tanır.', n: [0, 4, 7, 12], yol: () => [V(-34, 8.2, 20.4), V(-21, 5.4, 19.8), V(-4, 2.6, 15), V(2, 2, 13)] },
    { s: 6.5, h: 17.4, sehir: 1, menu: 1, ani: 1, m: 'Dedem bu çarşıda kırk yıl büfe işletti. Tostunun kokusu köşeyi dönmeden gelirdi.', n: [7, 5, 4, 0], kur: dede, yol: () => [g.kp(2.3, 1.9, -4.3), g.kp(1.0, 1.65, -2.5), g.kp(-.4, 1.75, 1), g.kp(-.1, 1.5, 1)] },
    { s: 7.5, h: 17.7, sehir: 1, menu: 1, ani: 1, m: 'Okuldan çıkınca yanına koşardım. “Acele etme” derdi. “İyi tost da iyi esnaf da ağır ağır pişer.”', n: [4, 7, 9, 7], kur: () => { const d = dede(), c = kisi('ogrenci', g.kp(.75, .14, -1.55), g.kp(.2, 0, 1), { boy: .74 }); if (d) { d.talk = 6; if (c) d.look = c.g.position.clone().setY(1.3); } if (c) { c.wave = 1.6; c.look = g.kp(.15, 1.62, 1.15); } }, yol: () => [g.kp(-1.9, 1.5, -2.9), g.kp(-1.3, 1.45, -2.5), g.kp(.45, 1.25, .1), g.kp(.4, 1.28, .2)] },
    { s: 6.5, h: 20.6, sehir: 1, m: 'Sonra bir akşam ışığı söndü, kapısına satılık levhası asıldı. O tezgâh hâlâ boş duruyor.', n: [0, -2, -4, -5], yol: () => [g.kp(-2.3, 1.7, -5.2), g.kp(-3.3, 1.75, -7.2), g.kp(.2, 1.7, 0), g.kp(.2, 1.7, 0)] },
    { s: 14, ev: 1, m: 'Dün kapının altından bir zarf çıktı. Üstünde dedemin el yazısı vardı.', n: [0, 3, 7, 10], mektup: 2.6, kur: () => esya.push(g.zarf()), yol: () => { const t = g.masa(); return [t.clone().add(V(-.95, .85, .75)), t.clone().add(V(-.42, .62, .42)), t.clone().add(V(0, .05, 0)), t.clone()]; } },
    { s: 6.5, h: 8.2, sehir: 1, m: 'Banka evimin karşı kaldırımında. Bu sabah ilk iş oraya gidiyorum.', n: [0, 4, 7, 12], yol: () => { const b = g.banka(); return [V(b.x - 7.5, 2.5, b.z - 6), V(b.x - 5, 1.8, b.z - 2.5), V(b.x + 2, 2.5, b.z - 2.5), V(b.x + 2, 2.1, b.z - .8)]; } },
  ];
  function sahne(i) {
    sil(); const q = S[i]; F.i = i; F.t = 0; F.q = q; F.gec = 0; saat = q.h || null; if (q.ev) g.evde(); else g.sokakta(!!q.menu); if (q.kur) q.kur(); [F.a, F.b, F.c, F.d] = q.yol();
    yz.textContent = q.m; yz.style.animation = 'none'; void yz.offsetWidth; yz.style.animation = ''; el.classList.toggle('ani', !!q.ani); mk.classList.remove('on'); kr.classList.remove('on'); q.n.forEach((n, k) => g.nota(220 * Math.pow(2, n / 12), .3 + k * .62, .055)); cek(0, true);
  }
  function cek(k, kes) { const e = ez(k), p = F.a.clone().lerp(F.b, e), c = F.c.clone().lerp(F.d, e); F.p.copy(p); g.kam(p, Math.atan2(-(c.x - p.x), -(c.z - p.z)), Math.atan2(p.y - c.y, Math.hypot(c.x - p.x, c.z - p.z)), kes); }
  const sonra = () => { if (!F || F.gec) return; F.gec = .001; kr.classList.add('on'); };
  function yuru(dt) {
    if (!F) return true; F.t += dt; const q = F.q; cek(Math.min(1, F.t / q.s)); if (q.mektup && F.t > q.mektup) mk.classList.add('on');
    if (!F.gec && F.t > q.s - .45) sonra(); if (F.gec) { F.gec += dt; if (F.gec > .5) { if (F.i + 1 < S.length) sahne(F.i + 1); else bitir(); } } return !F;
  }
  function basla() { F = { p: V(), i: 0, t: 0 }; document.body.classList.add('film'); el.classList.remove('hidden'); kr.classList.add('on'); g.anim({ k: 'film', t: 0, y: 0, p: F.p, fov: 50, f: yuru }); sahne(0); }
  function bitir() { if (!F) return; F = null; saat = null; sil(); document.body.classList.remove('film'); el.classList.add('hidden'); mk.classList.remove('on'); g.bitti(); }
  el.onclick = (e) => { if (!F) return; g.ses(); if (e.target.closest('button')) return bitir(); if (F.t < .6) return; if (F.q.mektup && !mk.classList.contains('on')) { F.t = F.q.mektup; return; } sonra(); };
  return { basla, bitir, sonra, get on() { return !!F; }, get F() { return F; }, get saat() { return saat; } };
}
