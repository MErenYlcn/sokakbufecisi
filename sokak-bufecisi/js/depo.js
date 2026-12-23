/* Arka depo: bilgisayardan verilen sipariş, geçide giren teslimat aracı, mal kabul paleti ve depo rafı.
   Oyuna `g` ile bağlanır; ölçüler ekler.js'tedir. */
import * as THREE from 'three';
import * as BZ from './biz.js';
import { makeCar } from './vehicles.js';
import { canvasTex } from './build.js';
import { RAF, PALET } from './ekler.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.max(a, Math.min(b, v));
/* yan caddeden girer, geçitten geçer, öbür uçtan çıkar. Yakın uçtan gelir */
export function gecitYol(g) {
    const d = g.site().x < 0 ? -1 : 1, dx = g.kp(-4.6, 0, 0).x, P = [[36.9, -17], [36.9, -10], [35.9, -5.6], [33.2, -3.9], [29.2, -3.05], [25, -3.2]].map(([x, z]) => [x * d, z]), Q = [[25, -3.3], [29.2, -3.05], [33.2, -3.9], [35.9, -5.6], [36.9, -10], [36.9, -17]].map(([x, z]) => [-x * d, z]), or = [];
    if (Math.abs(dx - 25 * d) > 7) or.push([dx + d * 5, -3.2]); or.push([dx, -3.15], [dx - d * 5, -3.3]); for (let x = dx - d * 13; x * d > -20; x -= d * 8) or.push([x, -3.45]);
    const c = new THREE.CatmullRomCurve3([...P, ...or, ...Q].map(([x, z]) => V3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 400; const len = c.getLength(); let b = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const p = c.getPointAt(i / 400), e = Math.hypot(p.x - dx, p.z + 3.15); if (e < bd) { bd = e; b = i / 400 * len; } } return { c, len, dur: b };
}
/* aracın önünde yaya, müşteri ya da oyuncu var mı */
export function gecitEngel(g, van) { const r = van.rotation.y, fx = Math.cos(r), fz = -Math.sin(r), p = van.position, h = van.userData.L / 2; const bak = (q) => { const dx = q.x - p.x, dz = q.z - p.z, a = dx * fx + dz * fz; return a > 0 && a < h + 2.6 && Math.abs(dx * fz - dz * fx) < van.userData.W / 2 + .35; }; if (g.sehirde() && bak(g.pw())) return 1; for (const q of g.people) if (q.g.visible && q.mode !== 'sit' && bak(q.g.position)) return 1; return 0; }
/* yol üstündeki yere oturtur */
export function gecitKoy(C, van, s) { const u = cl(s / C.len, .001, .999), p = C.c.getPointAt(u), t = C.c.getTangentAt(u); van.position.set(p.x, .14 * cl((34.6 - Math.abs(p.x)) / .8, 0, 1), p.z); van.rotation.y = Math.atan2(-t.z, t.x); }
export function createDepo(g) {
  const S = () => g.S(); let van = null, C = null; // C: süren teslimat {yol, len, s, v, dur, st, t}
  function arac() {
    if (van) return van; van = makeCar('minibus', 0xf1efe8); const t = canvasTex(512, 160, (c) => { c.fillStyle = '#1f5d8a'; c.fillRect(0, 0, 512, 160); c.fillStyle = '#ffffff'; c.font = '800 76px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText('ESNAF KARGO', 256, 82, 480); c.font = '800 32px Nunito,sans-serif'; c.fillText('Toptan malzeme, kapına kadar', 256, 130); }), m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 });
    for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .5), m); q.position.set(-1.1, .98, s * (van.userData.W / 2 + .012)); if (s < 0) q.rotation.y = Math.PI; van.add(q); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(van.userData.L * 1.2, van.userData.W * 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(64, 64, (c) => { const k = c.createRadialGradient(32, 32, 4, 32, 32, 32); k.addColorStop(0, 'rgba(0,0,0,.6)'); k.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = k; c.fillRect(0, 0, 64, 64); }) })); sh.position.y = .03; van.add(sh);
    van.visible = false; g.scene().add(van); return van;
  }
  const koy = (s) => gecitKoy(C, van, s);
  function gir() { arac(); C = Object.assign(gecitYol(g), { s: 0, v: 5, st: 'gel', t: 0 }); van.visible = true; koy(0); }
  const engel = () => gecitEngel(g, van);
  function bitti() { van.visible = false; C = null; }
  function update(dt) {
    const s = S(), o = s.sip; if (!s.shop) return; if (!C) { if (!o || (g.gecitDolu && g.gecitDolu())) return; o.t -= dt; if (o.t <= 0) { o.t = 0; gir(); g.msg('Teslimat aracı geçide giriyor.'); } return; }
    if (C.st === 'bos') {
      C.t -= dt; if (C.t > 0) return; const q = o && o.L.shift(); if (!q) { S().sip = null; C.st = 'git'; C.v = 0; g.msg('Koliler arka kapıda, mal kabul paletinde.'); g.bildir(); g.saved(); return; }
      C.t = .55; const b = { id: q.id, n: q.n, t: 0 }; s.boxes.push(b); g.kolile(b, van.position.clone().setY(1.1)); return;
    }
    const son = C.st === 'gel' ? C.dur : C.len, kal = son - C.s, var1 = engel(); C.bek = var1 ? (C.bek || 0) + dt : 0; if (C.bek > 4 && !C.kor) { C.kor = 1; g.korna(van.position); const w = g.pw(); if (g.sehirde() && Math.hypot(w.x - van.position.x, w.z - van.position.z) < van.userData.L / 2 + 3) g.msg('Teslimat aracı yol bekliyor, kenara çekil.'); } if (!var1) C.kor = 0;
    const want = var1 ? 0 : Math.min(Math.abs(van.position.x) > 31 ? 4.6 : 3.4, C.st === 'gel' ? Math.sqrt(Math.max(0, kal) * 2.4) + .15 : 9); C.v += cl(want - C.v, -9 * dt, 2.4 * dt); C.v = Math.max(0, C.v); C.s = Math.min(son, C.s + C.v * dt); koy(C.s); van.userData.don(C.v * dt);
    if (kal < .06 || C.st === 'gel' && kal < 1.6 && C.bek > 1) { if (C.st === 'gel') { C.st = 'bos'; C.t = .8; C.v = 0; g.kapiSes(); } else bitti(); }
  }
  const yolda = () => (S().sip ? S().sip.L.length : 0), dolu = () => BZ.koliler(S()) + S().boxes.length + yolda() + g.elde(), bosYer = () => BZ.AMBAR - dolu();
  /* L: {id: koli sayısı}. Ücret kasadan hemen düşer */
  function siparis(N) {
    const s = S(), L = Object.entries(N).flatMap(([id, n]) => (id in BZ.COST ? Array(Math.max(0, n | 0)).fill(id) : [])); if (!L.length) return 'Önce sepete koli ekle.'; if (C && C.st === 'gel') return 'Araç kapıya geliyor. O gidince yeniden sipariş ver.'; if (L.length > bosYer()) return `Depoda ${Math.max(0, bosYer())} kolilik yer var.`;
    const mal = L.reduce((a, id) => a + g.cost(id), 0), t = mal + BZ.TESLIM; if (s.money < t) return `Paran yetmiyor, ${g.tr(t - s.money)} eksik.`; s.money -= t; s.fin.malzeme += t; const n = {}; for (const id of L) { const c = g.cost(id); s.fin[BZ.GOODS[id].s] += c; const e = (n[id] = n[id] || [g.nm(id), 0, 0]); e[1] += BZ.BOX; e[2] += c; }
    s.fis.unshift({ d: s.day, h: s.h, s: 'store', t, l: [...Object.values(n), ['Teslimat', 1, BZ.TESLIM]] }); s.fis.length = Math.min(20, s.fis.length); if (C && !s.sip) { s.sip = { L: [], t: 0 }; } s.sip = s.sip || { L: [], t: 22 }; if (C) s.sip.t = 14; s.sip.L.push(...L.map((id) => ({ id, n: BZ.BOX }))); g.para(); return `${L.length} koli yola çıktı. Araç arka kapıya bırakacak.`;
  }

  /* ---- raf işlemleri ---- */
  const at = () => g.kp(RAF[2], 0, (RAF[1] + RAF[3]) / 2), yakin = () => { const [x, z] = g.kl(g.pw()); return !g.ust() && x > -4.95 && x < -2.7 && z > RAF[1] - .9 && z < RAF[3] + .9; };
  function diz() { const s = S(), h = g.hand(); if (!h) return; const K = h.L.filter((q) => q.id in BZ.COST), R = h.L.filter((q) => !(q.id in BZ.COST)); if (!K.length) return g.warn('Ekipman ve masa mutfaktaki rafa bırakılır, oradan kurulur.'); for (const q of K) s.ambar[q.id] = (s.ambar[q.id] || 0) + q.n; g.eldeki(R); g.view(); g.kutuSes(); g.msg(`Depoda ${BZ.koliler(s)} / ${BZ.AMBAR} koli var.`); g.saved(); }
  function al(ids) { const s = S(), L = []; for (const id of ids) { const n = Math.min(BZ.BOX, s.ambar[id] || 0); if (!n) continue; s.ambar[id] -= n; if (!s.ambar[id]) delete s.ambar[id]; L.push({ id, n, paid: true }); } if (!L.length) return; const p = g.kp(...K0()); g.eldeki([...(g.hand() ? g.hand().L : []), ...L], p); g.view(); g.kutuSes(); g.saved(); }
  const K0 = () => [RAF[2], 1.2, 7.4];
  /* mutfak rafında yeri olan ürünlerden en azalanlar */
  const eksik = (n) => { const s = S(), c = {}, L = []; for (let i = 0; i < n; i++) { const k = Object.keys(s.ambar).filter((id) => (s.ambar[id] || 0) - (c[id] || 0) > 0 && g.stk(id) + (c[id] || 0) + Math.min(BZ.BOX, s.ambar[id]) <= g.site().cap).sort((a, b) => g.stk(a) + (c[a] || 0) - g.stk(b) - (c[b] || 0))[0]; if (!k) break; c[k] = (c[k] || 0) + BZ.BOX; L.push(k); } return L; };
  function acts(o) {
    if (!yakin()) return; const p = at(), h = g.hand(); if (h && h.L.every((q) => q.paid) && h.L.some((q) => q.id in BZ.COST) && g.facing(p.x, 1.1, g.cz(RAF[1], RAF[3]), 2.4, .1)) return void o.push(['Depo rafına diz', diz]); if (h && h.L.length >= g.HMAX) return;
    const KK = g.K(); let b = -1, bd = 1e9; KK.koliL.forEach((id, i) => { const [x, y, z] = KK.yuva(i), q = g.kp(x + .1, y + .14, z); if (!g.facing(q.x, q.y, q.z, 2.3, .8)) return; const e = g.sapma(q); if (e < bd) { bd = e; b = i; } }); if (b < 0) return; const id = KK.koliL[b]; o.push([`${g.nm(id)} kolisi al`, () => al([id])]); if (!h) { const L = eksik(g.HMAX); if (L.length > 1) o.push([`Azalanları topla: ${L.length} koli`, () => al(L)]); }
  }
  const sifirla = () => { if (C) { if (S().sip) S().sip.t = 6; bitti(); } };
  return { update, siparis, acts, diz, al, eksik, yolda, bosYer, dolu, sifirla, durum: () => (C ? { gel: 'Araç geçitte, kapıya geliyor', bos: 'Araç arka kapıda, koliler iniyor', git: 'Araç ayrılıyor' }[C.st] : S().sip ? `Araç yolda, yaklaşık ${Math.max(1, Math.ceil(S().sip.t))} saniye` : ''), get van() { return C ? van : null; }, get C() { return C; } };
}
export const paletYeri = (i) => [PALET[2] - .26 - (i % 2) * .46, .1 + Math.floor(i / 6) * .285, PALET[1] + .22 + (Math.floor(i / 2) % 3) * .33];
