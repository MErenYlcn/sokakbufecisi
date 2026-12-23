/* Haşere: çöp ve kir birikince mutfağa fare ve hamamböceği gelir. Yakalarsın, kapan kurarsın ya da ilaçlatırsın.
   S.hsr = { f: fare, b: böcek, kap: kapanın kalan avı, ilac: ilacın kalan gecesi } */
import * as THREE from 'three';
import { fuse } from './kiosk.js';
const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
export const KAPAN = 60, ILAC = 180, ENF = 4, ENB = 10;
/* kirin getirdiği risk: temiz mutfağa hiç gelmez */
export const risk = (S) => { const k = S.kir, h = S.hsr; return h.ilac ? 0 : Math.max(0, k.cop - 7) * .018 + Math.max(0, k.tez - 8) * .012 + Math.max(0, k.bul - 8) * .01; };
/* mutfak zemininde duvar dibi turu ve saklanma yerleri (büfenin yerel ölçüsü) */
const TUR = [[-1.66, .5], [-1.7, 1.5], [-1.68, 2.8], [-1.7, 4.0], [-1.45, 4.8], [-.4, 4.82], [.8, 4.8], [1.62, 4.2], [1.68, 3.3], [1.4, 2.5], [1.38, 1.5], [1.6, .6], [.7, .5], [-.5, .5]], YUVA = { 1: [-2.15, 1.5], 5: [-.4, 5.25], 8: [2.2, 3.3], 12: [.7, .1] };
let M = null; const mat = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function mats() { return M || (M = { kurk: mat(0x6f645a, .95), pembe: mat(0xc9938a, .7), goz: mat(0x0c0a09, .15), kabuk: mat(0x4a2411, .28), bacak: mat(0x2c150a, .6), tahta: mat(0xb98a55, .85), tel: new THREE.MeshStandardMaterial({ color: 0xc3c7c9, roughness: .3, metalness: .8 }), peynir: mat(0xf0bd3c, .6) }); }
const kure = (r, sx, sy, sz, m, x, y, z, n = 14) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.max(6, n - 4)).scale(sx, sy, sz), m); q.position.set(x, y, z); return q; };
const boru = (P, r, m, n = 14) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), n, r, 5), m);
/* burun +z yönünde, boy yaklaşık 13 cm ve kuyruk */
function fareYap() { const m = mats(), g = new THREE.Group(); g.add(kure(.036, 1, .92, 1.45, m.kurk, 0, .036, -.012), kure(.026, .92, .9, 1.35, m.kurk, 0, .04, .05), kure(.006, 1, 1, 1, m.pembe, 0, .038, .086, 8)); for (const s of [1, -1]) { g.add(kure(.014, 1, 1, .3, m.pembe, s * .017, .064, .038, 10), kure(.004, 1, 1, 1, m.goz, s * .015, .049, .069, 8)); for (const z of [.03, -.035]) g.add(kure(.008, 1, .6, 1.6, m.pembe, s * .022, .006, z, 8)); } g.add(boru([[0, .03, -.06], [.012, .014, -.1], [-.012, .008, -.14], [.006, .008, -.18]], .003, m.pembe)); return g; }
function bocekYap() { const m = mats(), g = new THREE.Group(); g.add(kure(.013, 1, .5, 1.75, m.kabuk, 0, .009, -.003), kure(.009, 1.1, .55, .8, m.kabuk, 0, .009, .021, 10)); for (const s of [1, -1]) { for (const [z, u] of [[.014, .5], [0, 0], [-.012, -.7]]) g.add(boru([[s * .008, .007, z], [s * .02, .012, z + u * .006], [s * .028, .001, z + u * .016]], .0012, m.bacak, 5)); g.add(boru([[s * .004, .01, .027], [s * .011, .016, .042], [s * .02, .011, .056]], .0007, m.bacak, 6)); } return g; }
function kapanYap() { const m = mats(), g = new THREE.Group(), q = (a, b, c, k, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), k); o.position.set(x, y, z); return o; }; g.add(q(.08, .01, .15, m.tahta, 0, .005, 0), q(.02, .014, .022, m.peynir, 0, .02, .035), q(.028, .003, .04, m.tel, 0, .012, .035), q(.004, .003, .1, m.tel, 0, .014, -.015), boru([[-.034, .014, 0], [-.034, .016, -.055], [0, .017, -.066], [.034, .016, -.055], [.034, .014, 0]], .0022, m.tel, 24), new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .06, 10).rotateZ(Math.PI / 2).translate(0, .014, 0), m.tel)); fuse(g); return g; }

/* modeller bir kez üretilir, sonra kopyalanır; geometri ortaktır */
const KL = {}, kalip = (k) => { if (!KL[k]) { KL[k] = k === 'f' ? fareYap() : bocekYap(); fuse(KL[k]); if (k === 'b') KL[k].children.forEach((m) => m.scale.setScalar(1.5)); KL[k].traverse((m) => { m.castShadow = false; m.receiveShadow = true; }); } return KL[k].clone(); };

export function createHasere(g) {
  const S = () => g.S(), ev = new THREE.Group(), L = []; let kap = null, saat = -1, son = 0; const Y = .036;
  const kac = (k) => L.filter((q) => q.k === k).length;
  function ekle(k) {
    const o = kalip(k), i = +pick(Object.keys(YUVA)), q = { k, o, t: rand(.2, 5), v: 0, hiz: 1, faz: Math.random() * 9 }; ev.add(o); L.push(q);
    if (k === 'f') { q.i = i; q.st = 'yuva'; o.position.set(YUVA[i][0], Y, YUVA[i][1]); o.visible = false; } else { const p = TUR[Math.floor(Math.random() * TUR.length)]; o.position.set(p[0] + rand(-.1, .1), Y, p[1] + rand(-.05, .1)); o.rotation.y = rand(0, 6.3); q.h = null; }
  }
  const sil = (q) => { q.o.removeFromParent(); L.splice(L.indexOf(q), 1); };
  /* 3B sayıyı kayıttaki sayıya eşitler */
  function kur() { const h = S().hsr, a = S().shop ? h : { f: 0, b: 0, kap: 0 }; if (!ev.parent) g.K().group.add(ev); for (const k of ['f', 'b']) { while (kac(k) < a[k]) ekle(k); while (kac(k) > a[k]) sil(L.find((q) => q.k === k)); } if (!kap) { kap = kapanYap(); kap.position.set(1.5, Y, 1.28); kap.rotation.y = .5; ev.add(kap); } kap.visible = a.kap > 0; }
  const yuru = (q, x, z, v, dt) => { const p = q.o.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz); let f = (a - q.o.rotation.y) % (Math.PI * 2); if (f > Math.PI) f -= Math.PI * 2; if (f < -Math.PI) f += Math.PI * 2; q.o.rotation.y += f * Math.min(1, dt * 12); const s = Math.min(d, v * dt); if (d > 1e-4) { p.x += dx / d * s; p.z += dz / d * s; } return d <= s + .01; };
  function update(dt, yakin) {
    ev.visible = yakin; if (!yakin || !L.length || !dt) return; const pw = g.pw(), [px, pz] = g.kl(pw);
    for (const q of L.slice()) {
      const p = q.o.position, d = Math.hypot(p.x - px, p.z - pz);
      if (q.k === 'b') { q.t -= dt; if (q.t <= 0) { q.h = q.h && Math.random() < .5 ? null : (() => { const r = TUR[Math.floor(Math.random() * TUR.length)], n = Math.hypot(r[0] - p.x, r[1] - p.z) || 1, u = Math.min(1, rand(.3, .9) / n); return [p.x + (r[0] - p.x) * u, p.z + (r[1] - p.z) * u]; })(); q.t = rand(.6, 2.6); } if (q.h && yuru(q, q.h[0], q.h[1], d < .8 ? .55 : .22, dt)) q.h = null; continue; }
      if (q.st === 'yuva') { q.t -= dt; if (q.t <= 0 && (d > 1.1 || q.t < -6)) { q.st = 'kos'; q.o.visible = true; q.yon = Math.random() < .5 ? 1 : -1; q.n = 2 + Math.floor(rand(0, 5)); q.hiz = 1; if (Math.random() < .35 && d < 4) g.ses(); } continue; }
      if (q.st === 'dur') { q.t -= dt; q.o.rotation.x = -.12 + Math.sin((q.faz += dt * 14)) * .03; if (q.t <= 0 || d < .75) { q.st = 'kos'; q.o.rotation.x = 0; if (d < .75) q.hiz = 1.7; } continue; }
      if (q.st === 'kac') { if (yuru(q, YUVA[q.i][0], YUVA[q.i][1], 3, dt)) { q.st = 'yuva'; q.o.visible = false; q.t = rand(3, 8); } continue; }
      p.y = Y + Math.abs(Math.sin((q.faz += dt * 26))) * .006; const n = (q.i + q.yon + TUR.length) % TUR.length; if (!yuru(q, TUR[n][0], TUR[n][1], 1.05 * q.hiz, dt)) continue; q.i = n; q.hiz = 1; if (--q.n <= 0 && YUVA[n]) q.st = 'kac'; else if (Math.random() < .35) { q.st = 'dur'; q.t = rand(.5, 2); }
    }
  }
  function acts(o) {
    const s = S(); if (!s.shop || !L.length || g.ust() || g.hand()) return; let b = null, bd = 1e9; const v = new THREE.Vector3(); for (const q of L) { if (!q.o.visible) continue; q.o.getWorldPosition(v); if (!g.facing(v.x, v.y, v.z, q.k === 'f' ? 1.9 : 1.6, .9)) continue; const d = g.sapma(v); if (d < bd) { bd = d; b = q; } } if (b) o.push(b.k === 'f' ? ['Fareyi yakala', () => yakala(b)] : ['Böceği ez', () => yakala(b)]);
  }
  function yakala(q) {
    if (!L.includes(q)) return; const s = S(), v = q.o.getWorldPosition(new THREE.Vector3());
    if (q.k === 'f' && Math.random() < .4) { const L2 = Object.keys(YUVA).map(Number); q.i = L2.sort((a, b) => Math.hypot(TUR[a][0] - q.o.position.x, TUR[a][1] - q.o.position.z) - Math.hypot(TUR[b][0] - q.o.position.x, TUR[b][1] - q.o.position.z))[1]; q.st = 'kac'; q.o.rotation.x = 0; g.ses(); return g.msg('Fare elinden kaçtı, yuvasından çıkınca yeniden dene.'); }
    s.hsr[q.k]--; for (let i = 0; i < 5; i++) g.puff(v.x + rand(-.05, .05), v.y + .04, v.z + rand(-.05, .05), q.k === 'f' ? 0xcfc6ba : 0x5a3218, .05, .5, .35, 0, rand(-.2, .2), rand(-.2, .2), .7); sil(q); g.xp(q.k === 'f' ? 6 : 2); if (q.k === 'f') { g.ses(); g.sfx('done'); } else { g.V().kirlet('tez', .3); g.sfx('place'); }
    g.msg(q.k === 'f' ? (s.hsr.f ? `Fareyi yakaladın, ${s.hsr.f} fare kaldı.` : 'Fareyi yakalayıp dışarı attın.') : s.hsr.b ? `${s.hsr.b} böcek kaldı.` : 'Mutfakta böcek kalmadı.'); g.saved();
  }
  function gelsin(k, n) { const h = S().hsr, a = h[k]; h[k] = Math.min(k === 'f' ? ENF : ENB, a + n); kur(); if (a || son && k === 'b') return; son = 1; g.warn(k === 'f' ? 'Mutfakta fare var! Yakala ya da kapan kur: Dükkân Kontrol, Hijyen.' : 'Mutfakta böcek var! Çöpü boşalt, tezgâhı sil.'); g.bildir(); }
  const tur = (S1) => (S1.kir.cop > 11 && Math.random() < .45 ? ['f', 1] : ['b', 2 + Math.floor(Math.random() * 2)]);
  /* dükkân açıkken her oyun saatinde bir yoklanır */
  function saatlik() {
    const s = S(), r = g.run(), h = Math.floor(s.h); if (!r) { saat = -1; return; } if (saat < 0) { saat = h; son = 0; } if (h === saat) return; saat = h; const q = s.hsr;
    if (q.kap && q.f && Math.random() < .5) { q.f--; q.kap--; kur(); g.sfx('place'); g.msg(`Kapan bir fare yakaladı.${q.kap ? '' : ' Kapan doldu, yenisini al.'}`); g.saved(); }
    if (s.uy > 0 && Math.random() < risk(s)) gelsin(...tur(s));
  }
  /* gece: kirli bırakılan mutfakta çoğalırlar, kapan çalışır */
  function gece() { const s = S(), q = s.hsr, r = Math.min(.8, risk(s) * 3.5); if (q.kap && q.f) { const n = Math.min(q.f, q.kap, 2); q.f -= n; q.kap -= n; } if (s.uy > 1 && Math.random() < r) { const [k, n] = tur(s); q[k] = Math.min(k === 'f' ? ENF : ENB, q[k] + n); } if (!q.ilac) { if (q.f && r > .1) q.f = Math.min(ENF, q.f + 1); if (q.b) q.b = Math.min(ENB, q.b + (r > .1 ? 3 : 1)); } if (q.ilac) q.ilac--; kur(); }
  function kapan() { const s = S(); if (s.hsr.kap) return 'Kapan zaten kurulu.'; if (s.money < KAPAN) return 'Paran yetmiyor.'; s.money -= KAPAN; s.fin.fatura += KAPAN; s.hsr.kap = 3; kur(); return 'Kapan kuruldu, üç fare yakalar.'; }
  function ilac() { const s = S(); if (g.run()) return 'İlaçlama dükkân kapalıyken yapılır.'; if (s.money < ILAC) return 'Paran yetmiyor.'; s.money -= ILAC; s.fin.fatura += ILAC; s.hsr.f = s.hsr.b = 0; s.hsr.ilac = 4; kur(); return 'Mutfak ilaçlandı. Dört gece haşere gelmez.'; }
  return { kur, update, acts, saatlik, gece, kapan, ilac, gelsin, yakala, get L() { return L; }, ev };
}
