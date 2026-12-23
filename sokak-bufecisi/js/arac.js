/* Fiziksel müdahale: yere dökülenler, duman ve koku, ocakta yangın; paspas, koku giderici ve yangın söndürücü.
   Eller çizilmez: kancadan alınan aracın yalnız kendisi ekranda durur ve kullanılırken hareket eder. */
import * as THREE from 'three';
import * as BZ from './biz.js';
import { KANCA } from './ekler.js';
import { UST, BACK } from './ust.js';

const rand = (a, b) => a + Math.random() * (b - a), LN = { sos: 'sosu', su: 'suyu', cop: 'çöpü' }, AD = { paspas: 'paspas', sprey: 'koku giderici', sondur: 'yangın söndürücü' }, AL = { paspas: 'Paspası al', sprey: 'Koku gidericiyi al', sondur: 'Söndürücüyü al' };
const POZ = { paspas: { p: [.2, -.06, -.62], r: [.72, .12, .14] }, sprey: { p: [.17, -.14, -.42], r: [.06, Math.PI + .25, 0] }, sondur: { p: [.21, -.17, -.5], r: [.1, Math.PI + .1, .06] } };
const M4 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export function createArac(g) {
  const S = () => g.S(); let birakIste = false, sonAd = '', el = null, an = null, ates = null, uy = {}, ls = null, alev = null, is = 0; // el: eldeki araç, an: süren hareket, ates: yanan göz

  /* ---- yerdeki lekeler ---- */
  const mt = {}, mat = (k) => mt[k] || (mt[k] = new THREE.MeshStandardMaterial({ color: { sos: 0xa8281c, su: 0x7f93a0, cop: 0x6a4a2c }[k], roughness: k === 'su' ? .08 : .45, metalness: k === 'su' ? .3 : 0, transparent: true, opacity: k === 'su' ? .5 : .88, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false }));
  const kot = (q) => (q.u ? UST + .008 : q.z > BACK - .2 || q.z > -.6 ? .036 : .008);
  function ciz() {
    const K = g.K(); if (!ls) { ls = new THREE.Group(); K.group.add(ls); } ls.traverse((m) => m.geometry && m.geometry.dispose()); ls.clear();
    for (const q of S().lek) { const s = Math.abs(Math.sin(q.x * 91.7 + q.z * 47.3)), P = [0, 0, 0], I = [], n = 22, R = q.k === 'su' ? .34 : .2; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = R * (1 + .22 * Math.sin(a * 3 + s * 9) + .16 * Math.sin(a * 5 + s * 23)); P.push(Math.cos(a) * r * 1.2, 0, Math.sin(a) * r); I.push(0, 1 + (i + 1) % n, 1 + i); } let v = n + 1; if (q.k !== 'su') for (let d = 0; d < 5; d++) { const a = d * 2.4 + s * 6, X = Math.cos(a) * (R + .1), Z = Math.sin(a) * (R + .07), r = .02 + (d % 3) * .012; P.push(X, 0, Z); for (let i = 0; i < 8; i++) { P.push(X + Math.cos(i * .785) * r, 0, Z + Math.sin(i * .785) * r); I.push(v, v + 1 + (i + 1) % 8, v + 1 + i); } v += 9; }
      const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setIndex(I); e.computeVertexNormals(); const m = new THREE.Mesh(e, mat(q.k)); m.renderOrder = 1; m.position.set(q.x, kot(q), q.z); m.receiveShadow = true; ls.add(m); q.m = m;
      if (q.k === 'cop') for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .035), g.kagit()); c.position.set(Math.cos(i * 2.1) * .13, .012, Math.sin(i * 2.1) * .11); c.rotation.y = i; m.add(c); } }
  }
  function dok(k, x, z, u) { const L = S().lek; if (L.length >= 8 || L.some((q) => !!q.u === !!u && Math.hypot(q.x - x, q.z - z) < .5)) return; L.push({ x, z, k, ...(u ? { u: 1 } : {}) }); ciz(); if (!uy.lek) { uy.lek = 1; g.msg(`Yere ${{ sos: 'sos', su: 'su', cop: 'çöp' }[k]} döküldü. Arka kapının yanındaki paspası al, sil.`); } }
  const mutfak = (k) => dok(k, rand(-1.2, 1.2), rand(.8, 3.9)), leke = () => { const p = g.pw(); let b = null, bd = 9; for (const q of S().lek) { const w = g.kp(q.x, 0, q.z), y = .14 + kot(q); if (Math.abs(y - p.y) > 1.2 || !g.facing(w.x, y, w.z, 2.4, .45)) continue; const d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; b = q; } } return b; };

  /* ---- yangın ---- */
  function yak(h) { if (ates || h.ates) return; h.ates = 1; ates = { h, g: 25, t: 0 }; g.warn(`${h.k === 'izgara' ? 'Izgara' : 'Fritöz'} alev aldı! Arka kapının yanındaki söndürücüyü al.`); g.sfx('burn'); g.buzz(); }
  const yer = () => g.unit(ates.h).wp;
  function sondu(iyi) { const h = ates.h, p = yer(); h.ates = 0; g.bosalt(h); ates = null; alevler(0); for (let i = 0; i < 10; i++) g.puff(p.x + rand(-.3, .3), p.y + .1, p.z + rand(-.3, .3), iyi ? 0xe8ecee : 0x2a2522, rand(.3, .6), 2.4, .5, 0, 0, 0, .6); S().kir.tez = Math.min(40, S().kir.tez + 4); g.iklim('mut', 0, 0, 25); if (iyi) { g.sfx('done'); g.xp(8); g.msg('Alev söndü. Ortalığa toz yayıldı, bir ara tezgâhı sil.'); } else { const c = 120; S().money -= c; S().fin.fatura += c; g.sfx('angry'); g.msg(`Alev kendiliğinden söndü ama ocak hasar gördü. Tamir: −${g.tr(c)}.`); g.hud(); } mutfak('cop'); g.saved(); }
  function alevler(k) {
    if (!alev) { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'), q = x.createRadialGradient(32, 66, 2, 32, 58, 42); q.addColorStop(0, 'rgba(255,246,190,1)'); q.addColorStop(.35, 'rgba(255,170,40,.95)'); q.addColorStop(.7, 'rgba(230,60,10,.55)'); q.addColorStop(1, 'rgba(120,10,0,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(32, 0); x.bezierCurveTo(46, 30, 62, 52, 56, 74); x.bezierCurveTo(50, 98, 14, 98, 8, 74); x.bezierCurveTo(2, 52, 18, 30, 32, 0); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); alev = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(m); s.center.set(.5, .1); alev.add(s); } g.scene().add(alev); }
    alev.visible = k > 0; if (!k) return; alev.position.copy(yer()); alev.position.y -= .02; alev.children.forEach((s, i) => { const f = .75 + .25 * Math.sin(ates.t * (9 + i) + i * 2), b = (.16 + k * .0042) * (i ? .8 : 1.2); s.position.set((i % 3 - 1) * .13, 0, (i > 2 ? 1 : -1) * .06); s.scale.set(b * (1.25 - f * .3), b * 2 * f, 1); });
  }

  /* ---- el aracı ---- */
  function tut(k) { if (el || g.hand()) return; const a = g.K().alet[k]; el = { k, o: a.o }; g.take(a.o, POZ[k]); g.obj(); if (!uy['t' + k]) { uy['t' + k] = 1; g.msg({ paspas: 'Lekeye bak ve sil. Basılı tutarsan paspas çekmeye devam edersin.', sprey: 'Kokan yerde sık, hava ferahlar. Basılı tutarsan sıkmaya devam eder.', sondur: 'Alevin dibine tut ve basılı tut. Söndürücü hırsızı da durdurur.' }[k]); } }
  function yerine(fark) { if (!el) return; if (an) { birakIste = true; return; } const { k, o } = el, K = g.K(), [x, y, z] = KANCA[k]; el = null; const son = () => { K.group.add(o); o.position.set(x, y, z); o.rotation.set(0, k === 'paspas' ? 0 : Math.PI, 0); o.scale.setScalar(1); }; if (fark) { g.birak(o); son(); } else g.put(o, g.kp(x, .14 + y, z), .4, son); g.obj(); }
  function kullan(d, f, end) { if (an) return; an = { t: 0, d, f, end }; }
  /* yerde kuruyan ıslaklık ve köpük izi: hedef olmasa da alet iz bırakır */
  const izL = [], izM = { su: [0x8fa6b3, .4, .06], kopuk: [0xf4f7f8, .85, .9] }; let izG = null;
  function iz(k, ileri, r) { const p = g.pw(), c = g.kamera(), l = Math.hypot(c.x, c.z) || 1, [renk, op, ru] = izM[k]; if (!izG) izG = new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2); while (izL.length > 13) at(0); const m = new THREE.Mesh(izG, new THREE.MeshStandardMaterial({ color: renk, roughness: ru, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(p.x + c.x / l * ileri + rand(-.08, .08), p.y + .012 + izL.length * .0004, p.z + c.z / l * ileri + rand(-.08, .08)); m.scale.set(r * rand(1.1, 1.5), 1, r); m.rotation.y = rand(0, 3); m.receiveShadow = true; g.scene().add(m); izL.push({ m, t: 0, op, d: k === 'su' ? 7 : 10 }); }
  function at(i) { const q = izL.splice(i, 1)[0]; q.m.removeFromParent(); q.m.material.dispose(); }
  function kare(dt) { for (let i = izL.length - 1; i >= 0; i--) { const q = izL[i]; q.t += dt; if (q.t >= q.d) at(i); else q.m.material.opacity = q.op * Math.min(1, q.t * 3) * Math.min(1, (q.d - q.t) / 3); } }
  const paspasla = (q) => { g.fis('wet'); kullan(1.25, (t, dt) => { if (q.m) q.m.scale.setScalar(Math.max(.05, 1 - t)); if (Math.random() < dt * 9) { const w = g.kp(q.x, 0, q.z); g.puff(w.x + rand(-.2, .2), .14 + kot(q) + .04, w.z + rand(-.2, .2), 0xe6f3f7, .06, .7, .35, 0, 0, 0, .7); } }, () => { const L = S().lek, i = L.indexOf(q); if (i >= 0) L.splice(i, 1); ciz(); g.sfx('place'); g.msg(`Yer temiz. Hijyen: %${g.puan()}`); g.saved(); }); };
  const bosPaspas = () => { g.fis('wet'); let n = 0; kullan(1.0, (t, dt) => { if (t > n * .33) { n++; iz('su', .85 + n * .16, .3); } if (Math.random() < dt * 5) { const p = g.pw(), c = g.kamera(); g.puff(p.x + c.x * 1.1 + rand(-.2, .2), p.y + .05, p.z + c.z * 1.1 + rand(-.2, .2), 0xe6f3f7, .05, .6, .3, 0, 0, 0, .6); } }, () => { if (!uy.bosp) { uy.bosp = 1; const n = S().lek.length; g.msg(n ? `Dükkânda silinecek ${n} leke var. Yanına git, lekeye bak.` : 'Yer pırıl pırıl. Sos ya da su dökülünce paspasla silersin.'); } }); };
  /* köpük birine gelirse: hırsız malı bırakır, müşteri kızar */
  const sikilan = () => { const p = g.kisiBak(); if (p) g.islat(p); };
  const alevde = () => { if (!ates) return false; const w = yer(); return g.facing(w.x, w.y, w.z, 3.6, .6); };
  const sik = () => { g.fis('hiss'); const a = ates && alevde() ? ates : null; let n = 0; if (!a) { sikilan(); if (ates) g.warn('Yangına yaklaş, alevin dibine tut.'); } kullan(.95, (t, dt) => { const c = g.kamera(), o = el.o.getWorldPosition(M4); if (!a && t > n * .3) { n++; iz('kopuk', 1.1 + n * .35, .22); } for (let i = 0; i < 2; i++) { const p = a && ates === a ? yer() : null, dx = p ? p.x - o.x : c.x, dy = p ? p.y - o.y : c.y, dz = p ? p.z - o.z : c.z, l = Math.hypot(dx, dy, dz) || 1, v = p ? l * 1.9 : 2.6; if (Math.random() < dt * 34) g.puff(o.x, o.y + .02, o.z, 0xf3f6f7, rand(.14, .3), .75, dy / l * v + rand(-.15, .15), 0, dx / l * v + rand(-.25, .25), dz / l * v + rand(-.25, .25), .75); } if (a && ates === a) { ates.g -= dt * 26; if (ates.g <= 0) sondu(true); } }); };
  const ferah = (id) => { g.fis('hiss'); kullan(.8, (t, dt) => { const c = g.kamera(), o = el.o.getWorldPosition(M4); if (Math.random() < dt * 30) g.puff(o.x, o.y + .11, o.z, 0xd6f4e8, rand(.12, .26), 1.1, c.y * 1.6 + .2, 0, c.x * 1.8 + rand(-.3, .3), c.z * 1.8 + rand(-.3, .3), .5); }, () => { const o = id && g.oda(id); if (!o) return; const e = o.k; g.ferahlat(id); if (e > 6) { g.sfx('part'); g.msg(`Hava ferahladı. Koku: %${Math.round(g.oda(id).k)}`); } else if (!uy.bosf) { uy.bosf = 1; g.msg('Hava zaten temiz, dükkân mis gibi koktu.'); } }); };
  /* eldeki aletin işi: önce hedefe, hedef yoksa olduğu yere */
  function is1() { if (!el || an) return null; if (el.k === 'paspas') { const q = leke(); return q ? [`Yerdeki ${LN[q.k]} sil`, () => paspasla(q)] : ['Yeri paspasla', bosPaspas]; } if (el.k === 'sondur') return [alevde() ? 'Aleve sık' : 'Söndürücüyü sık', sik]; const id = g.odaId(), r = id && g.oda(id); return [r && r.k > 6 ? `Sprey sık, koku %${Math.round(r.k)}` : 'Sprey sık', () => ferah(id)]; }
  function kullanSimdi() { const q = is1(); if (q) { sonAd = q[0]; q[1](); } }
  /* her karede eldeki araca hareketini ekler (game.js heldUp içinden) */
  function poz(o, dt) {
    if (!el || el.o !== o) return; let x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0; if (an) { an.t += dt; const k = Math.min(1, an.t / an.d), e = Math.sin(k * Math.PI); an.f && an.f(k, dt); if (el) { if (el.k === 'paspas') { const s = Math.sin(an.t * 11); x = s * .16 * e; z = -(.1 + Math.abs(Math.cos(an.t * 11)) * .1) * e; y = -.05 * e; ry = -s * .5 * e; rx = .12 * e; rz = s * .16 * e; } else if (el.k === 'sondur') { x = Math.sin(an.t * 7) * .035 * e; y = .03 * e + Math.sin(an.t * 60) * .0025 * e; z = -.05 * e; ry = Math.sin(an.t * 7) * .16 * e; } else { y = .035 * e; z = -.06 * e; rx = -.18 * e; ry = Math.sin(an.t * 9) * .12 * e; } } if (k >= 1) { const f = an.end; an = null; f && f(); if (birakIste) { birakIste = false; yerine(); } else if (el && g.basili()) kullanSimdi(); } }
    if (!el) return; o.position.x += x; o.position.y += y; o.position.z += z; o.quaternion.multiply(Q.setFromEuler(E.set(rx, ry, rz)));
  }
  function acts(o) {
    if (g.hand()) return; const p = g.pw(), K = g.K();
    if (el) {
      const q = is1(); o.push(an ? [sonAd, () => {}] : [q[0], kullanSimdi]);
      const [x, y, z] = KANCA[el.k], w = g.kp(x, .14 + y, z); o.push([Math.hypot(w.x - p.x, w.z - p.z) < 1.9 && !g.ust() ? 'Yerine as' : `Bırak: ${AD[el.k]}`, () => yerine()]); return;
    }
    if (g.ust()) return; let b = '', bd = 1e9; for (const k in KANCA) { const w = K.alet[k].o.getWorldPosition(K.alet[k].w); if (k === 'paspas') w.y -= .35; if (!g.facing(w.x, w.y, w.z, 1.9, .86)) continue; const e = g.sapma(w); if (e < bd) { bd = e; b = k; } } if (b) o.push([AL[b], () => tut(b)]);
  }
  function update(dt) { // vardiya sürerken
    is -= dt; if (ates) { const a = ates; a.t += dt; a.g = Math.min(100, a.g + dt * 2.1); alevler(a.g); const p = yer(); if (Math.random() < dt * 9) g.puff(p.x + rand(-.15, .15), p.y + .3, p.z + rand(-.12, .12), 0x2a2522, rand(.3, .55), 2.6, .8, 0, 0, 0, .55); if (Math.random() < dt * 8) g.puff(p.x + rand(-.15, .15), p.y + .1, p.z + rand(-.12, .12), 0xff9a30, .035, .8, rand(.8, 1.6), 0, rand(-.2, .2), rand(-.2, .2), 1); g.iklim('mut', dt * .5, 0, dt * 2.2); if (is <= 0) { is = 3; g.cizir(); } if (a.t > 48) sondu(false); }
    else for (const h of g.run().heat) if (h.s === 'burnt' && h.t > 13 && Math.random() < dt * .13) { yak(h); break; }
    if (g.yagis() > .5 && Math.random() < dt * .006) { const lv = BZ.up(S(), 'salon'); dok('su', rand(.95, 1.9), lv ? rand(6.2, 8.8) : rand(4.4, 5.1)); }
  }
  function sifirla() { if (ates) { ates.h.ates = 0; ates = null; alevler(0); } birakIste = false; if (el) { an = null; yerine(true); } uy = {}; while (izL.length) at(0); }
  return { update, kare, kullanSimdi, acts, poz, dok, mutfak, ciz, yak, sifirla, yerine, tut, kir: () => S().lek.length, get el() { return el; }, get ates() { return ates; }, get mesgul() { return !!an; } };
}
