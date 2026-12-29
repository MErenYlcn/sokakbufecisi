/* Sokak köpeği: beslendikçe ve sevildikçe alışır. Güveni dolunca dükkânın kapısında yatar, hırsızı havlayarak kaçırır. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { Cat, ell, tinted } from './life.js';
const M4 = () => new THREE.Matrix4(), V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a, b) => Math.max(a, Math.min(b, x)), pick = (a) => a[Math.floor(Math.random() * a.length)], EV = 60, YEM = ['sosis', 'sucuk', 'kofte'];
class Kopek extends Cat {
  model() {
    const a = 0xb98046, b = 0xead9b8, d = 0x6b4526, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), g = (this.g = new THREE.Group()), R = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), mk = (l, p) => { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; }, kap = (r, h, c, m) => tinted(new THREE.CapsuleGeometry(r, h, 5, 10), c, m);
    this.body = new THREE.Group(); this.body.position.y = .19; g.add(this.body); const S = 12;
    mk([ell(0, .012, .07, .058, .07, .092, a, 0, S), ell(0, .012, -.02, .05, .057, .12, a, 0, S), ell(0, .014, -.105, .053, .06, .07, a, 0, S), ell(0, -.012, .1, .044, .052, .062, b, 0, S), ell(0, .058, .0, .034, .02, .125, d, 0, S), ell(0, .056, .135, .037, .062, .045, a, .75, S), ell(0, .03, .152, .03, .04, .032, b, .6, S)], this.body);
    this.head = new THREE.Group(); this.head.position.set(0, .112, .172); this.body.add(this.head); const kul = (s) => tinted(new THREE.SphereGeometry(1, 10, 8), d, M4().compose(V(s * .045, .012, -.006), R(.15, 0, s * .42), V(.011, .042, .024)));
    mk([ell(0, .008, 0, .044, .042, .048, a, 0, S), ell(0, .028, .012, .03, .022, .036, d, 0, S), ell(0, -.008, .052, .024, .02, .038, b, 0, S), ell(0, .004, .046, .019, .015, .036, a, .1, S), ell(0, .006, .088, .0105, .0085, .008, 0x17120f, 0, 9), ell(0, -.022, .05, .017, .008, .03, b, 0, 9), kul(1), kul(-1), ...[1, -1].flatMap((s) => [ell(s * .019, .02, .037, .0068, .0072, .005, 0x1a100a, 0, 9), ell(s * .0205, .0222, .0415, .0018, .0018, .0012, 0xffffff, 0, 6), ell(s * .018, .034, .034, .009, .0035, .006, b, 0, 8)])], this.head);
    this.dil = mk([ell(0, -.031, .068, .0085, .0025, .018, 0xd8707c, .35, 9)], this.head); this.tas = new THREE.Mesh(new THREE.TorusGeometry(.0445, .0052, 8, 26), new THREE.MeshStandardMaterial({ color: 0xb3262a, roughness: .6 })); this.tas.position.set(0, .078, .142); this.tas.rotation.x = -.95; this.body.add(this.tas); const m = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .0095, .003, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd8a83a, metalness: .8, roughness: .3 })); m.position.set(0, -.046, .007); this.tas.add(m); this.tas.visible = false;
    this.legs = [[.034, .1], [-.034, .1], [.035, -.108], [-.035, -.108]].map(([x, z], k) => { const p = new THREE.Group(); p.position.set(x, 0, z); this.body.add(p); const L = [kap(.0148, .07, a, M4().makeTranslation(0, -.05, 0)), kap(.0118, .075, k < 2 ? a : a, M4().makeTranslation(0, -.12, .002)), ell(0, -.176, .013, .0165, .0125, .025, b, 0, 9)]; if (k > 1) L.push(ell(0, -.022, -.004, .024, .046, .034, a, .2, 10)); mk(L, p); return p; });
    this.tail = []; let par = this.body; for (let k = 0; k < 4; k++) { const p = new THREE.Group(); p.position.set(0, k ? 0 : .045, k ? -.036 : -.16); par.add(p); mk([kap(.0125 - k * .0018, .032, k === 3 ? b : a, M4().makeRotationX(Math.PI / 2).setPosition(0, 0, -.018))], p); this.tail.push(p); par = p; }
  }
  update(dt, w) {
    super.update(dt, w); if (!this.g.visible) return; this.yatK = cl((this.yatK || 0) + (this.yat && this.v < .1 && this.pet <= 0 && this.hav <= 0 ? dt : -dt) * 1.6, 0, 1); const y = this.yatK, t = this.t; if (this.hav > 0) this.hav -= dt; this.dil.visible = y < .5 && (this.sev > 0 || this.v > .5); if (this.sev > 0) this.sev -= dt;
    if (y > 0) { const k = y * y * (3 - 2 * y); this.body.position.y += (.062 - this.body.position.y) * k; this.body.rotation.x *= 1 - k; this.legs.forEach((l, i) => { l.rotation.x += ((i < 2 ? -1.42 : 1.3) - l.rotation.x) * k; }); this.head.rotation.x += (.12 + Math.sin(t * 1.6) * .02 - this.head.rotation.x) * k; }
    if (this.hav > 0) this.head.rotation.x = -.25 - Math.max(0, Math.sin(this.hav * 18)) * .3; const sl = this.sev > 0 || this.follow > 0 ? .75 : .2; this.tail.forEach((q, k) => { q.rotation.y = Math.sin(t * (sl > .5 ? 13 : 3) - k * .5) * sl * (k ? .35 : .8); q.rotation.x = k ? .12 : .75 * (1 - y); });
  }
}
export function createKopek(g) {
  const S = () => g.S().kpk, k = new Kopek(g.scene(), 0, 0, 0); k.g.scale.setScalar(2.35); k.hav = 0; k.sev = 0; let id = '', bek = 0, gel = 0;
  /* yeri: alışana kadar kaldırımın ucunda, alışınca dükkânın kapı yanında */
  function yerles(zorla) { const s = g.S(), h = s.shop || 'meydan', e = S().g >= EV && !!s.shop, n = h + e; if (n === id && !zorla) return; const q = e ? [-3.05, -1.55] : [-6.9, -4.4], p = g.kp(...[q[0], 0, q[1]]); k.home.set(p.x, 0, p.z); if (!id || zorla || Math.hypot(k.g.position.x - p.x, k.g.position.z - p.z) > 14) k.g.position.set(p.x, .14, p.z); id = n; k.to = null; }
  function update(dt, w) {
    yerles(); const s = g.S(), e = S().g >= EV; k.cesur = S().g >= 20; k.tas.visible = e; k.yat = e && k.follow <= 0; if (e && k.follow <= 0 && k.st !== 'run') { const d = Math.hypot(k.g.position.x - k.home.x, k.g.position.z - k.home.z); if (d > .5) { k.st = 'walk'; k.to = k.home.clone(); k.left = 9; } else if (k.st === 'walk') { k.st = 'sit'; k.left = 40; k.to = null; } } k.update(dt, w);
    /* bekçilik: hırsız dükkâna yaklaşınca havlar */
    const A = g.suc(); if (A && A.k === 'hirsiz' && !A.kpk && e) { const q = A.p.g.position; if (Math.hypot(q.x - k.home.x, q.z - k.home.z) < 5) { A.kpk = 1; if (Math.random() < S().g / 105) { k.hav = 1.6; bek = .7; } } } if (bek > 0 && (bek -= dt) <= 0) { havla(); const B = g.suc(); if (B && B.k === 'hirsiz') { g.kov(); g.msg('Karabaş havladı, hırsız arkasına bakmadan kaçtı!'); } }
    if (gel > 0) gel -= dt;
  }
  function havla() { k.hav = Math.max(k.hav, 1); const d = Math.hypot(g.pw().x - k.g.position.x, g.pw().z - k.g.position.z); if (d < 26) g.ses(cl(1 - d / 26, .1, 1)); }
  const kalp = () => { const q = k.g.position; for (let i = 0; i < 7; i++) g.puff(q.x + (Math.random() - .5) * .4, .85, q.z + (Math.random() - .5) * .4, 0xff8fa0, .07, 1.4, .3 + Math.random() * .25, 0, 0, 0, .9); }, art = (n) => { const a = S().g; S().g = Math.min(100, a + n); if (a < EV && S().g >= EV) { g.msg('Karabaş sana alıştı! Artık dükkânın kapısında yatacak ve hırsızı kaçıracak.'); g.xp(15); g.sfx('dayWin'); } g.saved(); };
  function acts(o) {
    const q = k.g.position; if (!k.g.visible || gel > 0 || !g.facing(q.x, .45, q.z, 2, .55)) return; const s = g.S(), d = s.day, y = S().d !== d && YEM.find((id) => g.stk(id) > 0);
    if (y) o.push([`Karabaş'a ${g.nm(y).toLocaleLowerCase('tr')} ver`, () => { g.use(y); S().d = d; k.pet = 2.4; k.follow = 16; k.sev = 9; gel = 1; g.ses(.7); kalp(); art(20); g.msg(S().g >= EV ? 'Karabaş kuyruğunu sallıyor.' : `Karabaş afiyetle yedi. Güveni: %${S().g}`); }]);
    o.push([S().g ? 'Karabaş\'ı sev' : 'Köpeğe yaklaş', () => { gel = 1; if (!S().g && S().s !== d) { S().s = d; k.pet = 2; art(4); return g.msg('Sokak köpeği seni kokladı. Her gün et verirsen sana alışır.'); } k.pet = 3; k.sev = 6; k.follow = 10; kalp(); if (S().s !== d) { S().s = d; art(4); } if (Math.random() < .5) havla(); }]);
  }
  return { update, acts, havla, yerles, k };
}
