/* Usta'nın dairesi: yatak odası, mutfak, banyo (çalışan ayna), koridor ve çıkış kapısı */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';
import { Reflector } from '../vendor/Reflector.js';
import { Batch, MAT, canvasTex } from './build.js';
import { buildToast } from './kiosk.js';
import { evMat, evDose, tabloMat, haliTex } from './evesya.js';
import { lat, boru } from './esya.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(o);

/* daire havası: [duvar, kumaş ve boya tonu (0-1 kayma), doygunluk, ahşap çarpanı, fayans çarpanı, halı sırası] */
const STIL = [null, [0xdfe3d6, .09, .85, 0xd8b48c, 0xf2ead0, [2, 0, 1]], [0xefdfd2, .52, .8, 0xf6e4cc, 0xe2ecf0, [0, 1, 2]], [0xe4ebee, .62, 1.05, 0xbfa58c, 0xf4f4f0, [1, 2, 0]]];
const BOYA = { geo: 3, box: 7, quad: 3, cyl: 7 }, KUM = /^(kumas|lake)$/;
function boyali(B, q) { // kurulurken renkleri dairenin havasına çeker; şekiller aynı kalır
  let ic = 0; const c = new THREE.Color(), h = {}, k = new THREE.Color(), f = (m, v) => { if (v === undefined) return v; c.set(v); if (KUM.test(m)) { c.getHSL(h); if (h.s > .12) c.setHSL((h.h + q[1]) % 1, Math.min(1, h.s * q[2]), h.l); } else if (m === 'mese' || m === 'parke' || m === 'wood') c.multiply(k.set(q[3])); else if (m === 'tile' || m === 'tezgah') c.multiply(k.set(q[4])); return c.getHex(); };
  for (const n in BOYA) { const o = B[n].bind(B); B[n] = (...a) => { if (ic) return o(...a); a[BOYA[n]] = f(a[0], a[BOYA[n]]); ic = 1; try { return o(...a); } finally { ic = 0; } }; }
}

export class Home {
  constructor(stil = 0) {
    this.scene = new THREE.Scene(); this.col = []; this.at = V(0, 0, 0); this.rot = 0; this.fac = false; this.st = STIL[stil]; // yeri yerles() ile verilir: apartmanın 2. katında gerçek konumunda durur
    this.t = 0; this.step = 0; this.cook = 0; this.fr = 0;
    this.build(); this.lights(); this.props(); this.time(7);
  }
  solid(x0, z0, x1, z1) { this.col.push({ x0, z0, x1, z1 }); }
  build() {
    const B = (this.B = new Batch(1e6, { flat: 'paint', iron: 'paint' })); B.f = null; if (this.st) boyali(B, this.st); const H = 2.6, W = this.st ? this.st[0] : 0xe9e0d0;
    const rb = (m, x0, y0, z0, x1, y1, z1, c, r = .02) => B.geo(m, new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, Math.min(r, (x1 - x0) / 2.1, (y1 - y0) / 2.1, (z1 - z0) / 2.1)), new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c); this.rb = rb;
    // zemin ve tavan
    B.quad('parke', [[0, 0, 7], [9, 0, 7], [9, 0, 0], [0, 0, 0]], [[0, 0], [4.5, 0], [4.5, 3.5], [0, 3.5]], 0xffffff); B.box('tile', 0, 0, 3.7, 2.6, .012, 7, 0xb9d0d2, 'd'); B.box('tile', 4.1, 0, 0, 9, .012, 2.0, 0xe8dcc6, 'd'); B.box('ev', -.1, H, -.1, 9.1, H + .1, 7.1, 0xfaf6ee);
    const wall = (x0, z0, x1, z1, y0 = 0, y1 = H, c = W, s = y0 < 2) => { B.box('ev', x0, y0, z0, x1, y1, z1, c); if (s && y1 > 1) this.solid(x0, z0, x1, z1); };
    // dış duvarlar (pencere boşluklu)
    const win = (ax, a0, a1, w0, w1, y0, y1, p0, p1) => { const f = (u0, u1, q0, q1) => ax === 'x' ? wall(u0, p0, u1, p1, q0, q1, W, false) : wall(p0, u0, p1, u1, q0, q1, W, false); f(a0, w0, 0, H); f(w1, a1, 0, H); f(w0, w1, 0, y0); f(w0, w1, y1, H); ax === 'x' ? this.solid(a0, p0, a1, p1) : this.solid(p0, a0, p1, a1); };
    win('x', -.1, 4, 1.3, 2.9, .9, 2.15, -.12, 0); win('x', 4, 9.1, 7.15, 8.35, 1.15, 2.1, -.12, 0); win('z', 0, 7, 2.7, 4.7, .75, 2.2, 9, 9.12); wall(-.12, 0, 0, 7.1);
    wall(0, 7, 3.0, 7.12); wall(3.95, 7, 9.1, 7.12); wall(3.0, 7, 3.95, 7.12, 2.1, H, W, false);
    this.solid(0, 7.12, 3.0, 7.5); this.solid(3.95, 7.12, 9, 7.5); // bina duvarının kalınlığı
    // iç duvarlar
    const kap = (x0, z0, x1, z1) => { B.box('paint', x0, 0, z0, x1, 2.1, z1, 0xe9dfcd); };
    wall(0, 3.6, 2.8, 3.7); wall(3.75, 3.6, 4.1, 3.7); wall(2.8, 3.6, 3.75, 3.7, 2.1); wall(4.0, 0, 4.1, 4.1); wall(4.0, 6.2, 4.1, 7); wall(4.0, 4.1, 4.1, 6.2, 2.2);
    wall(2.6, 3.7, 2.7, 4.7); wall(2.6, 5.6, 2.7, 7); wall(2.6, 4.7, 2.7, 5.6, 2.1);
    for (const [a, b, c, d] of [[2.74, 3.58, 2.8, 3.72], [3.75, 3.58, 3.81, 3.72], [2.58, 4.64, 2.72, 4.7], [2.58, 5.6, 2.72, 5.66], [2.94, 6.98, 3.0, 7.0], [3.95, 6.98, 4.01, 7.0]]) kap(a, b, c, d);
    // açık iç kapılar
    for (const [m, x0, z0, x1, z1] of [['x', 3.76, 2.72, 3.8, 3.58], ['z', 1.72, 5.62, 2.58, 5.66]]) { const c = 0xf0e8d8; rb('lake', x0, .01, z0, x1, 2.06, z1, c, .004); for (const [y0, y1] of [[.18, .86], [1.02, 1.92]]) for (const s of [0, 1]) for (const k of [.012, .03]) { const e = .11 + (k - .012) * 2.2, f = s ? k * .5 : -k * .5; m === 'x' ? rb('lake', s ? x1 - .002 : x0 + f + .002, y0 + k * 2, z0 + e, s ? x1 + f - .002 : x0 + .002, y1 - k * 2, z1 - e, k > .02 ? 0xf6efe0 : 0xd8cfbd, .003) : rb('lake', x0 + e, y0 + k * 2, s ? z1 - .002 : z0 + f + .002, x1 - e, y1 - k * 2, s ? z1 + f - .002 : z0 + .002, k > .02 ? 0xf6efe0 : 0xd8cfbd, .003); } for (const s of [-1, 1]) { const M = new THREE.Matrix4().makeRotationY(m === 'x' ? s * Math.PI / 2 : s > 0 ? 0 : Math.PI).setPosition(m === 'x' ? (s > 0 ? x1 : x0) : x0 + .07, 1.0, m === 'x' ? z0 + .07 : (s > 0 ? z1 : z0)); B.geo('krom', lat([[.0001, .01], [.024, .008], [.026, 0]], 18).rotateX(Math.PI / 2), M, 0xd6b25a); B.geo('krom', boru([[0, 0, 0], [0, 0, .045], [(m === 'x' ? -s : s) * .05, 0, .05], [(m === 'x' ? -s : s) * .11, -.004, .048]], .0085, 14, 8), M, 0xd6b25a); } } this.solid(3.72, 2.7, 3.84, 3.6); this.solid(1.7, 5.58, 2.6, 5.7);
    // süpürgelik
    for (const [a, b, c, d] of [[0, 0, 4, .02], [0, 3.58, 2.74, 3.6], [0, 0, .02, 3.6], [3.98, 0, 4, 3.6], [4.1, 6.98, 9, 7], [8.98, 0, 9, 7], [4.1, .7, 4.12, 4.1], [2.7, 3.72, 2.72, 4.64], [2.7, 5.66, 2.72, 7]]) B.box('paint', a, 0, b, c, .09, d, 0xf7f1e4);
    // banyo fayansı
    const T = 0xd8ebee; B.box('tile', 0, 0, 3.7, 2.6, 2.1, 3.712, T); B.box('tile', 0, 0, 6.988, 2.6, 2.1, 7, T); B.box('tile', 0, 0, 3.7, .012, 2.1, 7, T); B.box('tile', 2.588, 0, 3.7, 2.6, 2.1, 4.64, T); B.box('tile', 2.588, 0, 5.66, 2.6, 2.1, 7, T); for (const [a, b, c, d] of [[0, 3.7, 2.6, 3.72], [0, 6.98, 2.6, 7], [0, 3.7, .02, 7]]) B.box('tile', a, 2.1, b, c, 2.14, d, 0x4d8f96);
    // mutfak: tezgâh arası fayans
    B.box('tile', 4.95, .9, 0, 7.15, 1.5, .012, 0xffffff); B.box('tile', 7.15, .9, 0, 9, 1.15, .012, 0xffffff);

    /* yatak odası */
    this.solid(0, 1.3, 2.22, 3.1); this.solid(0, .68, .55, 1.22); this.solid(3.34, .16, 4, 2.04);
    // kilim
    const pl = (tex, x, z, w, d, y = .008, r = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std({ map: tex, roughness: 1 })); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(x, y, z); m.receiveShadow = true; this.scene.add(m); return m; }, hl = (i) => haliTex(this.st ? this.st[5][i] : i); pl(hl(1), 2.82, 2.6, 1.9, 1.05, .009, Math.PI / 2); pl(hl(0), 6.6, 5.2, 2.7, 1.7, .009); pl(hl(2), 3.35, 5.2, 2.2, .85, .009, Math.PI / 2);

    /* mutfak */
    this.solid(4.1, 0, 4.88, .72); this.solid(4.9, 0, 9, .66);
    // masa ve sandalyeler
    const TX = 6.6, TZ = 3.6; this.solid(TX - .62, TZ - .4, TX + .62, TZ + .4); this.table = V(TX - .1, .755, TZ + .18); { const x = TX - .2, z = TZ - .75; this.solid(x - .22, z - .22, x + .22, z + .22); }
    // kanepe ve televizyon ünitesi
    this.solid(5.45, 6.05, 7.85, 7); this.solid(8.5, 5.36, 9, 6.64);
    // askılık, ayakkabılık
    this.solid(3.66, 6.28, 4.02, 7);

    /* banyo */
    this.solid(.3, 3.7, 1.4, 4.24); this.solid(0, 5.92, 1.13, 7); this.solid(0, 4.75, .74, 5.25); this.solid(1.92, 6.3, 2.6, 7);
    pl(canvasTex(64, 64, (c) => { c.fillStyle = '#5f9aa3'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; c.fillRect(Math.random() * 64, Math.random() * 64, 1, 2); } }), .85, 4.62, .95, .55, .02);
    // perde
    this.solid(.9, 0, 3.3, .14); this.solid(8.86, 2.3, 9, 5.1);
    evDose(B);
    // pencere doğramaları
    const fr = (x0, y0, x1, y1, f) => { for (const [a, b, c, d] of [[x0, y0, x1, y0 + .05], [x0, y1 - .05, x1, y1], [x0, y0, x0 + .05, y1], [x1 - .05, y0, x1, y1], [(x0 + x1) / 2 - .025, y0, (x0 + x1) / 2 + .025, y1]]) f(a, b, c, d); }; for (const [a, b, c, d] of [[1.3, .9, 2.9, 2.15], [7.15, 1.15, 8.35, 2.1]]) fr(a, b, c, d, (p, q, r, s) => B.box('paint', p, q, -.08, r, s, -.03, 0xffffff)); fr(2.7, .75, 4.7, 2.2, (p, q, r, s) => B.box('paint', 9.03, q, p, 9.08, s, r, 0xffffff));
    // tavan lambaları
    this.lampPos = [V(1.9, 2.42, 2.1), V(6.6, 2.0, 3.6), V(1.3, 2.5, 5.2)]; { const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); B.cyl('iron', 6.6, 2.24, 2.6, 3.6, .004, .004, 0x222222, 6); B.geo('lake', lat([[.21, 0], [.212, .006], [.16, .09], [.07, .16], [.03, .19], [.028, .24], [.0001, .245]], 32), at(6.6, 2.0, 3.6), 0x2f5a52); B.geo('lit', new THREE.SphereGeometry(.055, 18, 12), at(6.6, 2.05, 3.6), 0xffe9c4); B.geo('lamp', new THREE.CircleGeometry(.19, 28).rotateX(Math.PI / 2), at(6.6, 2.022, 3.6), 0xfff1d4); for (const [x, y, z] of [[1.9, 2.6, 2.1], [1.3, 2.6, 5.2], [3.35, 2.6, 5.2]]) { B.geo('krom', lat([[.0001, 0], [.075, 0], [.08, -.012], [.06, -.03]].reverse(), 24), at(x, y, z), 0xd6b25a); B.geo('lamp', lat([[.0001, -.13], [.06, -.126], [.12, -.1], [.15, -.055], [.14, -.025], [.07, -.012]], 28), at(x, y, z), 0xfff1d4); } }
    MAT.ev.shadowSide = THREE.DoubleSide; const EM = evMat(); EM.tablo = tabloMat(); EM.ekran = std({ color: 0x0b0d10, roughness: .08, metalness: .3, vertexColors: true }); B.flush(this.scene, EM, { glass: 1, lit: 1, lamp: 1, tul: 1, kagit: 1, tablo: 1, ekran: 1, parke: 1 });
    // mobilya altı yumuşak gölge
    const aoT = canvasTex(128, 128, (c) => { c.filter = 'blur(12px)'; c.fillStyle = 'rgba(20,10,4,.85)'; c.fillRect(22, 22, 84, 84); }); const am = new THREE.MeshBasicMaterial({ map: aoT, transparent: true, depthWrite: false, opacity: .55, polygonOffset: true, polygonOffsetFactor: -2 }); for (const [a, b, c, d] of [[0, 1.2, 2.4, 3.2], [3.2, 0, 4.1, 2.2], [4, 0, 9, .95], [5.8, 3.05, 7.4, 4.15], [5.3, 5.9, 8, 7.1], [.2, 3.6, 1.5, 4.4], [0, 4.6, .9, 5.4], [1.8, 6.2, 2.7, 7.1], [8.4, 5.2, 9.1, 6.8], [3.5, 6.1, 4.1, 7.1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry((c - a) * 1.3, (d - b) * 1.3), am); m.rotation.x = -Math.PI / 2; m.position.set((a + c) / 2, .024, (b + d) / 2); m.renderOrder = 1; this.scene.add(m); }
    this.cam3 = [[1.3, .9, 0, 2.9, 2.15, 0], [7.15, 1.15, 0, 8.35, 2.1, 0], [9, .75, 2.7, 9, 2.2, 4.7]].map((q) => new THREE.Box3(V(q[0], q[1], q[2]), V(q[3], q[4], q[5]))); // camların yeri: dışarısı yalnız bunlar ekrandayken çizilir
  }
  lights() {
    const s = this.scene; this.sun = new THREE.DirectionalLight(0xffdca8, 3); this.sun.position.set(4.5 + 9, 9, 3 - 8); this.sun.target.position.set(4.5, 0, 3.4); s.add(this.sun, this.sun.target); const c = this.sun.shadow; this.sun.castShadow = true; c.mapSize.set(1024, 1024); Object.assign(c.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); c.bias = -.0006; c.normalBias = .02;
    this.hemi = new THREE.HemisphereLight(0xfff4e4, 0xa08060, .9); s.add(this.hemi); this.pls = this.lampPos.map((p) => { const l = new THREE.PointLight(0xffd9a6, 2, 7, 1.5); l.position.copy(p).y -= .12; s.add(l); return l; });
  }
  time(h) { const n = h > 19 || h < 6 ? 1 : h > 17.5 ? (h - 17.5) / 1.5 : 0; this.night = n; this.sun.intensity = 4.4 * (1 - n); this.hemi.intensity = .72 - .42 * n; this.scene.environmentIntensity = .42 - .24 * n; for (const p of this.pls) p.intensity = 1.6 + 4.2 * n; }
  props() {
    const s = this.scene, dk = std({ color: 0x23211f, roughness: .45, metalness: .5 }), wd = std({ color: 0x5d3a20, roughness: .6 }), wh = std({ color: 0xfaf8f2, roughness: .25, side: THREE.DoubleSide }), sh = (m) => { m.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return m; };
    // tava
    const pan = (this.pan = new THREE.Group()); dk.side = THREE.DoubleSide; pan.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.1, 0], [.125, .038], [.129, .038], [.104, -.004], [0, -.004]].map((p) => new THREE.Vector2(...p)), 40), dk)); const hd = new THREE.Mesh(new RoundedBoxGeometry(.026, .016, .19, 3, .007), wd); hd.position.set(0, .034, .22); pan.add(hd); s.add(sh(pan)); this.panHome = V(5.45, .906, .32); this.panStove = V(6.34, .95, .42);
    this.plate = new THREE.Group(); this.plate.add(new THREE.Mesh(new THREE.LatheGeometry([[0, .004], [.075, .004], [.13, .022], [.134, .021], [.08, 0], [0, 0]].map((p) => new THREE.Vector2(...p)), 36), wh)); s.add(sh(this.plate)); this.plateHome = V(7.05, .902, .34);
    this.fire = new THREE.Mesh(new THREE.TorusGeometry(.055, .009, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: .85 })); this.fire.position.set(6.34, .938, .42); s.add(this.fire);
    // çıkış kapısı (menteşeli)
    this.door = new THREE.Group(); this.door.position.set(3.01, 0, 7.05); const dm = std({ color: 0x9a7048, roughness: .5, map: evMat().mese.map }), d = new THREE.Mesh(new THREE.BoxGeometry(.93, 2.08, .05), dm); d.position.set(.465, 1.045, 0); this.door.add(d); for (const [y, h] of [[.52, .62], [1.44, .86]]) for (const [w, t, zz, rr] of [[.66, 0, -.027, .008], [.54, .1, -.036, .012]]) { const p = new THREE.Mesh(new RoundedBoxGeometry(w, h - t, .02, 3, rr), dm); p.position.set(.465, y, zz); this.door.add(p); } const pr = std({ color: 0xd8b04a, metalness: .85, roughness: .25 }), kk = (g, x, y, z) => { const m = new THREE.Mesh(g, pr); m.position.set(x, y, z); this.door.add(m); }; kk(new RoundedBoxGeometry(.045, .2, .008, 2, .004), .86, 1.0, -.03); kk(boru([[0, 0, 0], [0, 0, -.045], [-.05, 0, -.05], [-.12, -.004, -.048]], .009, 14, 9), .86, 1.03, -.03); kk(lat([[.0001, .012], [.016, .01], [.018, 0]], 16).rotateX(-Math.PI / 2), .465, 1.56, -.046); kk(new RoundedBoxGeometry(.07, .03, .012, 2, .004), .86, 1.32, -.032); s.add(sh(this.door)); this.doorBox = { x0: 2.98, z0: 7, x1: 3.98, z1: 7.12 }; this.leafBox = { x0: 2.7, z0: 6.12, x1: 2.86, z1: 7 }; this.col.push(this.doorBox); this.open = false;
    // buzdolabı kapağı
    this.fdoor = new THREE.Group(); this.fdoor.position.set(4.14, 1.22, .665); const fm = new THREE.Mesh(new RoundedBoxGeometry(.72, 1.2, .045, 3, .015), std({ color: 0xf2efe8, roughness: .35 })); fm.position.set(.36, 0, .0); this.fdoor.add(fm); { const kr = std({ color: 0xdadee0, metalness: .9, roughness: .2 }), h = new THREE.Mesh(boru([[0, -.16, 0], [0, -.155, .035], [0, 0, .042], [0, .155, .035], [0, .16, 0]], .009, 20, 9), kr); h.position.set(.655, -.1, .022); this.fdoor.add(h); [[.2, .33, .1, .13, 0xf6e9a8, .06], [.33, .3, .09, .09, 0xf0b8a8, -.08], [.26, .1, .13, .1, 0xffffff, .03]].forEach(([x, y, w, hh, c, rz]) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), std({ color: c, roughness: .9 })); n.position.set(x, y, .0235); n.rotation.z = rz; const mk = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .006, 14).rotateX(Math.PI / 2), std({ color: 0xb8322a, roughness: .4 })); mk.position.set(x, y + hh * .4, .027); this.fdoor.add(n, mk); }); } s.add(sh(this.fdoor));
    // ayna
    this.mirror = new Reflector(new THREE.PlaneGeometry(1.0, .95), { textureWidth: 384, textureHeight: 365, clipBias: .003, multisample: 0 }); this.mirror.position.set(.85, 1.52, 3.735); s.add(this.mirror); const wdm = std({ color: 0xa08058, roughness: .5, map: evMat().mese.map }); for (const [x, y, w, h] of [[0, .5, 1.1, .05], [0, -.5, 1.1, .05], [-.525, 0, .05, 1.0], [.525, 0, .05, 1.0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .04), wdm); m.position.set(.85 + x, 1.52 + y, 3.735); s.add(m); }
    this.bfReset();
  }
  mirrorHook(before, after) { const o = this.mirror.onBeforeRender; this.mirror.onBeforeRender = (r, s, c) => { if (!this.mirOn) return; before(); o.call(this.mirror, r, s, c); after(); }; }
  mirrorRes(q) { this.mirror.getRenderTarget().setSize(...[[256, 243], [384, 365], [640, 608]][q]); }
  /* dünya <-> ev içi yerel koordinat (yalnız kayma ve yarım tur dönme) */
  toLocal(p) { const x = p.x - this.at.x, z = p.z - this.at.z, k = this.rot ? -1 : 1; p.set(x * k, p.y - this.at.y, z * k); return p; }
  toWorld(p) { const k = this.rot ? -1 : 1; p.set(p.x * k + this.at.x, p.y + this.at.y, p.z * k + this.at.z); return p; }
  yerles(E) { this.id = E.id; this.at.copy(E.at); this.rot = E.r; this.scene.position.copy(this.at); this.scene.rotation.y = this.rot; this.scene.updateMatrixWorld(true); this.camW = this.cam3.map((b) => b.clone().applyMatrix4(this.scene.matrixWorld)); this.kapi = this.toWorld(V(3.475, 0, 7.05)); return this; }
  pencere(fr) { return this.camW.some((b) => fr.intersectsBox(b)); }
  dispose() { const T = new Set(); this.scene.traverse((o) => { if (o.isMesh && o.geometry) T.add(o.geometry); if (o.isLight && o.dispose) o.dispose(); }); for (const g of T) g.dispose(); this.mirror.dispose(); }
  setDoor(o) { if (o === this.open) return false; this.open = o; const i = this.col.indexOf(this.doorBox); if (o && i >= 0) this.col.splice(i, 1, this.leafBox); if (!o && i < 0) this.col.splice(this.col.indexOf(this.leafBox), 1, this.doorBox); return true; }
  bfReset() { this.step = 0; this.cook = this.fr = this.fl = this.eat = 0; this.ek = -1; this.scene.add(this.pan, this.plate); this.pan.position.copy(this.panHome); this.pan.rotation.set(0, .5, 0); this.plate.position.copy(this.plateHome); this.plate.rotation.set(0, 0, 0); this.fire.visible = false; if (this.food) this.food.removeFromParent(); this.food = null; }
  mkFood(st) { const f = buildToast('beyaz', ['kasar', 'sucuk'], st); f.scale.setScalar(1.05); f.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return f; }

  /* g: {take, put, puff, sfx, msg, done} — yakındaki işlemler */
  spots(g, S, phase) {
    const o = [], P = (x, y, z, r, l, f, t) => o.push({ p: V(x, y, z), r, l, f, t }), s = this.step, H = this, stove = [6.4, .95, .4];
    if (this.tur) return o; if (phase === 'evening') P(1.2, .5, 2.2, 2.0, 'Uyu', g.sleep, 'bed');
    if (!this.open) P(3.48, 1.1, 7, 1.7, 'Kapıyı aç', g.exit, 'door');
    if (!S.bf && phase !== 'evening') {
      if (s === 0 && g.bos()) P(...this.panHome.toArray(), 1.7, 'Tavayı al', () => { H.step = .5; g.take(H.pan, { p: [.13, -.2, -.66], r: [.3, .5, 0] }); H.step = 1; }, 'food');
      if (s === 1) P(...stove, 1.7, 'Ocağa koy', () => { H.step = 1.5; g.put(H.pan, H.panStove, .5, () => { H.pan.rotation.set(0, -.35, 0); H.fire.visible = true; H.step = 2; g.sfx('clack'); }); }, 'food');
      if (s === 2 && g.bos()) P(4.5, 1.2, .7, 1.8, 'Tost malzemesini al', () => { H.step = 2.5; H.fr = 1.2; g.sfx('door'); H.food = H.mkFood('raw'); H.food.position.set(4.5, 1.2, .5); H.scene.add(H.food); g.take(H.food, { p: [.15, -.17, -.44], r: [.35, .4, 0] }); H.step = 3; }, 'food');
      if (s === 3) P(...stove, 1.7, 'Tavaya koy', () => { H.step = 3.5; g.put(H.food, H.panStove.clone().add(V(0, .004, 0)), .55, () => { H.cook = 4; H.step = 4; g.sfx('hiss'); }); }, 'food');
      if (s === 5) P(...stove, 1.7, 'Ters çevir', () => { H.step = 5.5; H.flip = 0; g.sfx('hiss'); }, 'food');
      if (s === 7) P(...stove, 1.7, 'Tabağa al', () => { H.step = 7.5; H.fire.visible = false; g.put(H.food, H.plateHome.clone().add(V(0, .01, 0)), .6, () => { H.plate.attach(H.food); g.sfx('clack'); H.step = 8; g.take(H.plate, { p: [.13, -.22, -.5], r: [.25, 0, 0] }); }, true); }, 'food');
      if (s === 8) P(this.table.x, .8, this.table.z, 1.7, 'Masaya koy ve ye', () => { H.step = 8.5; g.put(H.plate, H.table, .55, () => { H.step = 9; H.eat = 0; g.sfx('clack'); }); }, 'food');
    }
    return o;
  }
  target(k) { if (k === 'food') { const s = Math.floor(this.step); return s === 0 ? this.panHome : s === 2 ? V(4.5, 1.3, .7) : s >= 8 ? this.table : this.panStove; } return { mirror: V(.85, 1.55, 3.75), door: V(3.48, 1.3, 6.98), bed: V(1.2, .8, 2.2) }[k]; }
  swing(dt) { const r = this.door.rotation, h = this.open ? 1.85 : 0; this.dv = this.dv || 0; for (let n = Math.ceil(dt / .017), i = 0; i < n; i++) { const q = dt / n; this.dv += ((h - r.y) * 34 - this.dv * (this.open ? 7.4 : 10.5)) * q; r.y += this.dv * q; if (r.y < 0) { r.y = 0; this.dv *= -.18; } } if (Math.abs(h - r.y) < .003 && Math.abs(this.dv) < .02) { r.y = h; this.dv = 0; } } // ağır kanat: hızlanır, hafif geri esner, kapanırken kasaya oturur
  update(dt, g) {
    this.t += dt; const ez = (k) => k * k * (3 - 2 * k), s = this.step;
    if (this.fr > 0) this.fr -= dt; const fa = this.fac ? 1 : Math.max(0, Math.min(1, this.fr * 2, 1)); this.fdoor.rotation.y += (-fa * 1.5 - this.fdoor.rotation.y) * Math.min(1, dt * 7); this.swing(dt);
    if (this.fire.visible) { this.fire.scale.setScalar(1 + Math.sin(this.t * 31) * .03); this.fire.material.opacity = .75 + Math.sin(this.t * 23) * .12; }
    if (s === 4 || s === 6) { this.cook -= dt; if (Math.random() < dt * 9) g.puff(6.34 + (Math.random() - .5) * .12, 1.0, .42 + (Math.random() - .5) * .12, 0xffffff, .13, 1.4, .3); if (this.cook <= 0) { this.step++; g.sfx('ready'); } }
    if (s === 5 || s === 7) if (Math.random() < dt * 5) g.puff(6.34, 1.0, .42, 0xffffff, .12, 1.2, .3);
    if (s === 5.5) { this.flip += dt / .75; const k = Math.min(1, this.flip); this.food.position.y = this.panStove.y + .004 + Math.sin(k * Math.PI) * .3; this.food.rotation.x = ez(k) * Math.PI * 2 * .5; this.pan.rotation.x = -Math.sin(k * Math.PI) * .22; if (k > .5 && !this.fl) { this.fl = 1; const f = this.mkFood('ready'); f.position.copy(this.food.position); const h = f.userData.h * 1.05; const w = new THREE.Group(); f.position.set(0, -h, 0); w.add(f); f.rotation.x = 0; this.food.removeFromParent(); const q = new THREE.Group(); f.position.set(0, 0, 0); q.add(f); q.rotation.x = Math.PI; this.food = q; this.fh = h; this.scene.add(q); this.food.position.copy(this.panStove); } if (this.fl) { this.food.rotation.x = ez(k) * Math.PI; this.food.position.set(this.panStove.x, this.panStove.y + .004 + this.fh * ez(k) + Math.sin(k * Math.PI) * .3, this.panStove.z); } if (k >= 1) { this.fl = 0; this.pan.rotation.x = 0; const f = this.mkFood('ready'); f.position.copy(this.panStove).y += .004; this.food.removeFromParent(); this.food = f; this.scene.add(f); this.step = 6; this.cook = 3; g.sfx('hiss'); } }
    if (s === 9) { this.eat += dt; const k = Math.floor(this.eat / .7); if (k !== this.ek) { this.ek = k; g.sfx('bread'); this.food.scale.setScalar(Math.max(.001, 1.05 - k * .26)); } if (this.eat > 2.9) { this.food.removeFromParent(); this.food = null; this.step = 10; g.done(); } }
  }
}
