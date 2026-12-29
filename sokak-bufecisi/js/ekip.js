/* Masa düzeni, oturan müşteriler ve çalışanlar. Kurallar biz.js'te, modeller masa.js'te; oyunun geri kalanına `g` ile ulaşır.
   Yerel eksen: büfe merkezli (kiosk.js ile aynı). Yürüyüşler sıralı duraklardan geçer, duvarın içinden geçilmez. */
import * as THREE from 'three';
import * as BZ from './biz.js';
import * as MS from './masa.js';
import * as UK from './ust.js';
import { TESLIMK } from './ekler.js';
import { buildTepsi } from './istasyon.js';

const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], TOPREP = 2; // aynı anda tezgâha düşen en çok masa siparişi
const PASS = [.74, -1.35], KUYRUK = [2.42, -1.15], REST = [-4.35, 2.4], KASA = [1.52, .86];
const CLOTH = { garson: { top: '#2e3a4a' }, yardimci: { top: '#ffffff' }, kasiyer: { top: '#b8433c' } };

export function createEkip(g) {
  const T = [], C = [], W = [], Q = [], out = []; let warnT = 0, dues = 0;
  const S = () => g.S(), w = () => g.site().w, lv = () => BZ.up(S(), 'salon'), ZE = () => MS.salonEnd(lv()), kat = () => BZ.up(S(), 'kat'), kor = () => BZ.up(S(), 'kor'), dort = (k) => MS.SEATS[k].length > 2, zon = () => MS.zones(w(), lv(), kat());

  /* ---- masalar ---- */
  function sync() {
    const L = S().tabs, K = g.K(); for (let i = T.length - 1; i >= 0; i--) if (!L.includes(T[i].d)) { T[i].o.removeFromParent(); T[i].o.traverse((m) => m.geometry && m.geometry.type !== 'PlaneGeometry' && m.geometry.dispose()); T.splice(i, 1); }
    L.forEach((d, i) => { let t = T.find((q) => q.d === d); if (!t) { t = { d, o: new THREE.Group(), c: null, by: null }; t.m = MS.buildTable(d.k, d.kd); t.dirt = MS.buildDirt(d.k); t.pl = MS.buildPlaque(d.k); t.pt = new THREE.Group(); t.m.add(t.dirt); t.o.add(t.m, t.pl, t.pt); T.push(t); K.group.add(t.o); } t.n = i + 1; t.o.position.set(d.x, d.u ? UK.UST : d.z > MS.BACK ? .03 : 0, d.z); t.m.rotation.y = d.r * Math.PI / 2; t.o.updateMatrixWorld(true); });
    T.sort((a, b) => a.n - b.n); g.cols().length = 0; for (const t of T) { const { d } = t, box = (x, z, a, b) => { const p = g.kp(d.x + x - a, 0, d.z + z - b), q = g.kp(d.x + x + a, 0, d.z + z + b); g.cols().push({ x0: Math.min(p.x, q.x), z0: Math.min(p.z, q.z), x1: Math.max(p.x, q.x), z1: Math.max(p.z, q.z), u: d.u ? 1 : 0 }); }, [a, b] = MS.TOP[d.k]; d.r % 2 ? box(0, 0, b, a) : box(0, 0, a, b); for (const [x, z] of MS.SEATS[d.k]) box(...MS.spin(x, z, d.r), .15, .15); }
    look();
  }
  const status = (t) => (t.c ? 'dolu' : t.d.d ? 'kirli' : 'bos'), look = () => { for (const t of T) { t.pl.userData.set(t.n, status(t)); t.dirt.visible = !!t.d.d && !t.c; } }, mid = (t) => g.kp(t.d.x, .14 + (t.d.u ? UK.UST - .03 : 0), t.d.z);
  const seat = (t, i) => { if (t.d.k === 'loca') { const [x, z, y] = MS.SEATS.loca[i], [a, b] = MS.spin(x, z, t.d.r), [e, f] = MS.spin(Math.sign(x) * .92, z, t.d.r); return { x: t.d.x + a, z: t.d.z + b, y, ox: t.d.x + e, oz: t.d.z + f }; } const [x, z, y] = MS.SEATS[t.d.k][i], [a, b] = MS.spin(x, z, t.d.r); const c = (v, p, q) => Math.max(p, Math.min(q, v)); if (t.d.u) { const Z = zon().find((q) => q[4] && t.d.x > q[0] && t.d.x < q[2] && t.d.z > q[1] && t.d.z < q[3]) || [-4, -2, 3, 9]; return { x: t.d.x + a, z: t.d.z + b, y, ox: c(t.d.x + a * 1.75, Z[0] + .2, Z[2] - .2), oz: c(t.d.z + b * 1.75, Z[1] + .2, Z[3] - .2) }; } const ic = t.d.z > MS.BACK; return { x: t.d.x + a, z: t.d.z + b, y, ox: ic ? c(t.d.x + a * 1.75, -2.3, 2.3 + w()) : t.d.x + a * 1.75, oz: ic ? c(t.d.z + b * 1.75, MS.BACK + .3, ZE() - .4) : t.d.z + b * 1.75 }; };
  const side = (t) => { const s4 = dort(t.d.k), h = s4 ? .95 : .72, L = [1, -1].map((s) => MS.spin(s4 ? h * s : 0, s4 ? 0 : h * s, t.d.r)).map(([a, b]) => [t.d.x + a, t.d.z + b]), Z = zon().filter((q) => !!q[4] === !!t.d.u); const k = (p) => (Z.some(([a, b, c, d]) => p[0] > a - .3 && p[0] < c + .3 && p[1] > b && p[1] < d + .3) ? 0 : 9) + Math.abs(p[0] - (t.d.u || t.d.z > MS.BACK ? 1.4 : -3)); return [...(k(L[0]) < k(L[1]) ? L[0] : L[1]), t.d.u]; };

  /* ---- yürüyüş ağı: kaldırım, pasaj, geçit, salon, mutfak ---- */
  const place = (x, z) => (z < -.7 ? 0 : z < MS.BACK - .1 && x > -2.72 ? 4 : z >= MS.BACK - .1 && lv() && z < ZE() && x > -2.72 ? 3 : x < -2.72 && z < ZE() + .1 ? 1 : 2);
  /* p dünyadaki yeri, hedef yerel; u 1 ise hedef üst katta. Kat değişince yol merdivenden geçer */
  function route(p, x, z, u = 0) {
    const [ax, az] = g.kl(p), K = kat(), up = K && (p.y > UK.KAT_Y || UK.merdiven(ax, az, p.y)), W3 = (L) => L.map(([X, Z]) => { const q = g.kp(X, 0, Z); return [q.x, q.z]; }), A = [1.25, 6.0];
    if (up && u) return W3(p.y > UK.KAT_Y && !UK.merdiven(ax, az, p.y) ? UK.ustYol(w(), ax, az, x, z) : UK.cikis(w(), ax, az, p.y, x, z));
    if (up) return W3([...UK.inis(w(), ax, az, p.y), ...alt(...A, x, z)]); if (u) return W3([...alt(ax, az, ...A), ...UK.cikis(w(), ...A, 0, x, z).slice(1)]); return W3(alt(ax, az, x, z));
  }
  function alt(ax, az, x, z) {
    const e = (lv() ? ZE() : MS.BACK) + .65, N = [[-3.8, -1.5], [-3.8, e], [1.42, e], [1.42, e - 1.3], [1.42, MS.BACK + .4], [1.42, 4.8]], LO = [-1, 0, 1, 3, 5], HI = [0, 1, 2, 4, 6], a = place(ax, az), b = place(x, z), L = []; if (!lv()) N[3] = N[4];
    if (a < b) for (let i = HI[a]; i <= LO[b]; i++) L.push(N[i]); else if (a > b) for (let i = LO[a]; i >= HI[b]; i--) L.push(N[i]);
    if (!a && b && Math.abs(ax + 3.8) > .8) L.unshift([-4.45, Math.min(az, -2.98)]); if (a && !b && Math.abs(x + 3.8) > .8) L.push([-4.45, Math.min(z, -2.98)]); if (!a && az > -1.9) L.unshift([ax, -2.1]); if (!b && z > -1.9 && !(a === 0 && Math.abs(ax - x) < .5)) L.push([x, -2.1]); if (x > 1.2 && z > 0 && z < 1.5 && L.length) L.push([.95, 3.2], [.95, 1.3]); else if (ax > 1.2 && az > 0 && az < 1.5 && a === 4) L.unshift([.95, 1.3], [.95, 3.2]); /* pasaj (x < −2.72) bölmenin dışındadır */ const ic = (X, Z) => X > -2.72 && UK.bolme(kat() || kor(), X, Z), bA = ic(ax, az), bB = ic(x, z); if (bA && !bB) L.unshift(...UK.ARALIK.slice().reverse()); if (bB && !bA) L.push(...UK.ARALIK); L.push([x, z]); return L;
  }
  function walk(p, way, v, dt) { if (!way.length) { p.speed = Math.max(0, p.speed - dt * 8); return true; } if (p.walkTo(way[0][0], way[0][1], way.length > 1 ? v : v * .9, dt) || (way.length > 1 && Math.hypot(way[0][0] - p.g.position.x, way[0][1] - p.g.position.z) < .25)) way.shift(); const q = p.g.position; q.y += (g.ground(q.x, q.z, q.y) - q.y) * Math.min(1, dt * 10); return !way.length; }
  const face = (p, x, z, dt) => p.turnTo(Math.atan2(x - p.g.position.x, z - p.g.position.z), dt, 6), stand = (p) => { p.mode = 'stand'; p.drink = p.eat = false; p.elde(null); };
  function add(kind, o, x, z, tint) { const p = g.person(kind, tint), q = g.kp(x, .14, z); p.g.position.copy(q); g.scene().add(p.g); g.people.push(p); return p; }
  function drop(p) { const i = g.people.indexOf(p); if (i >= 0) g.people.splice(i, 1); p.dispose(); }
  /* v: kovalanan müşteri bu hızla, kollarını sallayarak kaçar */
  function leave(p, d = Math.random() < .5 ? -1 : 1, v = 0) { stand(p); p.look = null; p.angry = false; p.carry = null; p.kac = v > 0; const far = g.site().far, L = route(p.g.position, d * 6, far - .1), q = g.kp(d * 25, 0, far - .2); L.push([Math.max(-31, Math.min(31, q.x)), q.z]); out.push({ p, way: L, v }); }

  /* ---- oturan müşteriler: gel → sec (sipariş bekler) → wait (tezgâhta) → servis → yer → hesap ---- */
  const waiters = () => W.filter((q) => q.s.r === 'garson' && !q.gone && q.brk <= 0), cashier = () => W.find((q) => q.s.r === 'kasiyer' && q.on && q.brk <= 0), free = () => T.filter((t) => !t.c && !t.d.d && !t.by && BZ.acik(S(), BZ.secOf(t.d)));
  /* self: self-servis açık. Garson servisi seçiliyken vardiyada garson yoksa da müşteri kendi alır */
  /* mod: 0 self-servis, 1 garson alır ve taşır, 2 sipariş bilgisayara düşer, tepsiyi oyuncu götürür. Garson yoksa 1 de 2 gibi işler */
  const mod = () => (S().srv === 0 ? 0 : S().srv === 1 && waiters().length ? 1 : 2), self = () => mod() === 0, sirada = () => C.filter((c) => 'gel sec pc wait hazir servis'.includes(c.st)).length;
  const heads = () => C.reduce((a, c) => a + c.ps.length, 0) + out.length, room = () => heads() < [6, 8, 10][S().g.kal] && dolu() < kap();
  /* dükkân hiç tıklım tıklım olmaz: masaların en az yarısı boş kalır, müşteri dolu masadan uzağa oturur */
  const dolu = () => T.filter((t) => t.c).length, kap = () => { const n = T.filter((t) => BZ.acik(S(), BZ.secOf(t.d))).length; return n < 3 ? Math.min(n, 1) : Math.min([2, 3, 4][S().tempo] + (n > 9 ? 1 : 0), Math.floor(n * .5)); };
  const uzakMasa = (L) => { const D = T.filter((t) => t.c), u = (t) => D.reduce((a, q) => Math.min(a, (!!q.d.u === !!t.d.u ? 0 : 9) + Math.hypot(q.d.x - t.d.x, q.d.z - t.d.z)), 9) + rand(0, 1.2); return L.map((t) => [u(t), t]).sort((a, b) => b[0] - a[0])[0][1]; };
  const canSeat = () => (mod() === 1 ? sirada() < 3 : sirada() < 2) && room() && g.uygun(free()).length > 0;
  function patience(n) { return n * (1 + (g.has('sabir') ? .3 : 0) + (g.has('radyo') ? .1 : 0) + BZ.up(S(), 'hava') * .05); }
  function spawn() {
    const t = uzakMasa(g.uygun(free())), n = dort(t.d.k) ? pick([2, 2, 2, 3]) : pick([1, 1, 2]), tip = n > 2 ? 'grup' : g.tur(), ks = g.kinds(n, tip), d = Math.random() < .5 ? -1 : 1, far = g.site().far; if (!ks.length) return false;
    const c = { ps: [], masa: t, t: 0, st: 'gel', lines: [], pat: 1, max: 1, self: 0, by: null, tip }; c.sab = g.girdi(c, tip); c.max = c.pat = patience(70) * c.sab;
    ks.forEach((k, i) => { const p = add(k, 0, d * (6 + i * .8), far - rand(-.2, .4)), s = seat(t, i); p.way = route(p.g.position, s.ox, s.oz, t.d.u); p.seatI = i; c.ps.push(p); }); c.p = c.ps[0]; t.c = c; C.push(c); look(); return true;
  }
  /* self-serviste: tezgâhtan alan müşteri boş masaya oturup yer */
  function selfSeat(o) { const L = free(); if (!L.length || !self() || !room() || Math.random() > .25) return false; const t = uzakMasa(L), s = seat(t, 0), p = o.p, c = { ps: [p], p, masa: t, t: 0, st: 'gel', lines: o.lines, pat: 1, max: 1, self: 1 }; p.look = null; p.angry = false; p.mode = 'stand'; p.carry = 'tray'; p.way = route(p.g.position, s.ox, s.oz, t.d.u); p.seatI = 0; t.c = c; C.push(c); look(); return true; }
  function sit(t, p) { const s = seat(t, p.seatI), q = g.kp(s.x, 0, s.z), m = mid(t); p.g.position.set(q.x, g.ground(q.x, q.z, t.d.u ? 3.7 : 0), q.z); p.mode = 'sit'; p.seatY = s.y; p.speed = 0; p.carry = null; p.ry = Math.atan2(m.x - q.x, m.z - q.z); }
  function rise(t, p) { const s = seat(t, p.seatI), q = g.kp(s.ox, 0, s.oz); stand(p); p.g.position.x = q.x; p.g.position.z = q.z; }
  function plates(t, on) { t.pt.clear(); if (!on) return; const h = MS.TOP[t.d.k][2] + .01, L = t.c.lines; t.c.ps.forEach((p, i) => { const l = L[i % L.length], s = MS.SEATS[t.d.k][p.seatI], [x, z] = MS.spin(s[0] * .42 + (t.d.k === 'masa4' || t.d.k === 'loca' ? (p.seatI % 2 ? .06 : -.06) : 0), s[1] * .34, t.d.r), ic = l.kind === 'drink', tb = !ic && g.tabak(.095); if (tb) { tb.position.set(x, h - .01, z); t.pt.add(tb); } p.elde(null); if (p.eat && l.kind !== 'drink') { const e = g.food(l); e.scale.multiplyScalar(.8); p.elde(e); } else { const m = g.food(l); m.position.set(x, h - (ic ? .01 : .005), z); t.pt.add(m); } }); }
  function order(c) { const L = g.order(c.ps.length, c.tip); if (!L.length) { g.msg(`${c.masa.n} numaralı masaya satacak ürün kalmadı.`); return angry(c, 0); } c.lines = L; c.st = 'wait'; c.max = c.pat = patience((40 + L.length * 16) * 1.7) * (c.sab || 1); c.p.talk = 1.6; g.ticket(c); g.sfx('part'); return true; }
  /* self-servis: sipariş bilgisayara düşer (pc) → kabul edilince hazırlanır (wait) → teslim kenarında bekler (hazir) → müşteri alıp masasına döner (git, al, don) */
  function yolla(c) { const L = g.order(c.ps.length, c.tip); if (!L.length) { g.msg(`${c.masa.n} numaralı masaya satacak ürün kalmadı.`); return angry(c, 0); } c.lines = L; c.st = 'pc'; c.t = 0; c.max = c.pat = patience(95 + L.length * 14) * (c.sab || 1); c.p.talk = 1.2; g.siparis(c); return true; }
  function kabul(c) { if (!C.includes(c) || c.st !== 'pc') return false; const f = c.pat / c.max; c.st = 'wait'; c.max = patience((40 + c.lines.length * 16) * 1.8) * (c.sab || 1); c.pat = c.max * Math.max(.55, f); g.ticket(c); return true; }
  const rafYer = (c) => ((c.masa.d.u || c.masa.d.z > MS.BACK) && lv() ? 1 : 0);
  function teslimde() { [0, 1].forEach((k) => C.filter((c) => c.tray && c.tray.parent === g.K().tes[k]).forEach((c, i) => { c.sl = i % (k ? 1 : 3); c.tray.position.set(k ? 0 : (c.sl - 1) * .42, .01 + Math.floor(i / (k ? 1 : 3)) * .13, 0); })); }
  function hazir(c) { c.st = 'hazir'; c.t = 0; c.k = ''; c.tray = tray(c); c.rf = rafYer(c); g.K().tes[c.rf].add(c.tray); teslimde(); g.untick(c); g.sfx('ready'); g.duyur(c); }
  function almaya(c, dt) {
    const p = c.p, D = TESLIMK[c.rf]; c.t += dt; if (c.st === 'hazir') { if (c.t < 1.5) return; rise(c.masa, p); p.way = route(p.g.position, D.d[0], D.d[1] + (c.rf ? 0 : ((c.sl || 0) - 1) * -.36)); c.st = 'git'; return; }
    if (c.st === 'git') { if (!walk(p, p.way, 1.7, dt)) { c.t = 0; return; } const q = g.kp((D.b[0] + D.b[2]) / 2, 0, (D.b[1] + D.b[3]) / 2); face(p, q.x, q.z, dt); p.give = Math.max(p.give || 0, .5); if (c.t < .9) return; p.carry = 'tray'; c.tray.position.set(0, 1.02, .4); c.tray.rotation.y = 0; p.g.add(c.tray); teslimde(); const s = seat(c.masa, p.seatI); p.way = route(p.g.position, s.ox, s.oz, c.masa.d.u); c.st = 'don'; return; }
    if (walk(p, p.way, 1.45, dt)) { sit(c.masa, p); p.carry = null; give(c); }
  }
  function ready(c) { if (c.tray) { c.tray.removeFromParent(); c.tray = null; } if (self()) { c.ts = undefined; return hazir(c); } c.st = 'servis'; c.t = 0; c.max = c.pat = Math.max(55, c.pat); if (mod() === 1) { c.ts = undefined; c.tray = tray(c); g.K().pass.add(c.tray); trays(); } else g.SV().tepsiCiz(c); g.untick(c); g.sfx('ready'); if (mod() === 2) g.msg(`Masa ${c.masa.n} siparişi hazır. Tepsiyi al, önlerine götür.`); }
  const tray = (c) => buildTepsi(c.lines.map((l) => g.food(l)));
  const trays = () => C.filter((c) => c.tray && c.tray.parent === g.K().pass).forEach((c, i) => { c.tray.position.set(0, -.015 + i * .12, 0); });
  function give(c) { if (c.tray) { c.tray.removeFromParent(); c.tray = null; trays(); teslimde(); } c.st = 'yer'; c.f = Math.max(.15, c.pat / c.max); c.t = rand(13, 20); c.ps.forEach((p, i) => { const ic = c.lines[i % c.lines.length].kind === 'drink'; p.eat = !ic && i % 2 === 0; p.drink = ic; p.mood = 1; }); plates(c.masa, true); g.emitGive(c); }
  function angry(c, bad = 1) { g.SV().birakti(c); if (c.tray) { c.tray.removeFromParent(); c.tray = null; trays(); } g.untick(c); if (bad) g.lost(c); for (const p of c.ps) { if (p.mode === 'sit') rise(c.masa, p); leave(p); } c.masa.c = null; c.st = 'son'; C.splice(C.indexOf(c), 1); look(); return false; }
  function finish(c) { plates(c.masa, false); c.masa.d.d = 1; c.masa.d.kd = Math.max(8, c.masa.d.kd - rand(.1, .4)); if (Math.random() < .14) { const s = seat(c.masa, 0); g.dok(c.masa.d, s); } g.kirli(c.ps.length); c.masa.c = null; c.ps.forEach((p) => rise(c.masa, p)); C.splice(C.indexOf(c), 1); if (c.self) { g.tip(Math.round(rand(2, 5)), mid(c.masa)); leave(c.p); } else { Q.push(c); c.st = 'hesap'; c.t = 0; c.ps.slice(1).forEach((p) => leave(p)); c.i = -1; } if (!waiters().length && g.time() - warnT > 30) { warnT = g.time(); g.msg(`${c.masa.n} numaralı masa kirli. Yanına gidip temizle, yoksa kimse oturmaz.`); } look(); }
  /* yemeğini bitirip kalkmayan masa: kibarca uyarılır ya da kovalanır, yoksa bir süre sonra kendi kalkar */
  function oturKal(c) { plates(c.masa, false); c.st = 'otur'; c.t = 55; c.sk = 2; for (const p of c.ps) { p.eat = p.drink = false; } g.msg(`Masa ${c.masa.n} yemeğini bitirdi ama kalkmıyor. Yanına git, uyar ya da kovala.`); }
  /* kovalanan masa. Dönüş: 'otur' haklı, 'yer' yemeği yarım kaldı, 'bekler' siparişi vardı */
  function kovMasa(c, v) {
    const st = c.st, L = c.ps.slice(); if (st === 'otur') { finish(c); if (Q.includes(c)) { settle(c, .35); } for (const p of L) kacir(p, v); return 'otur'; }
    if (st === 'yer') { plates(c.masa, false); c.masa.d.d = 1; } g.SV().birakti(c); if (c.tray) { c.tray.removeFromParent(); c.tray = null; trays(); teslimde(); } g.untick(c); for (const p of L) { if (p.mode === 'sit') rise(c.masa, p); leave(p, undefined, v); } c.masa.c = null; c.st = 'son'; C.splice(C.indexOf(c), 1); look(); return st === 'yer' ? 'yer' : 'bekler';
  }
  function kacir(p, v) { const o = out.find((q) => q.p === p); if (!o) return false; o.v = v; p.kac = true; return true; }
  function settle(c, k = 1) { Q.splice(Q.indexOf(c), 1); const at = c.p.g.position.clone(); at.y += 2; g.settle(c, c.f * k, at); c.p.mood = 1; leave(c.p); }
  const due = () => Q.find((c) => c.arr);
  function collect() { const c = due(); if (!c) return false; settle(c); return true; }

  /* ---- çalışanlar ---- */
  const spot = (q) => (q.s.r === 'kasiyer' ? KASA : q.s.r === 'yardimci' ? [-1.25, 2.6] : W.filter((x) => x.s.r === 'garson').indexOf(q) === (kat() > 1 && S().bsec === 'ust' ? 0 : 1) && kat() > 1 ? [2.35, 6.3, 1] : S().bsec === 'arka' && lv() && !q.i2 && W.find((x) => x.s.r === 'garson') === q ? [1.95, 6.9] : [-2.6 - W.filter((x) => x.s.r === 'garson').indexOf(q) * .7, -2.0]);
  function hire(s) { const p = add(s.m, 0, -3.8, -1.5, CLOTH[s.r]); if (s.r === 'yardimci') p.hat('asci'); const q = { s, p, way: [], task: null, brk: 0, on: false, txt: 'İşe geliyor', gone: false, t: 0 }; W.push(q); q.way = route(p.g.position, ...spot(q)); }
  function off(q) { if (q.gone) return; q.gone = true; free1(q); q.p.carry = null; leave(q.p); W.splice(W.indexOf(q), 1); }
  function free1(q) { const k = q.task; if (!k) return; if (k.c && k.c.by === q) k.c.by = null; if (k.k === 'sil' && k.t.by === q) k.t.by = null; if (k.k === 'servis' && k.c.tray && k.ph) { g.K().pass.add(k.c.tray); trays(); } q.p.carry = null; q.task = null; q.p.mode = 'stand'; }
  function staffUp(dt) {
    const L = S().staff, h = S().h, calm = 1 + BZ.up(S(), 'hava') * .35; for (const s of L) if (BZ.SHIFT[s.v].on(h) && !W.some((q) => q.s === s)) hire(s); for (const q of W.slice()) if (!L.includes(q.s) || !BZ.SHIFT[q.s.v].on(h)) off(q);
    for (const q of W) {
      const s = q.s, p = q.p, e = BZ.eff(s), v = 1.35 + .55 * e;
      if (q.brk > 0) { q.txt = 'Mola'; if (walk(p, q.way, v, dt)) { p.mode = 'phone'; q.brk -= dt; s.yo = Math.max(0, s.yo - dt * 2.6); if (q.brk <= 0) { p.mode = 'stand'; s.mo = Math.min(100, s.mo + 4); q.on = false; q.way = route(p.g.position, ...spot(q)); } } continue; }
      const work = !!q.task || (s.r === 'kasiyer' && !!due()); s.yo = Math.min(100, s.yo + dt * (work ? .17 : .06) / calm); if (s.yo > 75) s.mo = Math.max(0, s.mo - dt * .03);
      if (s.yo >= 92 && !q.task) { q.brk = 26; q.on = false; q.way = route(p.g.position, REST[0], REST[1] + W.indexOf(q) * .8); continue; }
      if (s.r === 'garson') garson(q, dt, e, v); else if (s.r === 'yardimci') yardimci(q, dt, e, v); else kasiyer(q, dt, e, v);
    }
  }
  const idle = (q, dt, v, t = 'Boşta') => { q.txt = t; if (walk(q.p, q.way, v, dt)) { q.on = true; q.p.turnTo(g.kr() + (q.s.r === 'garson' ? Math.PI : q.s.r === 'kasiyer' ? Math.PI : -Math.PI / 2), dt, 4); } };
  function garson(q, dt, e, v) {
    const p = q.p; if (q.task && q.task.t.d.u) v *= 1.3; /* üst kata çıkarken adımını hızlandırır */ if (!q.task) {
      const near = (L, f) => L.sort((a, b) => f(a) - f(b))[0]; let c = near(C.filter((x) => x.st === 'servis' && !x.by && (mod() === 1 || x.t > 7)), (x) => x.pat - (BZ.secOf(x.masa.d) === S().bsec ? 20 : 0)), k = 'servis', t = c && c.masa, full = false;
      if (!c) { const tk = C.filter((x) => x.st === 'wait' || (x.st === 'sec' && x.by)).length; c = S().srv === 1 ? near(C.filter((x) => x.st === 'sec' && !x.by), (x) => x.pat - (BZ.secOf(x.masa.d) === S().bsec ? 20 : 0)) : null; if (c && tk >= TOPREP) { full = true; c = null; } if (c) { k = 'al'; t = c.masa; } }
      if (!c) { t = T.find((x) => x.d.d && !x.c && !x.by); k = 'sil'; } if (!t) return idle(q, dt, v, full ? 'Tezgah dolu' : 'Boşta');
      q.task = { k, c, t, ph: 0, w: 0 }; if (c) c.by = q; else t.by = q; p.mode = 'stand'; q.way = k === 'servis' ? route(p.g.position, ...PASS) : route(p.g.position, ...side(t)); q.back = 0;
    }
    const k = q.task, m = mid(k.t); if (k.c && !C.includes(k.c)) { free1(q); q.way = route(p.g.position, ...spot(q)); return; }
    if (k.k === 'servis') {
      if (!k.ph) { q.txt = 'Tepsiyi alıyor'; if (!walk(p, q.way, v, dt)) return; const at = g.kp(PASS[0], 0, 0); face(p, at.x, at.z, dt); k.w += dt * e; if (k.w < .7) return; k.ph = 1; k.w = 0; p.carry = 'tray'; const o = k.c.tray; k.c.ts = undefined; o.position.set(0, 1.02, .4); o.rotation.y = 0; p.g.add(o); trays(); q.way = route(p.g.position, ...side(k.t)); return; }
      q.txt = 'Servis taşıyor'; if (!walk(p, q.way, v * .92, dt)) return; face(p, m.x, m.z, dt); k.w += dt * e; if (k.w < .8) return; p.carry = null; p.give = 1; give(k.c); g.sfx('done'); return done(q);
    }
    if (!walk(p, q.way, v, dt)) { q.txt = 'Masaya gidiyor'; return; } face(p, m.x, m.z, dt); k.w += dt * e;
    if (k.k === 'al') { q.txt = 'Sipariş alıyor'; if (p.talk <= 0) p.talk = .6; if (k.w < 1.9) return; const c = k.c; done(q); order(c); return; }
    q.txt = 'Masa siliyor'; p.mode = 'work'; if (k.w < 2.8) return; p.mode = 'stand'; k.t.d.d = 0; look(); done(q);
  }
  function done(q) { const k = q.task; if (k.c) k.c.by = null; if (k.k === 'sil') k.t.by = null; q.task = null; q.way = route(q.p.g.position, ...spot(q)); }
  const STN = { machine: [-1.45, .85], izgara: [-1.4, 1.35], fritoz: [-1.4, 3.1], drink: [1.45, 3.4], temiz: [1.08, 2.2], dograma: [-.5, .85], tez: [1.42, .85], cay: [1.42, 2.72] };
  function yardimci(q, dt, e, v) {
    const p = q.p; if (!q.task) { if (q.way.length) return idle(q, dt, v); q.t -= dt; if (q.t > 0) return idle(q, dt, v, q.last || 'Boşta'); q.t = .5; const a = g.helper() || (g.enKirli(4) ? ['temiz', '', 'temiz'] : null); if (!a || a === 'dolu') { const o = a ? 'Tezgah dolu' : 'Boşta'; q.last = o; const [x, z] = g.kl(p.g.position), [sx, sz] = spot(q); if (Math.hypot(x - sx, z - sz) > .4 && !q.way.length) q.way = route(p.g.position, sx, sz); return idle(q, dt, v, o); } q.task = { k: 'is', a, w: 0 }; q.way = route(p.g.position, ...STN[a[2]]); }
    const k = q.task; q.txt = { machine: 'Tost makinesinde', izgara: 'Izgarada', fritoz: 'Fritözde', drink: 'İçecek veriyor', temiz: 'Temizlik yapıyor', dograma: 'Sebze doğruyor', tez: 'Tezgâhtan satıyor', cay: 'Çay demliyor' }[k.a[2]]; if (!walk(p, q.way, v, dt)) return; const [x, z] = STN[k.a[2]], on = ['machine', 'dograma', 'tez'].includes(k.a[2]), at = g.kp(on ? x : Math.sign(x) * 2.6, 0, on ? -.4 : z); face(p, at.x, at.z, dt); p.mode = 'work'; k.w += dt * e; if (k.w < 1.3) return; p.mode = 'stand'; q.task = null; if (k.a[0] === 'temiz') { g.temizle(g.enKirli(1)); return; } const n = g.helper(); if (n && n[2] === k.a[2]) g.act(n); q.t = .25;
  }
  function kasiyer(q, dt, e, v) { const c = q.on && due(); if (!c) return idle(q, dt, v); q.txt = 'Hesap alıyor'; q.p.mode = 'work'; q.t += dt * e; if (q.t > 1.6) { q.t = 0; q.p.mode = 'stand'; q.p.give = 1; settle(c); } }

  /* ---- her adım ---- */
  function update(dt) {
    staffUp(dt); const rate = S().day === 1 ? .6 : 1;
    for (const c of C.slice()) {
      if (c.st === 'gel') { let all = true; for (const p of c.ps) { if (p.mode === 'sit') continue; if (walk(p, p.way, c.masa.d.u ? 2.1 : 1.7, dt)) sit(c.masa, p); else all = false; } if (all) { if (c.self) { c.st = 'yer'; c.t = rand(10, 16); c.p.eat = true; plates(c.masa, true); } else { c.st = 'sec'; c.t = 0; if (!g.geldi(c)) { c.p.angry = true; angry(c); } } } continue; }
      if (c.st === 'yer') { c.t -= dt; if (c.t <= 0) { if (!c.self && S().day > 2 && !C.some((q) => q.st === 'otur') && Math.random() < .14) oturKal(c); else finish(c); } continue; }
      if (c.st === 'otur') { c.t -= dt; if ((c.sk -= dt) <= 0) { c.sk = rand(9, 14); g.soyle(pick(c.ps), pick(['Şu diziyi bitirelim, kalkarız.', 'Yer bedava, otur otur.', 'Usta internet şifresi ne?', 'Bir saat daha buradayız.'])); } if (c.t <= 0) finish(c); continue; }
      if (c.st === 'hazir' || c.st === 'git' || c.st === 'don') { almaya(c, dt); continue; } c.t += dt; if (c.st === 'sec' && !c.by && c.t > 2.4 && mod() !== 1) { yolla(c); continue; } if (c.st === 'pc' && c.t > 6 && cashier()) { kabul(c); continue; }
      const f = c.pat / c.max; c.pat -= dt * rate * (c.st === 'wait' ? 1 : .8) * g.bekle(c, dt, f); c.p.mood = f < .3 ? -1 : 0; if (c.pat <= 0) { c.p.angry = true; angry(c); }
    }
    Q.forEach((c, i) => { if (c.i !== i) { c.i = i; c.arr = false; c.p.way = route(c.p.g.position, KUYRUK[0], KUYRUK[1] - i * .62); } if (walk(c.p, c.p.way, 1.6, dt)) { c.p.turnTo(g.kr(), dt); if (!i) { c.arr = true; c.t += dt; } } });
    if (Q[0] && Q[0].arr) { if (Q[0].t > 40) { g.msg('Bekleyen müşteri parayı tezgâha bırakıp gitti, bahşiş vermedi.'); settle(Q[0], 0); } else if (!cashier() && Q[0].t > 2 && !Q[0].told) { Q[0].told = 1; g.msg('Kasada hesap ödemek isteyen var.'); } }
  }
  function outUp(dt) { for (let i = out.length - 1; i >= 0; i--) if (walk(out[i].p, out[i].way, out[i].v || 1.5, dt)) { drop(out[i].p); out.splice(i, 1); } }
  function clear() { for (const c of C) { if (c.tray) c.tray.removeFromParent(); g.untick(c); c.ps.forEach(drop); } for (const c of Q) drop(c.p); for (const q of W) drop(q.p); for (const o of out) drop(o.p); C.length = Q.length = W.length = out.length = 0; for (const t of T) { t.c = t.by = null; t.pt.clear(); } look(); }

  /* oyuncunun masada yapabildikleri: garson yokken ya da garsondan önce davranınca */
  function acts(o, facing) {
    const p = g.pw(); let b = null, bd = 9; for (const t of T) { const m = mid(t), d = Math.hypot(m.x - p.x, m.z - p.z); if (d < bd && facing(m.x, .85, m.z, 2.1, .5)) { bd = d; b = t; } } if (!b) return; const c = b.c;
    if (c && c.st === 'pc') o.push([`${b.n} numara: Siparişi hazırla`, () => { if (kabul(c)) g.sfx('part'); }]); if (c && c.st === 'hazir') o.push([`${b.n} numara: Masaya servis et`, () => { if (C.includes(c) && c.st === 'hazir') { give(c); g.sfx('done'); } }]);
    if (c && c.st === 'otur') o.push([`${b.n} numara: Kibarca kaldır`, () => { if (c.st !== 'otur') return; g.soyle(c.p, pick(['Tamam usta, kalkıyoruz.', 'Haklısın, çok oturduk.'])); finish(c); g.sfx('part'); }]);
    if (c && c.st === 'sec') o.push([`${b.n} numara: Sipariş al`, () => { if (C.includes(c) && c.st === 'sec') { const q = c.by; if (q) free1(q); order(c); } }]);
    if (!c && b.d.d) o.push([`${b.n} numara: Temizle`, () => { if (b.d.d) { b.d.d = 0; if (b.by) free1(b.by); look(); g.sfx('place'); g.saved(); } }]);
    if (!c && !b.d.d && !b.by && !g.running()) o.push([`${b.n} numaralı masayı taşı`, () => begin(b.d.k, b.d)]);
  }

  /* ---- yerleştirme modu ---- */
  let Y = null; const okM = new THREE.MeshBasicMaterial({ color: 0x3fae5a, transparent: true, opacity: .45, depthWrite: false }), noM = new THREE.MeshBasicMaterial({ color: 0xd8382c, transparent: true, opacity: .5, depthWrite: false });
  const rect = (k, x, z, r) => { const [a, b] = MS.half(k, r); return [x - a, z - b, x + a, z + b]; }, hit = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  function fit(k, x, z, r, skip, u = 0) {
    if (!BZ.acik(S(), BZ.secOf({ u, z }))) return 'Bu bölme kapalı. Bilgisayardaki Bölmeler’den aç.'; const R = rect(k, x, z, r), Z = zon().filter((q) => !!q[4] === !!u); if (!Z.some(([a, b, c, d]) => R[0] >= a - .01 && R[1] >= b - .01 && R[2] <= c + .01 && R[3] <= d + .01)) return u ? 'Masa duvara ya da korkuluğa taşıyor.' : `Masa kaldırımın yola yakın yarısına${kat() ? ', salona ya da üst kata' : ' ya da salona'} konur.`;
    if (MS.keep(lv(), w(), kat(), u, kor()).some((q) => hit(R, q))) return kat() ? 'Kapı ve merdiven yolu boş kalmalı.' : 'Kapı yolu boş kalmalı.'; if (S().tabs.some((t) => t !== skip && !!t.u === !!u && hit(R, rect(t.k, t.x, t.z, t.r), .04))) return 'Başka masaya değiyor.';
    const a = g.kp(R[0], 0, R[1]), b = g.kp(R[2], 0, R[3]), q = [Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z)]; if (g.walls(u).some((c) => hit(q, [c.x0, c.z0, c.x1, c.z1], -.02))) return 'Burada bir engel var.'; const p = g.pw(); if (g.ust() === !!u && hit(q, [p.x, p.z, p.x, p.z], .3)) return 'Biraz geri çekil.'; return '';
  }
  function begin(k, d, kd) { if (!d && !(S().depo[k] > 0)) return; stop(); Y = { k, d: d || null, r: d ? d.r : 0, o: new THREE.Group(), why: '', kd: d ? d.kd : kd || BZ.depoKd(S(), k) }; const m = MS.buildTable(k, Y.kd), [a, b] = MS.HALF[k]; Y.pad = new THREE.Mesh(new THREE.PlaneGeometry(a * 2, b * 2).rotateX(-Math.PI / 2), okM); Y.pad.position.y = .02; Y.o.add(m, Y.pad); g.K().group.add(Y.o); const t = d && T.find((q) => q.d === d); if (t) t.o.visible = false; ghost(); }
  function stop() { if (!Y) return; Y.o.removeFromParent(); const t = Y.d && T.find((q) => q.d === Y.d); if (t) t.o.visible = true; Y = null; }
  function ghost() { if (!Y) return; const a = g.aim(), [x, z] = g.kl(a), s = (v) => Math.round(v * 10) / 10; let X = s(x), Zz = s(z); /* alan kenarına yaklaşınca içeri oturur */ const [ha, hb] = MS.half(Y.k, Y.r); Y.u = g.ust() ? 1 : 0; for (const [p, q, c, d] of zon().filter((q) => !!q[4] === !!Y.u)) if (c - p >= 2 * ha && d - q >= 2 * hb && X > p - .4 && X < c + .4 && Zz > q - .4 && Zz < d + .4) { X = Math.max(p + ha, Math.min(c - ha, X)); Zz = Math.max(q + hb, Math.min(d - hb, Zz)); break; } Y.x = X; Y.z = Zz; Y.o.position.set(X, Y.u ? UK.UST : Zz > MS.BACK && lv() ? .03 : 0, Zz); Y.o.rotation.y = Y.r * Math.PI / 2; Y.why = fit(Y.k, X, Zz, Y.r, Y.d, Y.u); Y.pad.material = Y.why ? noM : okM; }
  function placeActs() {
    return [[Y.why ? 'Buraya sığmaz' : 'Buraya koy', () => { ghost(); if (Y.why) return g.warn(Y.why); const { k, x, z, r, d, u } = Y; if (d) { Object.assign(d, { x, z, r }); if (u) d.u = 1; else delete d.u; } else { S().tabs.push({ k, x, z, r, d: 0, kd: Y.kd, ...(u ? { u: 1 } : {}) }); BZ.depoTake(S(), k, Y.kd); } stop(); sync(); g.sfx('place'); g.saved(); if (!d && S().depo[k] > 0 && S().tabs.length < BZ.maxTab(S())) begin(k); else g.msg(`Masa yerinde. Oturma yeri: ${MS.seatsOf(S())}.`); }], ['Döndür', () => { Y.r = (Y.r + 1) % 4; ghost(); }], [Y.d ? 'Depoya kaldır' : 'Vazgeç', () => { const d = Y.d; stop(); if (d) store(d); }]];
  }
  function store(d) { const L = S().tabs, i = L.indexOf(d); if (i < 0) return; L.splice(i, 1); BZ.depoPut(S(), d.k, d.kd); sync(); g.saved(); }
  /* salonla dükkân arasında yalnız kapı boşluğu var: bakan ile bakılan ayrı taraftaysa ve aradaki çizgi kapıdan geçmiyorsa çizilmez */
  const inS = (x, z) => z > MS.BACK && z < ZE() + .05 && x > -2.8 && x < 2.8 + w();
  function hidden(q, c, m) { if (!lv()) return false; const [ax, az] = g.kl(c), [bx, bz] = g.kl(q); if (kat() && Math.abs(bx) < 9 && bz < 14) { const h = UK.gizli(ax, az, c.y, bx, bz, q.y, m); if (h !== null) return h; } if (inS(ax, az) === inS(bx, bz) || (az > MS.BACK && bz > MS.BACK)) return false; const X = ax + (bx - ax) * (MS.BACK - az) / (bz - az); return X < MS.DOOR[0] - m || X > MS.DOOR[1] + m; }
  function cull(c) { for (const t of T) { const m = mid(t); t.o.visible = !(Y && Y.d === t.d) && !hidden(m, c, 1.0) && Math.hypot(m.x - c.x, m.z - c.z) < 30; } }
  const inZone = () => { const [x, z] = g.kl(g.pw()); const u = g.ust(); return zon().some(([a, b, c, d, f]) => !!f === u && x > a - .6 && x < c + .6 && z > b - .6 && z < d + (d < 0 ? 1.9 : .9)); };
  return { kovMasa, kacir, dolu, kap, oturKal, kabul, self, mod, give, settle, hidden, cull, leave, walk, T, C, W, Q, out, sync, look, canSeat, spawn, selfSeat, ready, update, outUp, clear, acts, begin, stop, ghost, placeActs, store, inZone, collect, due, cashier, waiters, fit, route, busy: () => C.length > 0 || Q.length > 0, waits: () => C.filter((c) => c.st === 'wait'), get placing() { return Y; }, depot: () => Object.keys(BZ.MASA).filter((k) => S().depo[k] > 0) };
}
