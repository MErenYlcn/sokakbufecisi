/* Geometri toplayıcı: aynı malzemeli parçaları tek ağda birleştirir (az çizim çağrısı) */
import * as THREE from 'three';
import { kirli, islak } from './gorunum.js';

const TL = new THREE.TextureLoader();
export const TEX = {};
const V = (s) => s; // sürüm eki gerekirse buradan
export function loadTextures(aniso, onStep) {
  const N = ['asphalt', 'paver', 'cobble', 'plaster', 'brick', 'stone', 'concrete', 'roof', 'wood', 'tile', 'grass', 'bark', 'leaf', 'win', 'kaucuk', 'ot', 'hali_a'];
  const NN = ['asphalt_n', 'paver_n', 'cobble_n', 'plaster_n', 'brick_n', 'stone_n', 'roof_n', 'wood_n', 'tile_n', 'bark_n', 'water_n', 'grass_n'];
  const one = (n, srgb) => TL.loadAsync(V('assets/tex/' + n + '.webp')).then((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; onStep && onStep();
  });
  return Promise.all([...N.map((n) => one(n, true)), ...NN.map((n) => one(n, false)), one('win_e', true), one('raf', true)]);
}
export const TEXTURE_COUNT = 31;

export const SCALE = { asphalt: 4, paver: 2, cobble: 2.4, plaster: 3, brick: 2, stone: 3, concrete: 3, roof: 2, wood: 1, tile: .8, grass: 3, bark: 1, dama: 1.6, fayans: .6, karo: .9, mermer: 1.3, sva: 3, kaucuk: 1.4, haliA: 2.6 };
const TONE = { wood: new THREE.Color(.8, .92, 1.12), brick: new THREE.Color(1.0, 1.12, 1.2), roof: new THREE.Color(.84, .9, .98), asphalt: 0xf0f0f2 }; // dokuların fazla sıcak tonunu dengeler
export const MAT = {};
export function makeMaterials() {
  const S = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .9, metalness: 0 }, o));
  const tx = (n, ns, r) => S({ map: TEX[n], color: TONE[n] || 0xffffff, normalMap: TEX[n + '_n'] || null, normalScale: new THREE.Vector2(ns || 1, ns || 1), roughness: r || .9 });
  Object.assign(MAT, {
    asphalt: tx('asphalt', .8, .93), paver: tx('paver', 1, .85), cobble: tx('cobble', 1, .8), plaster: tx('plaster', .5, .95), brick: tx('brick', 1, .92),
    stone: tx('stone', .9, .88), concrete: tx('concrete', 1, .92), roof: tx('roof', 1, .8), wood: tx('wood', .7, .72), tile: tx('tile', .6, .28), grass: tx('grass', 1, 1), bark: tx('bark', 1, .95),
    win: S({ map: TEX.win, emissiveMap: TEX.win_e, emissive: 0xffffff, emissiveIntensity: 0, roughness: .12, metalness: .15, envMapIntensity: 1.5 }),
    paint: S({ roughness: .55 }), flat: S({ roughness: .85 }), metal: S({ roughness: .35, metalness: .85 }), iron: S({ roughness: .6, metalness: .5 }),
    lamp: S({ emissive: 0xffd9a0, emissiveIntensity: 0, roughness: .4 }), lit: S({ emissive: 0xfff0d8, emissiveIntensity: .35, roughness: .8 }),
    glass: S({ color: 0xbfd4d8, transparent: true, opacity: .2, roughness: .04, metalness: 0, envMapIntensity: 1.8, depthWrite: false }),
    cloth: S({ roughness: .8, side: THREE.DoubleSide }),
  });
  { const t = canvasTex(512, 512, (c) => { const R = rng(21); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#74403a' : '#cbbfa8'; c.fillRect(i * 128, j * 128, 128, 128); c.fillStyle = `rgba(0,0,0,${R.r(0, .14)})`; c.fillRect(i * 128, j * 128, 128, 128); for (let k = 0; k < 40; k++) { c.fillStyle = R() < .5 ? 'rgba(255,240,215,.05)' : 'rgba(30,18,10,.07)'; c.beginPath(); c.ellipse(i * 128 + R.r(8, 120), j * 128 + R.r(8, 120), R.r(2, 16), R.r(1, 7), R() * 3, 0, 7); c.fill(); } c.strokeStyle = '#4a4036'; c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128); } }, { repeat: true }); t.anisotropy = 8; MAT.dama = islak(S({ map: t, roughness: .42 }), .5, 1); } // eskimiş dama zemin
  MAT.ev = kirli(S({ normalMap: TEX.plaster_n || null, normalScale: new THREE.Vector2(.3, .3), roughness: .92 }), .12); MAT.yaprak = new THREE.MeshStandardMaterial({ map: TEX.leaf, color: 0xf4eef4, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .8, emissive: 0xb0b89a, emissiveMap: TEX.leaf, emissiveIntensity: .07 });
  MAT.kaucuk = S({ map: TEX.kaucuk, roughness: .96 }); MAT.haliA = S({ map: TEX.hali_a, roughness: 1 }); MAT.ot = S({ map: TEX.ot, alphaTest: .38, side: THREE.DoubleSide, roughness: .95 });
  MAT.ot.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal); nonPerturbedNormal = normal;'); }; // arka yüz kararmasın
  MAT.sva = kirli(tx('plaster', .4, .92), .55); // iç duvar sıvası
  /* dükkân içleri: beyaz fayans, büyük karo, mermer, ateş */
  { const kare = (n, bg, der, N) => canvasTex(512, 512, (c) => { const R = rng(n * 7), s = 512 / n; c.fillStyle = der; c.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = Math.round(R.r(-N, N)); c.fillStyle = `rgb(${bg + v},${bg + v},${bg - 3 + v})`; c.fillRect(i * s + 1.6, j * s + 1.6, s - 3.2, s - 3.2); const q = c.createLinearGradient(i * s, j * s, i * s + s, j * s + s); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(60,60,50,.07)'); c.fillStyle = q; c.fillRect(i * s + 1.6, j * s + 1.6, s - 3.2, s - 3.2); } }, { repeat: 1 });
    MAT.fayans = S({ map: kare(4, 244, '#a9a69c', 4), roughness: .16, envMapIntensity: .7 }); MAT.karo = S({ map: kare(2, 232, '#8f897c', 7), roughness: .3, envMapIntensity: .6 });
    MAT.mermer = S({ roughness: .2, envMapIntensity: .7, map: canvasTex(512, 512, (c) => { const R = rng(19); c.fillStyle = '#efece4'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { c.strokeStyle = `rgba(${R() < .3 ? '150,128,96' : '112,112,116'},${R.r(.05, .26)})`; c.lineWidth = R.r(.6, 5); let x = R.r(-40, 540), y = R.r(-40, 540); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { x += R.r(10, 60); y += R.r(-16, 44); c.lineTo(x, y); } c.stroke(); } }, { repeat: 1 }) }); MAT.kor = new THREE.MeshBasicMaterial({ vertexColors: true }); }
  islak(MAT.asphalt, 1); islak(MAT.paver, .8); islak(MAT.cobble, .8); kirli(MAT.grass, .42); kirli(MAT.kaucuk, .35); kirli(MAT.plaster, .5); kirli(MAT.brick, .6); kirli(MAT.stone, .7); kirli(MAT.concrete, .7); kirli(MAT.tile, .5); kirli(MAT.roof, .5); kirli(MAT.wood, .4, .36); kirli(MAT.cloth, .4); kirli(MAT.paint, .32);
  return MAT;
}

const _v = new THREE.Vector3(), _c = new THREE.Color(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
const srgb = new Map();
function C(c) { if (c && c.isColor) return c; let k = srgb.get(c); if (!k) { k = new THREE.Color(c === undefined ? 0xffffff : c); srgb.set(c, k); } return k; }

export class Batch {
  constructor(chunk = 26, alias = {}) { this.b = new Map(); this.inc = null; this.ds = 0; this.chunk = chunk; this.M = null; this.alias = alias; } // alias: benzer malzemeleri tek ağda toplar
  _g(mat, x, z) { mat = this.alias[mat] || mat;
    const D = this.inc && mat === 'cloth' ? this.ds : 0, H = D ? 30 : this.chunk, X = Math.floor(x / H), Z = Math.floor(z / H), k = mat + (this.zone || '') + '|' + X + '|' + Z + '|' + D; let g = this.b.get(k);
    if (!g) { g = { mat, D, X: (X + .5) * H, Z: (Z + .5) * H, z: this.zone, p: [], n: [], u: [], c: [], i: [] }; this.b.set(k, g); } return g;
  }
  /* yerel çerçeve: rot (0..3) çeyrek dönüş, ox/oy/oz konum */
  frame(rot, ox, oy, oz) { this.f = [rot & 3, ox, oy, oz]; return this; }
  _t(x, y, z) { const f = this.f; if (!f) return [x, y, z]; const r = f[0]; const a = r === 0 ? [x, z] : r === 1 ? [z, -x] : r === 2 ? [-x, -z] : [-z, x]; return [a[0] + f[1], y + f[2], a[1] + f[3]]; }
  quad(mat, P, uv, col, ref) { // P: 4 yerel köşe (saat yönü tersine), uv: 4x2
    const W = P.map((p) => this._t(p[0], p[1], p[2])); const g = this._g(mat, ref ? ref[0] : W[0][0], ref ? ref[1] : W[0][2]); const o = g.p.length / 3; col = C(col);
    const ax = W[1][0] - W[0][0], ay = W[1][1] - W[0][1], az = W[1][2] - W[0][2], bx = W[3][0] - W[0][0], by = W[3][1] - W[0][1], bz = W[3][2] - W[0][2];
    _n.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx).normalize();
    for (let i = 0; i < 4; i++) { g.p.push(...W[i]); g.n.push(_n.x, _n.y, _n.z); g.c.push(col.r, col.g, col.b); g.u.push(uv[i][0], uv[i][1]); }
    g.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  /* yerel kutu; skip: atlanacak yüzler ('d' alt, 'u' üst, 'b' arka) */
  box(mat, x0, y0, z0, x1, y1, z1, col, skip = '') {
    const s = SCALE[mat] || 1; const F = []; if (this.inc) { const [, m, b] = [x1 - x0, y1 - y0, z1 - z0].map(Math.abs).sort((p, q) => p - q); this.ds = b < .25 || (m < .09 && b < 1.2) ? 1 : b < .6 ? 2 : 0; }
    if (!skip.includes('f')) F.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0]);
    if (!skip.includes('b')) F.push([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0]);
    if (!skip.includes('r')) F.push([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1]);
    if (!skip.includes('l')) F.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 1]);
    if (!skip.includes('u')) F.push([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 2]);
    if (!skip.includes('d')) F.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 2]);
    const o = this.f ? this.f[1] * .37 + this.f[3] * .61 : 0;
    for (const f of F) { const k = f[4]; this.quad(mat, f.slice(0, 4), f.slice(0, 4).map((p) => k === 0 ? [(p[0] + o) / s, p[1] / s] : k === 1 ? [(p[2] + o) / s, p[1] / s] : [(p[0] + o) / s, p[2] / s]), col, this._t(x0, 0, z0).filter((_, i) => i !== 1)); } this.ds = 0;
  }
  geo(mat, geom, m, col) { // hazır geometri ekle (m: yerel matris)
    if (!geom.index) { const n = geom.attributes.position.count, a = []; for (let i = 0; i < n; i++) a.push(i); geom.setIndex(a); }
    const P = geom.attributes.position, N = geom.attributes.normal, U = geom.attributes.uv, CC = geom.attributes.color; m = m || new THREE.Matrix4(); _nm.getNormalMatrix(m); col = C(col);
    if (!geom.boundingSphere) geom.computeBoundingSphere(); if (this.inc) { const b = geom.boundingSphere; _v.copy(b.center).applyMatrix4(m); const r = b.radius * m.getMaxScaleOnAxis(); this.ds = r < .16 ? 1 : r < .42 ? 2 : 0; } else _v.set(0, 0, 0).applyMatrix4(m); const w = this._t(_v.x, _v.y, _v.z); const g = this._g(mat, w[0], w[2]); this.ds = 0; const o = g.p.length / 3; const f = this.f; const z = f ? this._t(0, 0, 0) : [0, 0, 0];
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(m); g.p.push(...this._t(_v.x, _v.y, _v.z));
      _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); const q = this._t(_n.x, _n.y, _n.z); g.n.push(q[0] - z[0], q[1] - z[1], q[2] - z[2]);
      g.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); if (CC) g.c.push(CC.getX(i) * col.r, CC.getY(i) * col.g, CC.getZ(i) * col.b); else g.c.push(col.r, col.g, col.b);
    }
    for (let i = 0; i < geom.index.count; i++) g.i.push(geom.index.getX(i) + o);
  }
  cyl(mat, x, y0, y1, z, r0, r1, col, seg = 10) { const h = y1 - y0; const g = new THREE.CylinderGeometry(r1, r0, h, seg); this.geo(mat, g, new THREE.Matrix4().makeTranslation(x, (y0 + y1) / 2, z), col); }
  flush(parent, mats = MAT, noCast = {}) {
    for (const g of this.b.values()) {
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3));
      G.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); G.setIndex(g.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(g.i, 1) : new THREE.Uint16BufferAttribute(g.i, 1));
      const m = new THREE.Mesh(G, mats[g.mat]); m.castShadow = !noCast[g.mat]; m.receiveShadow = true; m.matrixAutoUpdate = false; if (g.D) this.inc.push({ m, D: g.D, x: g.X, z: g.Z }); (g.z && this.zones ? this.zones[g.z] : parent).add(m);
    }
    this.b.clear(); this.f = null;
  }
}

export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t;
}
export function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; f.r = (a, b) => a + f() * (b - a); f.p = (a) => a[Math.floor(f() * a.length)]; return f; }

/* yuvar: az üçgenli ama yumuşak gölgeli küre. yumak: yaprak dokulu dallardan küçük çalı */
export const yuvar = (r, d = 0) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); return g; };
let yS = 1; export function yumak(r, n = 7) { const q = () => (yS = yS * 16807 % 2147483647) / 2147483647, P = [], N = [], U = [], o = new THREE.Object3D(), v = new THREE.Vector3(); for (let i = 0; i < n; i++) { o.position.set((q() - .5) * r, (q() - .3) * r, (q() - .5) * r); v.set(o.position.x + (q() - .5) * r, o.position.y + (q() - .1) * r, o.position.z + (q() - .5) * r); o.lookAt(v.multiplyScalar(3)); o.rotateZ(q() * 6.3); o.updateMatrix(); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((x - .5) * r * 2.3, (y - .5) * r * 2.3, 0).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); U.push(x, y); v.y += r * .6; v.normalize(); N.push(v.x, v.y, v.z); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }

/* cicek: beş taçyapraklı küçük çiçek, iki yüzlü */
const cG = {}; export const cicek = (r) => { if (cG[r]) return cG[r].clone(); const P = [], N = [], C = [], U = []; const uc = (a, b, c, k) => { for (const s of [1, -1]) for (const [p, q] of s > 0 ? [[a, k[0]], [b, k[1]], [c, k[2]]] : [[a, k[0]], [c, k[2]], [b, k[1]]]) { P.push(p[0] * r, p[1] * r, p[2] * r); const l = Math.hypot(p[0] * .5, 1, p[2] * .5); N.push(p[0] * .5 / l, 1 / l, p[2] * .5 / l); C.push(...q); U.push(0, 0); } }; for (let i = 0; i < 5; i++) { const a = i * 1.2566, f = (d, y, t) => [Math.cos(a + t) * d, y, Math.sin(a + t) * d], O = [0, 0, 0], d = [.62, .5, .45], w = [1.06, 1.04, 1.04]; uc(O, f(.75, .3, .5), f(1, .2, 0), [d, w, w]); uc(O, f(1, .2, 0), f(.75, .3, -.5), [d, w, w]); } for (let i = 0; i < 4; i++) { const a = i * 1.571; uc([0, .3, 0], [Math.cos(a + 1.571) * .24, .1, Math.sin(a + 1.571) * .24], [Math.cos(a) * .24, .1, Math.sin(a) * .24], [[1.3, 1.1, .4], [1, .7, .2], [1, .7, .2]]); } const g = new THREE.BufferGeometry(); for (const [k, A, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(A, n)); cG[r] = g; return g.clone(); };
