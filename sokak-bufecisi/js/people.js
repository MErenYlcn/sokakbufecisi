/* Karakterler: iskeletli modeller + kodla üretilen yürüme, bekleme, oturma, taşıma hareketleri */
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { clone } from '../vendor/SkeletonUtils.js';

export const KINDS = ['usta', 'teyze', 'ogrenci', 'taksici', 'esnaf', 'abla', 'dede', 'isci', 'isadami', 'kadin', 'kiz', 'genc', 'hanim', 'emekli', 'sarisin', 'kurye'];
const SRC = {}, wait = {};
const loader = new GLTFLoader(); loader.register((p) => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'img' }; }); // blob: isteği kısıtlı sayfalarda da çalışsın diye <img> ile yükle
/* telefonda kaplamalar yarı boya iner (yüz ve saç hariç), bellek dörtte bire düşer */
const KUCUK = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
async function kucult(s) { const T = new Set(); s.traverse((m) => { if (m.isMesh) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) { const t = m.material[k]; if (t && !(k === 'map' && /head|hair/.test(m.material.name))) T.add(t); } }); await Promise.all([...T].map(async (t) => { const i = t.image; if (!i || i.width < 512) return; try { const b = await createImageBitmap(i, { resizeWidth: i.width >> 1, resizeHeight: i.height >> 1, resizeQuality: 'high', premultiplyAlpha: 'none' }); t.source = new THREE.Source(b); t.needsUpdate = true; i.close && i.close(); } catch (e) { /* özgün boyda kalır */ } })); }
export function loadChar(k) {
  if (!wait[k]) wait[k] = loader.loadAsync('assets/chars/' + k + '.glb').then(async (g) => {
    const s = g.scene; s.updateMatrixWorld(true); if (KUCUK) await kucult(s);
    s.traverse((m) => { if (m.isMesh) { const M = m.material; M.envMapIntensity = M.name === 'eyes' ? 1.6 : .9; if (M.name === 'hair') M.envMapIntensity = .6; if (M.name === 'hair' || M.name === 'mous' || M.name === 'lash') M.alphaToCoverage = true; } });
    SRC[k] = s; return s;
  });
  return wait[k];
}
/* uzaktaki karakterler için sadeleştirilmiş üçgen listeleri (assets/chars/lod.bin) */
export async function loadLod() {
  const b = await (await fetch('assets/chars/lod.bin')).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  await Promise.all(KINDS.map(loadChar));
  for (const k of KINDS) { let i = 0; SRC[k].traverse((m) => { if (!m.isMesh) return; const e = H.m[k][i++]; m.geometry.userData.lod = [m.geometry, ...e.map(([o, c]) => { const g = new THREE.BufferGeometry(); for (const a in m.geometry.attributes) g.setAttribute(a, m.geometry.attributes[a]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, H.o + o * 2, c), 1)); g.boundingSphere = m.geometry.boundingSphere; return g; })]; }); }
}
export const ready = (k) => !!SRC[k];

const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), DOWN = V(0, -1, 0);
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), q1 = Q(), q2 = Q(), q3 = Q(), e1 = new THREE.Euler();
const lerp = THREE.MathUtils.lerp, sin = Math.sin, cos = Math.cos;

const cap = {}; // paylaşılan aksesuar malzemeleri
const cm = (n, o) => cap[n] || (cap[n] = new THREE.MeshStandardMaterial(o));

export class Person {
  constructor(kind, o = {}) {
    this.kind = kind; this.g = new THREE.Group(); const s = clone(SRC[kind]); this.g.add(s); this.s = s; this.x = SRC[kind].userData;
    this.b = {}; this.meshes = []; s.traverse((n) => { if (n.isBone) this.b[n.name] = n; if (n.isMesh) { n.castShadow = o.cast !== false; n.receiveShadow = true; n.frustumCulled = false; this.meshes.push(n); } });
    if (o.tint) for (const m of this.meshes) { const c = o.tint[m.material.name]; if (c) { m.material = m.material.clone(); m.material.color.set(c); } }
    this.scale = o.scale || 1; s.scale.setScalar(this.scale);
    this.t = Math.random() * 50; this.ph = Math.random() * 6; this.speed = 0; this.mood = 0; this.mode = 'stand'; this.look = null; this.talk = 0; this.wave = 0; this.carry = null; this.blink = 2; this.act = 0; this.ry = 0;
    // bağlama yönleri
    const B = this.b, P = (n) => B[n].position, d = (a) => a.clone().normalize(); this.bind = {};
    for (const S of ['L', 'R']) { const hand = d(P('Fing' + S)), th = d(P('Thumb' + S)); this.bind[S] = { arm: d(P('Fore' + S)), fore: d(P('Hand' + S)), hand, thigh: d(P('Shin' + S)), shin: d(P('Foot' + S)), palm: V().crossVectors(hand, th).normalize().multiplyScalar(S === 'L' ? 1 : -1), curl: null }; this.bind[S].curl = V().crossVectors(this.bind[S].hand, this.bind[S].palm).normalize(); }
    this.hipY = P('Hips').y; this.legLen = P('ShinL').length() + P('FootL').length();
    this.box = new THREE.Sphere(V(), 1.3);
  }
  /* birinci şahıs: baş ve kollar çizilmez, gölgede ve aynada görünmeye devam eder */
  fpSetup() {
    const U = (this.fpU = { value: 0 }), HB = /^(Neck|Head|Jaw|Eye|Lid|Arm|Fore|Hand|Fing|Tip|Thumb)/; this.fpHide = [];
    this.g.traverse((m) => { if (!m.isMesh) return; const n = m.material.name; if (!m.isSkinnedMesh || /^(head|hair|mous|eyes|lash)$/.test(n)) { m.material = m.material.clone(); this.fpHide.push(m.material); return; }
      const g = m.geometry, I = g.attributes.skinIndex, W = g.attributes.skinWeight, a = new Float32Array(I.count), B = m.skeleton.bones.map((b) => HB.test(b.name)); for (let i = 0; i < I.count; i++) for (let k = 0; k < 4; k++) if (B[I.getComponent(i, k)]) a[i] += W.getComponent(i, k); const A = new THREE.BufferAttribute(a, 1); g.setAttribute('aHide', A); for (const l of g.userData.lod || []) l.setAttribute('aHide', A);
      m.material = m.material.clone(); m.material.onBeforeCompile = (s) => { s.uniforms.uFP = U; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHide; varying float vHide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHide = aHide;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFP; varying float vHide;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (uFP > 1.5 || uFP > .5 && vHide > .3) discard;'); }; m.material.customProgramCacheKey = () => 'fp'; });
    return this;
  }
  fp(on) { this.fpU.value = on ? this.tam ? 2 : 1 : 0; for (const m of this.fpHide) { m.colorWrite = !on; m.depthWrite = !on; } }
  lod(n) { if (this.L === n) return; this.L = n; for (const m of this.meshes) { const l = (m.L0 || (m.L0 = m.geometry)).userData.lod; if (l) m.geometry = l[n]; } }
  head(out) { return this.b.Head.getWorldPosition(out).add(v1.set(0, .18, 0)); }
  attach(bone, obj) { this.b[bone].add(obj); return obj; }
  hat(type) {
    const h = this.b.Head, X = this.x, c = V(0, 0, 0), hw = { x: 0, y: 0, z: 0 }; h.updateWorldMatrix(true, false);
    // baş kemiği bağlama uzayında: dünya konumunu biriktir
    let p = V(); let n = h; while (n && n.isBone) { p.add(n.position); n = n.parent; }
    const mn = X.headMin, mx = X.headMax, w = (mx[0] - mn[0]) / 2, cz = (mn[2] + mx[2]) / 2 - p.z - .012, top = X.crown[1] - p.y, g = new THREE.Group(), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; }; const L = (mx[2] - mn[2]) / 2 * .93, r = .098;
    if (type === 'asci') { const m = cm('asci', { color: 0xf6f3ec, roughness: .9 }); add(new THREE.CylinderGeometry(r * 1.02, r * .99, .075, 28, 1, true), Object.assign(m, { side: THREE.DoubleSide }), 0, top - .055, cz).scale.z = L / r; const t = add(new THREE.SphereGeometry(r * 1.13, 28, 12, 0, 6.3, 0, 1.75), m, 0, top - .02, cz - .004); t.scale.set(1, .42, L / r); const b = add(new THREE.CylinderGeometry(r * 1.03, r * 1.0, .016, 28, 1, true), cm('serit', { color: 0xb3262a, roughness: .8, side: THREE.DoubleSide }), 0, top - .082, cz); b.scale.z = L / r; }
    if (type === 'kasket') { const m = cm('kasket', { color: 0x4a4640, roughness: 1, side: THREE.DoubleSide }); const t = add(new THREE.SphereGeometry(r * 1.17, 28, 14, 0, 6.3, 0, 1.6), m, 0, top - .062, cz + .012); t.scale.set(1, .74, L / r * 1.02); t.rotation.x = .10; const s = add(new THREE.CylinderGeometry(r * .92, r * 1.02, .012, 24, 1, false, -1.05, 2.1), m, 0, top - .068, cz + L * .52); s.rotation.x = .26; s.scale.z = 1.15; }
    if (type === 'baret') { const m = cm('baret', { color: 0xf0b414, roughness: .35 }); const t = add(new THREE.SphereGeometry(r * 1.2, 28, 14, 0, 6.3, 0, 1.6), m, 0, top - .075, cz); t.scale.set(1, .98, L / r * 1.02); const s = add(new THREE.CylinderGeometry(r * 1.32, r * 1.36, .012, 30), m, 0, top - .078, cz + .02); s.scale.z = 1.22; const k = add(new THREE.BoxGeometry(.03, .02, .22), m, 0, top + .045, cz); }
    h.add(g); return this;
  }
  bag(col) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: .9 }), a = (w, h, d, y, z) => { const q = new THREE.Mesh(new THREE.CapsuleGeometry(w / 2, h, 6, 14), m); q.scale.z = d / w; q.position.set(0, y, z); q.castShadow = true; g.add(q); }; a(.29, .20, .17, .02, -.185); a(.2, .08, .1, -.06, -.27); this.b.Chest.add(g); this.canta = g; return this; }
  /* takım atkısı: boyunda halka, önde iki ucu */
  atki(a, b) { const g = new THREE.Group(), m = [a, b].map((c) => cm('atki' + c, { color: c, roughness: 1 })), n = this.b.Neck.position; const h = new THREE.Mesh(new THREE.TorusGeometry(.072, .025, 8, 22).rotateX(Math.PI / 2), m[0]); h.scale.set(1.08, 1.15, 1.12); h.position.y = .012; g.add(h); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(.052, .052, .013), m[i % 2]); q.position.set(s * .04, -.035 - i * .05, .098 + i * .011); q.rotation.set(-.2, 0, s * .1); g.add(q); } g.position.copy(n); this.b.Chest.add(g); this.atk = g; return this; }
  /* sağ elde tutulan yiyecek */
  elde(o) { if (this.elO) this.elO.removeFromParent(); this.elO = o; if (o) { o.traverse((m) => { m.castShadow = false; }); this.g.add(o); } }

  _arm(S, u, f, twist = 0) { // u: üst kol yönü, f: ön kol yönü (göğüs uzayı)
    const b = this.b, B = this.bind[S]; q1.setFromUnitVectors(B.arm, v1.copy(u).normalize()); b['Arm' + S].quaternion.copy(q1);
    q2.setFromUnitVectors(B.fore, v2.copy(f).normalize()); if (twist) q2.premultiply(q3.setFromAxisAngle(v2, twist)); b['Fore' + S].quaternion.copy(q1.invert().multiply(q2));
  }
  _fing(S, c, t = .3) { const B = this.bind[S], b = this.b; b['Fing' + S].quaternion.setFromAxisAngle(B.curl, c); b['Tip' + S].quaternion.setFromAxisAngle(B.curl, c * 1.25); b['Thumb' + S].quaternion.setFromAxisAngle(B.curl, t * .5); }
  _leg(S, a, k, foot, side = 0) { // a: kalça açısı (+ ileri), k: diz, foot: ayak eğimi
    const b = this.b, B = this.bind[S], s = S === 'L' ? 1 : -1; v1.set(B.thigh.x * .28 + side * s, -1, 0).normalize(); v1.applyAxisAngle(X, -a); q1.setFromUnitVectors(B.thigh, v1); b['Thigh' + S].quaternion.copy(q1);
    v2.set(B.shin.x * .1 + side * s * .3, -1, 0).normalize().applyAxisAngle(X, -a + k); q2.setFromUnitVectors(B.shin, v2); b['Shin' + S].quaternion.copy(q1.invert().multiply(q2)); q3.setFromAxisAngle(X, foot); b['Foot' + S].quaternion.copy(q2.invert().multiply(q3)); b['Toe' + S].rotation.x = -Math.max(0, foot) * .7;
  }
  update(dt, cam) {
    this.t += dt; const b = this.b, t = this.t, sp = this.speed;
    if (cam) { this.box.center.set(this.g.position.x, this.g.position.y + .9, this.g.position.z); this.s.visible = cam.intersectsSphere(this.box); if (!this.s.visible) { this.ph += dt * (3.2 + sp * 2.4); return; } }
    const yum = (o, h, v) => (o === undefined ? h : o + (h - o) * (1 - Math.exp(-dt * v))); // adım boyu, koşu ve oturuş birden değil, yumuşayarak değişir
    const w = this.wS = yum(this.wS, Math.min(1, sp / 1.1), 9), run = this.rS = yum(this.rS, Math.max(0, Math.min(1, (sp - 2.2) / 2)), 6), ot = this.oS = yum(this.oS, this.mode === 'sit' ? 1 : 0, 6.5);
    let dy = this.g.rotation.y - (this.y0 === undefined ? this.g.rotation.y : this.y0); this.y0 = this.g.rotation.y; if (Math.abs(dy) > Math.PI) dy = 0; const yat = this.yS = yum(this.yS, Math.max(-1, Math.min(1, dy / Math.max(dt, .004) * .22)) * w, 5); // dönerken gövde içe yatar
    this.ph += dt * (sp > .05 ? 2.6 + sp * 2.25 : w > .06 ? 2.2 * w : 0) * (1 / this.scale); const p = this.ph, sit = this.mode === 'sit';
    // nefes ve ağırlık aktarma
    const br = sin(t * 1.5) * .012, sw = sin(t * .55 + this.scale * 7) * (1 - w);
    const amp = lerp(0, lerp(.42, .72, run), w), H = b.Hips;
    H.position.y = this.hipY + lerp(-w * lerp(.018, .045, run) + Math.abs(sin(p)) * w * lerp(.028, .06, run), -this.sitDrop(), ot); H.position.x = (sw * .018 + sin(p) * .012 * w) * (1 - ot);
    const dog = Math.sin(ot * Math.PI) * .42; H.rotation.set(run * .16 + w * .02, sin(p) * .10 * w, sw * .025 + cos(p) * .03 * w - yat * .07); // dog: otururken ve kalkarken öne eğilme
    b.Spine.rotation.set(.01 + br + run * .06 + dog + (this.mood < 0 ? .03 : 0), -sin(p) * .09 * w + yat * .1, -sw * .03 - yat * .05); b.Chest.rotation.set(br * 1.2 + (sit ? -.02 : 0), -sin(p) * .11 * w, -sw * .02);
    for (const S of ['L', 'R']) {
      const o = S === 'L' ? 0 : Math.PI, a = sin(p + o), c = cos(p + o); const hip = a * amp + w * .10, knee = w * (lerp(.12, .30, run) + Math.max(0, c) * lerp(.92, 1.45, run) * (a < .8 ? 1 : .8)); const foot = w * (a > .55 ? -(a - .55) * .6 : Math.max(0, -a - .25) * .75);
      const bend = Math.max(0, S === 'L' ? sw : -sw) * .10; this._leg(S, lerp(hip + bend * .5, 1.42, ot), lerp(knee + bend, 1.42 + (S === 'L' ? .12 : -.1), ot), foot * (1 - ot), lerp((1 - w) * .03, .10, ot));
    }
    // kollar
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? 1 : -1, o = S === 'L' ? Math.PI : 0, a = sin(p + o) * w; b['Clav' + S].rotation.set(0, 0, -s * .08 + br * s);
      let U = v3.set(s * .17, -1, -.03 + a * lerp(.42, .8, run)), F = V(s * .06, -1, .20 + Math.max(0, a) * .35 * w + a * .36 + run * 1.5), tw = s * .25, fc = .42 + run * .7;
      if (sit) { U.set(s * .22, -1, .28); F.set(-s * .18, -.28, 1); tw = 0; fc = .35; if (S === 'R' && this.drink) { const k = Math.max(0, sin(t * .5)) ** 3; U.set(s * .3, -1 + k * .4, .4 + k * .35); F.set(-s * (.2 + k * .3), -.2 + k * 1.5, 1 - k * .2); fc = .8; } }
      if (this.carry === 'bag' && S === 'R') { U.set(s * .16, -1, .02); F.set(s * .05, -1, .10); fc = 1.25; }
      if (this.carry === 'tray') { U.set(s * .22, -1, .10); F.set(-s * .12, -.05 + sin(p * 2) * .02 * w, 1); fc = .6; tw = s * -.9; }
      if (this.mode === 'cross') { U.set(s * .3, -1, .42); F.set(-s * 1.0, .10 + (S === 'L' ? .12 : 0), .52); fc = .5; tw = 0; }
      if (this.mode === 'phone' && S === 'R') { U.set(s * .2, -1, .4); F.set(-s * .3, .62, .9); fc = .85; }
      if (this.umb && this.umb.visible && S === 'L') { U.set(s * .2, -1, .3); F.set(-s * .12, 1, .55); fc = 1.3; }
      if (this.mode === 'saz') { const k = sin(t * 9) * .05; if (S === 'R') { U.set(s * .62, -1, -.02); F.set(-s * .95, -.12 + k, .95); fc = .8; } else { U.set(s * .62, -1, .3); F.set(s * (.42 + sin(t * 1.7) * .1), .28, .8); fc = 1; } }
      if (this.mode === 'hips') { U.set(s * .75, -1, -.18); F.set(-s * .72, -1, .38); fc = .7; }
      if (this.mode === 'work') { const k = sin(t * 5 + (S === 'L' ? 0 : 2)) * .09; U.set(s * .3, -1, .35 + k); F.set(-s * .25, -.22 + k, 1); fc = .7; }
      if (this.talk > 0 && S === 'R') { const k = Math.min(1, this.talk * 2), g = sin(t * 4.2) * .3 + sin(t * 2.7) * .25; U.lerp(v2.set(s * .28, -1, .28 + g * .2), k); F.lerp(v2.set(s * (.12 + g * .4), -.1 + g, 1).clone(), k); fc = .3; tw = s * -.6 * k; }
      if (this.wave > 0 && S === 'R') { const k = Math.min(1, this.wave * 3, (this.waveT || 1.6) - 0 > 0 ? this.wave * 3 : 0); U.lerp(v2.set(s * .85, -.25, .25), k); F.lerp(v2.set(s * (.35 + sin(t * 11) * .35), 1, .2).clone(), k); fc = .1; tw = 0; }
      if (this.give > 0 && S === 'R') { const k = Math.sin(Math.min(1, this.give) * Math.PI); U.lerp(v2.set(s * .15, -.7, .7), k); F.lerp(v2.set(-s * .1, .15, 1).clone(), k); }
      if (this.eat && S === 'R') { const q = Math.max(0, Math.sin(t * 1.3)), k = q * q * (3 - 2 * q); U.set(s * .25, -1, .5 + k * .3); F.set(-s * .42, .35 + k * 1.05, .7); fc = .9; }
      if (this.kac) { const k = sin(t * 13 + (S === 'L' ? 0 : 1.7)) * .22; U.set(s * .62, .42 + k * .4, .3); F.set(s * (.1 + k), 1, .22); fc = .05; tw = 0; }
      if (this.angry && S === 'L') { U.set(s * .4, -.8, .5); F.set(-s * .1, .8 + sin(t * 9) * .3, .8); fc = .6; }
      // duruş değişince kol yeni yerine sıçramaz: aradaki fark kısa sürede erir
      const K = (this.kol = this.kol || {})[S] = this.kol[S] || { u: new THREE.Vector3(), f: new THREE.Vector3(), du: new THREE.Vector3(), df: new THREE.Vector3(), a: null, tw, fc }, ak = `${this.mode}|${this.carry}|${!!this.eat}|${!!this.angry}|${!!this.kac}|${!!(this.umb && this.umb.visible)}`; U = v3.copy(U).normalize(); F = v4.copy(F).normalize();
      if (K.a !== null && K.a !== ak) { K.du.copy(K.u).sub(U); K.df.copy(K.f).sub(F); } K.a = ak; const er = Math.exp(-dt * 7.5); K.du.multiplyScalar(er); K.df.multiplyScalar(er); U.add(K.du); F.add(K.df); K.u.copy(U); K.f.copy(F); K.tw = tw = yum(K.tw, tw, 10); K.fc = fc = yum(K.fc, fc, 10);
      this._arm(S, U, F, tw); this._fing(S, fc, .4); b['Hand' + S].rotation.set(0, 0, 0);
    }
    if (this.canta) this.canta.visible = !sit; if (this.elO) { b.HandR.getWorldPosition(v1); this.g.worldToLocal(v1); this.elO.position.set(v1.x + .035, v1.y + .015, v1.z + .055); this.elO.rotation.set(-.35, 1.2, 0); }
    if (this.talk > 0) this.talk -= dt; if (this.wave > 0) this.wave -= dt; if (this.give > 0) this.give -= dt * 1.6;
    // baş: bak
    let yw = sin(t * .33 + this.scale * 9) * .22 * (1 - w * .6), pt = sin(t * .47) * .05;
    if (this.look) { v1.copy(this.look); this.g.worldToLocal(v1); const hy = this.x.eyeY * this.scale; yw = Math.atan2(v1.x, v1.z); pt = -Math.atan2(v1.y - hy, Math.hypot(v1.x, v1.z)); if (Math.abs(yw) > 1.5) { yw = 0; pt = 0; } yw = THREE.MathUtils.clamp(yw, -1.05, 1.05); pt = THREE.MathUtils.clamp(pt, -.5, .5); }
    if (this.mode === 'phone' && !this.look) { yw = -.12; pt = .42; }
    if (this.talk > 0) pt += sin(t * 5) * .04; const k = Math.min(1, dt * 6); this.yw = lerp(this.yw || 0, yw, k); this.pt = lerp(this.pt || 0, pt, k);
    b.Neck.rotation.set(this.pt * .35 - run * .1, this.yw * .4, 0); b.Head.rotation.set(this.pt * .65 + (this.mood > 0 ? -.03 : 0), this.yw * .6, sin(t * .7) * .03);
    // göz, kapak, çene
    this.blink -= dt; const bl = this.blink < .14 ? Math.sin((this.blink / .14) * Math.PI) : 0; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.5; const sac = sin(Math.floor(t * .9) * 12.9) * .12;
    for (const S of ['L', 'R']) { b['Lid' + S].rotation.x = bl * .62 + (this.mood < 0 ? .06 : 0); b['Eye' + S].rotation.set(0, this.look ? 0 : sac, 0); }
    b.Jaw.rotation.x = this.talk > 0 ? Math.max(0, sin(t * 17) * .5 + sin(t * 11) * .5) * .13 : this.eat ? Math.max(0, sin(t * 9)) * .1 : 0;
    this.g.rotation.y = this.ry;
  }
  sitDrop() { return this.hipY * this.scale - (this.seatY || .45) - .10; }
  setMoodTint(m) { this.mood = m; }
  turnTo(a, dt, k = 8) { let d = ((a - this.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; this.ry += d * Math.min(1, dt * k); }
  /* hedefe yürü; varınca true */
  walkTo(x, z, spd, dt) {
    const p = this.g.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .06) { this.speed = lerp(this.speed, 0, Math.min(1, dt * 10)); return true; }
    const s = Math.min(spd, Math.max(.35, d * 3)); this.speed = lerp(this.speed, s, Math.min(1, dt * 7)); const st = Math.min(d, this.speed * dt); p.x += dx / d * st; p.z += dz / d * st; this.turnTo(Math.atan2(dx, dz), dt); return false;
  }
  dispose() { this.g.removeFromParent(); this.s.traverse((n) => { if (n.isSkinnedMesh) n.skeleton.dispose(); else if (n.isMesh) n.geometry.dispose(); }); } // şapka ve çanta müşteriye özel: gidince bellekten silinir
}
