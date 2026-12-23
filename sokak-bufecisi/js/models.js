/* Sokak Büfecisi 3D: tüm modeller kodla üretilir (dosya yok) */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';

const SB = window.SB, A = SB.art, D = SB.data;
const INK = 0x3a2012;

/* ---------- malzeme ve yardımcılar ---------- */
const matCache = new Map();
export function M(color, o) {
  o = o || {};
  const key = color + JSON.stringify(o);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0 }, o));
    matCache.set(key, m);
  }
  return m;
}
const OL = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export function ol(mesh, s) { const o = new THREE.Mesh(mesh.geometry, OL); o.scale.setScalar(s || 1.06); mesh.add(o); return mesh; }
function mesh(geo, mat, x, y, z, outline) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true;
  if (outline) ol(m, outline === true ? 1.06 : outline); return m;
}
const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r == null ? Math.min(w, h, d) * 0.18 : r);
function hit(w, h, d, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(x || 0, y || 0, z || 0); m.userData.hit = true; return m;
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { canvas: c };
  return t;
}
export function labelPlane(text, w, h, o) {
  o = o || {};
  const t = canvasTex(256, Math.round(256 * h / w), (g, W, H) => {
    g.font = `800 ${H * (o.size || 0.58)}px "Nunito",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = H * 0.16; g.strokeStyle = o.stroke || 'rgba(255,255,255,.85)'; g.strokeText(text, W / 2, H / 2 + 2);
    g.fillStyle = o.color || '#3a2012'; g.fillText(text, W / 2, H / 2 + 2);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
export function iconSprite(draw, size, px) {
  const t = canvasTex(px || 128, px || 128, draw);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(size, size, 1); s.renderOrder = 10; return s;
}
export function lockSprite(size) { return iconSprite((g, W) => { g.clearRect(0, 0, W, W); A.lock(g, W / 2, W * 0.46, W * 0.7); }, size); }

/* ---------- ekmek ve malzeme ---------- */
function sliceShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.36, -0.42); s.lineTo(-0.36, 0.02);
  s.bezierCurveTo(-0.54, 0.08, -0.5, 0.46, -0.16, 0.44);
  s.quadraticCurveTo(0, 0.36, 0.16, 0.44);
  s.bezierCurveTo(0.5, 0.46, 0.54, 0.08, 0.36, 0.02);
  s.lineTo(0.36, -0.42); s.closePath(); return s;
}
let sliceGeo = null;
function getSliceGeo() {
  if (!sliceGeo) { sliceGeo = new THREE.ExtrudeGeometry(sliceShape(), { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); sliceGeo.translate(0, 0, -0.06); }
  return sliceGeo;
}
// Düz yatan ekmek dilimi (y yukarı), genişlik ~1.1*s
export function buildBread(kind, s, state) {
  const g = new THREE.Group();
  if (kind === 'ayvalik') {
    const b = mesh(new THREE.SphereGeometry(0.5, 24, 16), M(0xd9a049), 0, 0.14, 0, true); b.scale.set(1, 0.5, 0.82); g.add(b);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + (i % 4) * 0.09; const sx = Math.cos(a) * r, sz = Math.sin(a) * r * 0.8; const sm = mesh(new THREE.SphereGeometry(0.028, 6, 4), M(0xfffbe8), sx, 0.14 + 0.5 * 0.5 * Math.sqrt(Math.max(0, 1 - (sx / 0.5) ** 2 - (sz / 0.41) ** 2)) + 0.002, sz); sm.scale.y = 0.6; sm.castShadow = false; g.add(sm); }
  } else {
    const crust = mesh(getSliceGeo(), M(0xc98a4b), 0, 0.09, 0, true); crust.rotation.x = -Math.PI / 2; crust.scale.set(1.05, 1.05, 1); g.add(crust);
    const inner = new THREE.Mesh(getSliceGeo(), M(0xfff0c9)); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.092; inner.scale.set(0.8, 0.8, 1.06); inner.receiveShadow = true; g.add(inner);
  }
  g.scale.setScalar(s || 1); return g;
}
let triGeo = null;
export function buildIngredient(id, s) {
  const g = new THREE.Group();
  if (id === 'kasar') {
    if (!triGeo) { const sh = new THREE.Shape(); sh.moveTo(-0.46, -0.32); sh.lineTo(0.46, -0.32); sh.lineTo(0.46, 0.26); sh.closePath(); triGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 1 }); triGeo.translate(0, 0, -0.05); }
    const m = mesh(triGeo, M(0xffd23d), 0, 0.05, 0, true); m.rotation.x = -Math.PI / 2; g.add(m);
    [[0.25, 0.1, 0.06], [0.1, 0.2, 0.045], [0.33, -0.02, 0.045]].forEach(([a, b, r]) => { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 12), M(0xe8a915)); h.rotation.x = -Math.PI / 2; h.position.set(a - 0.0, 0.112, b); g.add(h); });
  } else if (id === 'sucuk' || id === 'salam') {
    const col = id === 'sucuk' ? 0x9a2f22 : 0xee93a3, dot = id === 'sucuk' ? 0xf3d9b0 : 0xfbd8de;
    g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24), M(col), 0, 0.05, 0, true));
    for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.06 + (i % 3) * 0.09; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 8), M(dot)); d.position.set(Math.cos(a) * r * 1.9, 0.106, Math.sin(a) * r * 1.9); g.add(d); }
  } else if (id === 'domates') {
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.11, 24), M(0xe53b2c), 0, 0.055, 0, true));
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.012, 24), M(0xff8e78)); inner.position.y = 0.114; g.add(inner);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 10), M(0xffd3c4)); c.position.set(Math.cos(a) * 0.15, 0.121, Math.sin(a) * 0.15); g.add(c); const sd = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), M(0xf6c93c)); sd.position.set(Math.cos(a) * 0.17, 0.13, Math.sin(a) * 0.17); g.add(sd); }
  } else if (id === 'biber') {
    const t = mesh(new THREE.TorusGeometry(0.31, 0.11, 10, 28), M(0x4eae48), 0, 0.11, 0, true); t.rotation.x = -Math.PI / 2; g.add(t);
  }
  g.scale.setScalar(s || 1); return g;
}
// Dik duran ekmek/malzeme simgesi gibi kullanmak için: sepete ve küvete yerleştirme
export function randomRot() { return Math.random() * Math.PI * 2; }

/* ---------- tost ---------- */
const TOAST_COL = {
  raw: { crust: 0xe7bf7c, face: 0xfbe8bd, line: 0 },
  cooked: { crust: 0xa8651f, face: 0xdc9a4a, line: 0x6b3a14 },
  burnt: { crust: 0x1c1411, face: 0x2e211b, line: 0x000000 },
};
export function buildToast(bread, ings, state) {
  const g = new THREE.Group(); g.userData.toast = true;
  const round = bread === 'ayvalik';
  const crustM = new THREE.MeshStandardMaterial({ roughness: 0.8 }), faceM = new THREE.MeshStandardMaterial({ roughness: 0.8 }), lineM = new THREE.MeshBasicMaterial();
  const mk = (y, face) => {
    let m;
    if (round) { m = mesh(new THREE.SphereGeometry(0.5, 20, 12), crustM, 0, y, 0, true); m.scale.set(1, 0.28, 0.82); }
    else { m = mesh(getSliceGeo(), crustM, 0, y, 0, true); m.rotation.x = -Math.PI / 2; m.scale.set(1.0, 1.0, 1.0); }
    return m;
  };
  g.add(mk(0.07)); const top = mk(0.28); g.add(top);
  if (!round) { const fc = new THREE.Mesh(getSliceGeo(), faceM); fc.rotation.x = -Math.PI / 2; fc.position.y = 0.282; fc.scale.set(0.8, 0.8, 1.06); g.add(fc); }
  // sızan malzemeler
  const n = ings.length;
  ings.forEach((id, i) => {
    const col = D.INGS[id].col, px = (i - (n - 1) / 2) * 0.3;
    const b = mesh(new THREE.SphereGeometry(0.15, 10, 8), M(col), px, 0.17, round ? 0.34 : 0.43, true); b.scale.set(1.15, 0.65, 0.8); g.add(b);
    const b2 = mesh(new THREE.SphereGeometry(0.12, 10, 8), M(col), px + (i % 2 ? 0.18 : -0.18), 0.17, round ? 0.3 : 0.38); b2.scale.set(1, 0.6, 0.8); g.add(b2);
  });
  // ızgara izleri
  const lines = new THREE.Group();
  for (let k = -2; k <= 2; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 0.045), lineM); l.position.set(0, 0.33, k * 0.17 - 0.02); l.rotation.y = 0.35; lines.add(l); }
  g.add(lines);
  g.userData.setState = (st) => {
    const c = TOAST_COL[st]; crustM.color.setHex(c.crust); faceM.color.setHex(c.face); lineM.color.setHex(c.line); lines.visible = st !== 'raw';
  };
  g.userData.setState(state || 'raw');
  g.scale.setScalar(1.35); return g;
}

/* ---------- ekipman ---------- */
export function buildMachine() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(mesh(rbox(1.9, 0.85, 1.7, 0.16), M(0xd8432f), 0, 0.43, 0, true));
  body.add(mesh(rbox(1.55, 0.08, 1.3, 0.04), M(0x4a3a33), 0, 0.88, -0.02));
  // kapak
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.96, -0.78); g.add(lidPivot);
  const lid = mesh(rbox(1.8, 0.38, 1.6, 0.14), M(0xc3ced4, { metalness: 0.4, roughness: 0.35 }), 0, 0.08, 0.8, true); lidPivot.add(lid);
  lid.add(mesh(rbox(0.6, 0.12, 0.2, 0.05), M(0x4a3a33), 0, 0.22, 0.55));
  const knob = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), M(0xf4e8c8), -0.62, 0.5, 0.86, true); knob.rotation.x = Math.PI / 2; g.add(knob);
  const lightMat = new THREE.MeshStandardMaterial({ color: 0x6b4a40, emissive: 0x000000, roughness: 0.4 });
  const light = mesh(new THREE.SphereGeometry(0.12, 12, 10), lightMat, 0.62, 0.5, 0.88, true); g.add(light);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0x66ff66, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(4.2, 4.2, 1); glow.position.y = 1.0; g.add(glow);
  // ilerleme çubuğu
  const bar = new THREE.Group(); bar.position.set(0, 0.03, 1.28);
  const bg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.2), M(0xe4ddd0)); bar.add(bg);
  const fillM = new THREE.MeshBasicMaterial({ color: 0xffc43d }); const fill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.12), fillM); fill.position.y = 0.02; bar.add(fill);
  bar.visible = false; g.add(bar);
  const lockG = new THREE.Group(); lockG.visible = false; g.add(lockG);
  const shade = new THREE.Mesh(rbox(2.0, 1.4, 1.8, 0.2), new THREE.MeshBasicMaterial({ color: 0x3c474b, transparent: true, opacity: 0.6 })); shade.position.y = 0.7; lockG.add(shade);
  const lk = lockSprite(1.3); lk.position.y = 1.2; lockG.add(lk);
  g.add(hit(2.1, 1.8, 2.2, 0, 0.9, 0.1));
  let toast = null;
  const api = {
    group: g,
    setLocked(v) { lockG.visible = v; },
    setToast(t) { if (toast) { g.remove(toast); toast = null; } if (t) { toast = t; t.position.set(0, 0.97, 0); g.add(t); } },
    update(st, frac, time) {
      const target = st === 'ready' || st === 'burnt' ? 0.62 : st === 'cooking' ? 0.07 : 0;
      lidPivot.rotation.x += (-target - lidPivot.rotation.x) * 0.25;
      const lc = st === 'cooking' ? 0xff9a1f : st === 'ready' ? 0x44e04a : st === 'burnt' ? 0xff2a2a : 0x000000;
      lightMat.emissive.setHex(lc); lightMat.color.setHex(st === 'empty' ? 0x6b4a40 : lc); lightMat.emissiveIntensity = st === 'empty' ? 0 : 1.4;
      glow.material.opacity = st === 'ready' ? 0.45 + 0.2 * Math.sin(time * 9) : 0;
      bar.visible = st === 'cooking' || st === 'ready' || st === 'burnt';
      fill.scale.x = Math.max(0.02, frac); fill.position.x = -0.75 * (1 - Math.max(0.02, frac));
      fillM.color.setHex(st === 'cooking' ? 0xffc43d : st === 'ready' ? 0x57b447 : 0xe53b2c);
    },
  };
  g.userData.api = api; return api;
}
let _soft = null;
export function softTex() {
  if (!_soft) _soft = canvasTex(64, 64, (g, W) => { const gr = g.createRadialGradient(W / 2, W / 2, 2, W / 2, W / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, W); });
  return _soft;
}

export function buildPlate() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.78, 0.62, 0.1, 28), M(0xffffff), 0, 0.05, 0, true));
  const ring = mesh(new THREE.TorusGeometry(0.5, 0.03, 8, 32), M(0x4a90d9), 0, 0.105, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false; g.add(ring);
  g.add(hit(1.7, 1.2, 1.7, 0, 0.5, 0)); return g;
}
export function buildBasket(bread, locked) {
  const g = new THREE.Group();
  const b = mesh(new THREE.CylinderGeometry(0.85, 0.68, 0.7, 24), M(0xb06c2e), 0, 0.35, 0, true); g.add(b);
  for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(0.76 - i * 0.04, 0.03, 6, 28), M(0x7a4a1e), 0, 0.2 + i * 0.2, 0); r.rotation.x = Math.PI / 2; r.castShadow = false; g.add(r); }
  const rim = mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 28), M(0xd99a52), 0, 0.7, 0, true); rim.rotation.x = Math.PI / 2; g.add(rim);
  g.add(mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.04, 24), M(0x4a2a12), 0, 0.66, 0));
  if (bread === 'ayvalik') { [[-0.3, 0.2], [0.3, 0.1], [0, -0.3]].forEach(([x, z]) => { const bb = buildBread('ayvalik', 1.0); bb.position.set(x, 0.72, z); bb.rotation.y = x * 3; g.add(bb); }); }
  else [[-0.4, 0.1, 0.3], [0, 0.2, -0.05], [0.4, 0.1, -0.3]].forEach(([x, z, r]) => { const sl = new THREE.Group(); sl.add(buildBread('beyaz', 1.25)); sl.rotation.x = 1.25; sl.rotation.z = r; sl.position.set(x, 0.95, z); g.add(sl); });
  const lk = new THREE.Group(); lk.visible = !!locked; g.add(lk);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 1.0, 20), new THREE.MeshBasicMaterial({ color: 0x46505a, transparent: true, opacity: 0.6 })); sh.position.y = 0.5; lk.add(sh);
  const ls = lockSprite(1.1); ls.position.y = 1.0; lk.add(ls);
  g.userData.lock = lk;
  g.add(hit(2, 1.6, 2, 0, 0.6, 0)); return g;
}
export function buildBoard() {
  const g = new THREE.Group();
  g.add(mesh(rbox(2.2, 0.16, 1.7, 0.07), M(0xb06c2e), 0, 0.08, 0, true));
  g.add(mesh(rbox(1.9, 0.02, 1.4, 0.04), M(0xd9a35e), 0, 0.17, 0));
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 10), M(0x3a2012)); hole.position.set(0.88, 0.1, -0.62); g.add(hole);
  const stack = new THREE.Group(); stack.position.y = 0.18; g.add(stack); g.userData.stack = stack;
  g.add(hit(2.4, 1.2, 1.9, 0, 0.5, 0)); return g;
}
export function buildTub(id, name, locked) {
  const g = new THREE.Group();
  const shell = mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.95, 28, 1, true), M(0xcfd8dd, { metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide }), 0, 0.48, 0, true);
  g.add(shell);
  g.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 24), M(0x8a979e), 0, 0.03, 0));
  const rim = mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 32), M(0xe9f0f3, { metalness: 0.5, roughness: 0.3 }), 0, 0.95, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.04, 24), M(0x5d6b72), 0, 0.6, 0));
  const pos = [[-0.4, -0.25], [0.4, -0.2], [0, 0.35], [-0.35, 0.3], [0.38, 0.28], [0, -0.05], [-0.1, -0.45], [0.1, 0.55]];
  pos.forEach(([x, z], i) => { const it = buildIngredient(id, 1.0 + (i % 2) * 0.1); it.position.set(x * 0.85, 0.66 + (i % 3) * 0.1, z * 0.85); it.rotation.set((i % 3 - 1) * 0.15, i * 1.1, (i % 2 - 0.5) * 0.2); g.add(it); });
  const lab = labelPlane(name, 1.5, 0.5); lab.position.set(0, 0.02, 1.35); lab.userData.keep = true; g.add(lab);
  const lk = new THREE.Group(); lk.visible = !!locked; g.add(lk);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 1.2, 20), new THREE.MeshBasicMaterial({ color: 0x46505a, transparent: true, opacity: 0.62 })); sh.position.y = 0.6; lk.add(sh);
  const ls = lockSprite(1.1); ls.position.y = 1.3; lk.add(ls);
  g.userData.lock = lk;
  g.add(hit(2.0, 1.6, 2.0, 0, 0.7, 0.05)); return g;
}

/* ---------- içecekler ---------- */
export function buildDrink(id) {
  const g = new THREE.Group();
  if (id === 'ayran') {
    g.add(mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.75, 20), M(0xfffdf6), 0, 0.38, 0, true));
    g.add(mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.18, 20), M(0x4a90d9), 0, 0.36, 0));
    const f = mesh(new THREE.SphereGeometry(0.3, 14, 10), M(0xffffff), 0, 0.76, 0, true); f.scale.y = 0.4; g.add(f);
  } else if (id === 'kola') {
    const pts = [[0, 0], [0.26, 0], [0.28, 0.1], [0.28, 0.55], [0.2, 0.8], [0.1, 0.95], [0.1, 1.2], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(mesh(new THREE.LatheGeometry(pts, 20), M(0x4a2418), 0, 0, 0, true));
    g.add(mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.3, 20), M(0xe53b2c), 0, 0.35, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), M(0xe53b2c), 0, 1.22, 0));
    const w = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 14, Math.PI), M(0xffffff), 0, 0.36, 0.27); w.castShadow = false; g.add(w);
  } else if (id === 'portakal') {
    g.add(mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.8, 20), new THREE.MeshStandardMaterial({ color: 0xdff1ff, transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.4, 0, true));
    g.add(mesh(new THREE.CylinderGeometry(0.31, 0.25, 0.62, 18), M(0xff9a1f), 0, 0.33, 0));
    const st = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), M(0xe53b2c), 0.05, 0.7, 0, true); st.rotation.z = 0.18; g.add(st);
    const sl = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 14), M(0xff9a1f), 0.32, 0.78, 0, true); sl.rotation.x = Math.PI / 2; g.add(sl);
  }
  g.scale.setScalar(1.15); return g;
}
export function buildCabinet() {
  const g = new THREE.Group();
  g.add(mesh(rbox(6.4, 0.7, 1.9, 0.14), M(0x3f86d4), 0, 0.35, 0, true));
  g.add(mesh(rbox(6.0, 0.06, 1.55, 0.03), M(0xcfe8fa), 0, 0.72, 0));
  return g;
}

/* ---------- müşteri ve usta ---------- */
const LOOK = {
  teyze: { top: 0x9b59c9, skin: 0xf0c39a }, ogrenci: { top: 0x3d7fd9, skin: 0xf2c8a2 }, taksici: { top: 0xffd23d, skin: 0xe8b48a },
  esnaf: { top: 0x6f8796, skin: 0xeab58c }, abla: { top: 0xe04a3a, skin: 0xf5cfa8 }, dede: { top: 0x4eae48, skin: 0xf0c9a4 },
};
function drawFace(g, W, mood, blink, kind, chef) {
  g.clearRect(0, 0, W, W);
  const k = W / 100, cx = 50 * k, cy = (chef ? 52 : 50) * k;
  [-1, 1].forEach((d) => {
    g.fillStyle = '#fff'; g.strokeStyle = '#3a2012'; g.lineWidth = 3 * k * 0.5;
    g.beginPath(); g.ellipse(cx + d * 17 * k, cy - 4 * k, 10 * k, (blink ? 1.4 : 12) * k, 0, 0, 7); g.fill(); g.stroke();
    if (!blink) { g.fillStyle = '#3a2012'; g.beginPath(); g.arc(cx + d * 17 * k, cy - 3 * k, 5.4 * k, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + d * 17 * k - 1.8 * k, cy - 6 * k, 1.9 * k, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,110,110,.35)'; g.beginPath(); g.ellipse(cx + d * 30 * k, cy + 10 * k, 7 * k, 4.5 * k, 0, 0, 7); g.fill();
  });
  g.strokeStyle = '#3a2012'; g.lineCap = 'round'; g.lineWidth = 3.4 * k * 0.6; g.fillStyle = '#3a2012';
  g.beginPath();
  if (mood === 'angry') { g.moveTo(cx - 28 * k, cy - 22 * k); g.lineTo(cx - 8 * k, cy - 14 * k); g.moveTo(cx + 28 * k, cy - 22 * k); g.lineTo(cx + 8 * k, cy - 14 * k); g.stroke(); g.beginPath(); g.arc(cx, cy + 26 * k, 11 * k, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (mood === 'happy') {
    g.moveTo(cx - 27 * k, cy - 22 * k); g.quadraticCurveTo(cx - 17 * k, cy - 28 * k, cx - 7 * k, cy - 22 * k); g.moveTo(cx + 27 * k, cy - 22 * k); g.quadraticCurveTo(cx + 17 * k, cy - 28 * k, cx + 7 * k, cy - 22 * k); g.stroke();
    g.beginPath(); g.moveTo(cx - 13 * k, cy + 12 * k); g.quadraticCurveTo(cx, cy + 32 * k, cx + 13 * k, cy + 12 * k); g.closePath(); g.fillStyle = '#8a1f1f'; g.fill(); g.stroke();
    g.fillStyle = '#ff7a7a'; g.beginPath(); g.ellipse(cx, cy + 22 * k, 6 * k, 3.4 * k, 0, 0, 7); g.fill();
  } else { g.moveTo(cx - 26 * k, cy - 20 * k); g.lineTo(cx - 8 * k, cy - 20 * k); g.moveTo(cx + 26 * k, cy - 20 * k); g.lineTo(cx + 8 * k, cy - 20 * k); g.stroke(); g.beginPath(); g.moveTo(cx - 9 * k, cy + 20 * k); g.lineTo(cx + 9 * k, cy + 20 * k); g.stroke(); }
  g.fillStyle = '#2a1c17'; g.strokeStyle = '#3a2012'; g.lineWidth = 1.6 * k;
  if (kind === 'taksici') { g.beginPath(); g.roundRect(cx - 15 * k, cy + 9 * k, 30 * k, 9 * k, 4 * k); g.fill(); g.stroke(); }
  if (kind === 'esnaf') { g.fillStyle = '#a9a9ae'; g.beginPath(); g.moveTo(cx - 24 * k, cy + 9 * k); g.quadraticCurveTo(cx - 9 * k, cy + 1 * k, cx, cy + 9 * k); g.quadraticCurveTo(cx + 9 * k, cy + 1 * k, cx + 24 * k, cy + 9 * k); g.quadraticCurveTo(cx + 9 * k, cy + 20 * k, cx, cy + 13 * k); g.quadraticCurveTo(cx - 9 * k, cy + 20 * k, cx - 24 * k, cy + 9 * k); g.fill(); g.stroke(); }
  if (kind === 'dede') { g.strokeStyle = '#3a2012'; g.lineWidth = 3.4 * k * 0.6; [-1, 1].forEach((d) => { g.beginPath(); g.arc(cx + d * 17 * k, cy - 4 * k, 14 * k, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - 3 * k, cy - 5 * k); g.lineTo(cx + 3 * k, cy - 5 * k); g.stroke(); }
  if (kind === 'abla') { g.fillStyle = '#ff6f91'; g.beginPath(); g.ellipse(cx, cy + 22 * k, 9 * k, 3.4 * k, 0, 0, 7); if (mood !== 'happy') g.fill(); }
}
export function buildCustomer(kind) {
  const L = LOOK[kind], g = new THREE.Group();
  const torso = mesh(new THREE.CapsuleGeometry(0.92, 1.2, 8, 18), M(L.top), 0, 1.15, 0, true); torso.scale.set(1.05, 1, 0.78); g.add(torso);
  if (kind === 'ogrenci') [-1, 1].forEach((d) => { const s = mesh(new THREE.BoxGeometry(0.22, 1.1, 0.12), M(0xe04a3a), d * 0.5, 1.45, 0.62, false); s.rotation.z = d * 0.12; g.add(s); });
  if (kind === 'esnaf') g.add(mesh(new THREE.ConeGeometry(0.28, 0.5, 4), M(0xffffff), 0, 1.95, 0.62, false)).rotation.x = Math.PI;
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 10), M(L.skin), 0, 2.15, 0));
  const head = new THREE.Group(); head.position.y = 2.85; g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.88, 32, 24), M(L.skin), 0, 0, 0, true));
  [-1, 1].forEach((d) => head.add(mesh(new THREE.SphereGeometry(0.17, 10, 8), M(L.skin), d * 0.86, -0.02, 0, true)));
  const tex = canvasTex(256, 256, (c) => drawFace(c, 256, 'normal', false, kind));
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.885, 28, 20, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.66, 1.32), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  head.add(patch);
  const cap = (r, th, col, o) => { const m = mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, th), col, 0, 0, 0, true); if (o) m.rotation.x = o; head.add(m); return m; };
  if (kind === 'teyze') {
    const t = canvasTex(128, 128, (c) => { c.fillStyle = '#ff9ec0'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc((i * 53) % 128, (i * 37) % 128, 6, 0, 7); c.fill(); } });
    cap(0.96, 1.42, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), -0.12);
    [-1, 1].forEach((d) => { const s = mesh(new THREE.SphereGeometry(0.34, 12, 10), new THREE.MeshStandardMaterial({ map: t }), d * 0.82, -0.2, -0.1, true); head.add(s); });
  } else if (kind === 'ogrenci') { cap(0.93, 1.2, M(0x2a1c17), -0.2); for (let i = 0; i < 4; i++) head.add(mesh(new THREE.ConeGeometry(0.16, 0.34, 6), M(0x2a1c17), -0.45 + i * 0.3, 0.9, 0.1, true)).rotation.z = -0.4 + i * 0.25; }
  else if (kind === 'taksici') { cap(0.97, 1.28, M(0xffd23d), -0.1); const br = mesh(rbox(1.0, 0.09, 0.62, 0.04), M(0xe3aa14), 0, 0.46, 0.82, true); br.rotation.x = 0.18; head.add(br); head.add(mesh(rbox(0.5, 0.14, 0.1, 0.04), M(0x222222), 0, 0.72, 0.8)); }
  else if (kind === 'esnaf') { cap(0.93, 1.1, M(0xa9a9ae), -0.2); [-1, 1].forEach((d) => head.add(mesh(new THREE.SphereGeometry(0.24, 10, 8), M(0xa9a9ae), d * 0.78, 0.15, -0.1, true))); }
  else if (kind === 'abla') { cap(0.94, 1.22, M(0x7a3b1d), -0.2); head.add(mesh(new THREE.SphereGeometry(0.36, 14, 12), M(0x7a3b1d), 0, 0.98, -0.35, true)); }
  else if (kind === 'dede') { cap(0.92, 0.55, M(0xf4f4f4), -0.1); [-1, 1].forEach((d) => head.add(mesh(new THREE.SphereGeometry(0.3, 12, 10), M(0xf4f4f4), d * 0.78, 0.0, -0.05, true))); }
  const api = { group: g, head, torso, mood: '', blink: false, setFace(mood, blink) { if (mood === this.mood && blink === this.blink) return; this.mood = mood; this.blink = blink; drawFace(tex.userData.canvas.getContext('2d'), 256, mood, blink, kind); tex.needsUpdate = true; } };
  api.setFace('normal', false); return api;
}
export function buildChef() {
  const g = new THREE.Group();
  const torso = mesh(new THREE.CapsuleGeometry(1.05, 1.3, 8, 18), M(0xfffaf0), 0, 1.2, 0, true); torso.scale.set(1.15, 1, 0.8); g.add(torso);
  [-1, 1].forEach((d) => { const v = mesh(rbox(0.8, 1.5, 0.12, 0.05), M(0xd8432f), d * 0.62, 1.35, 0.7, true); v.rotation.z = d * -0.1; g.add(v); });
  const tw = canvasTex(64, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#4a90d9'; for (let i = 0; i < 6; i++) c.fillRect(0, i * 22 + 6, 64, 10); });
  const towel = mesh(rbox(0.5, 1.4, 0.22, 0.06), new THREE.MeshStandardMaterial({ map: tw }), -1.0, 1.7, 0.1, true); towel.rotation.z = 0.28; g.add(towel);
  g.add(mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.3, 10), M(0xf0c39a), 0, 2.3, 0));
  const head = new THREE.Group(); head.position.y = 3.05; g.add(head);
  head.add(mesh(new THREE.SphereGeometry(1.0, 32, 24), M(0xf0c39a), 0, 0, 0, true));
  [-1, 1].forEach((d) => head.add(mesh(new THREE.SphereGeometry(0.19, 10, 8), M(0xf0c39a), d * 0.98, -0.02, 0, true)));
  const tex = canvasTex(256, 256, (c) => drawFace(c, 256, 'normal', false, 'chef', true));
  head.add(new THREE.Mesh(new THREE.SphereGeometry(1.005, 28, 20, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.66, 1.32), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  head.add(mesh(new THREE.CylinderGeometry(0.88, 0.92, 0.55, 20), M(0xffffff), 0, 0.82, 0, true));
  [[-0.5, 1.5, 0], [0.5, 1.5, 0], [0, 1.65, -0.1], [0, 1.55, 0.4], [0, 1.5, -0.4]].forEach(([x, y, z]) => head.add(mesh(new THREE.SphereGeometry(0.55, 16, 12), M(0xffffff), x, y, z, true)));
  [-1, 1].forEach((d) => { const m = mesh(new THREE.SphereGeometry(0.4, 12, 10), M(0x1e1410), d * 0.36, -0.28, 0.9, true); m.scale.set(1.3, 0.55, 0.6); m.rotation.z = d * -0.28; head.add(m); const t = mesh(new THREE.SphereGeometry(0.15, 8, 6), M(0x1e1410), d * 0.82, -0.12, 0.84, true); head.add(t); });
  const api = { group: g, head, torso, mood: '', blink: false, setFace(mood, blink) { if (mood === this.mood && blink === this.blink) return; this.mood = mood; this.blink = blink; drawFace(tex.userData.canvas.getContext('2d'), 256, mood, blink, 'chef', true); tex.needsUpdate = true; } };
  api.setFace('normal', false); return api;
}

/* ---------- oda ---------- */
export function buildRoom(decor) {
  const g = new THREE.Group();
  // zemin
  const floorTex = canvasTex(256, 256, (c) => { c.fillStyle = '#d9b27c'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c99d62'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.strokeStyle = 'rgba(58,32,18,.25)'; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256); });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(14, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -2); floor.receiveShadow = true; g.add(floor);
  // arka duvar
  const wt = canvasTex(1024, 512, (c) => { c.save(); c.scale(1024 / 1280, 1024 / 1280); A.wall(c, 1280, 0, 640); c.restore(); });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(44, 9), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 })); wall.position.set(0, 4.5, -5.5); wall.receiveShadow = true; g.add(wall);
  // tente
  const at = canvasTex(1024, 256, (c) => { c.save(); c.scale(1024 / 1280, 1); A.awning(c, 1280, 200); c.restore(); });
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2), new THREE.MeshStandardMaterial({ map: at, transparent: true, roughness: 0.8, side: THREE.DoubleSide })); aw.position.set(0, 8.3, -4.6); aw.rotation.x = -0.45; g.add(aw);
  // tezgâh (müşteri tarafı) ve çalışma masası
  g.add(mesh(rbox(18.2, 1.0, 1.4, 0.1), M(0xfff1d0), 0, 0.5, -0.1, true));
  const table = mesh(rbox(18.2, 1.0, 6.2, 0.14), M(0xbfcbd2, { metalness: 0.25, roughness: 0.45 }), 0, 0.5, 3.6, true); g.add(table);
  g.add(mesh(rbox(18.0, 0.06, 5.0, 0.02), M(0xd9e3e8, { metalness: 0.3, roughness: 0.35 }), 0, 1.01, 3.85)); // üst yüzey
  g.add(mesh(rbox(18.4, 0.08, 1.5, 0.04), M(0xfff8e6), 0, 1.02, -0.1)); // tezgâh üstü
  g.add(mesh(rbox(18.2, 0.5, 0.12, 0.04), M(0xb06c2e), 0, 0.25, 6.62)); // alt şerit
  // raflar
  const shelf = (x, y, jars) => { const s = new THREE.Group(); s.add(mesh(rbox(3.4, 0.16, 0.9, 0.05), M(0xb06c2e), 0, 0, 0, true)); let jx = -1.3; jars.forEach(([col, h, lid]) => { s.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, h, 12), new THREE.MeshStandardMaterial({ color: 0xeaf6fa, transparent: true, opacity: 0.6 }), jx, h / 2 + 0.08, 0, true)); s.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, h * 0.62, 12), M(col), jx, h * 0.31 + 0.08, 0)); s.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12), M(lid || 0xe9573f), jx, h + 0.13, 0, true)); jx += 0.82; }); s.position.set(x, y, -5.0); g.add(s); };
  shelf(-10.6, 3.8, [[0xffd23d, 1.0], [0xe9573f, 0.8], [0x57b447, 0.9, 0x2f6b3a], [0xfff4da, 0.7]]);
  shelf(10.4, 4.6, [[0xee93a3, 0.9], [0xffc43d, 1.0], [0xe53b2c, 0.7], [0xfff4da, 0.9, 0x2f9c95]]);
  // menü tahtası
  const mb = canvasTex(512, 256, (c) => { c.scale(512 / 200, 512 / 200); c.fillStyle = '#2f6b3a'; c.fillRect(0, 0, 200, 100); c.strokeStyle = '#b06c2e'; c.lineWidth = 8; c.strokeRect(0, 0, 200, 100); c.font = '800 19px "Nunito"'; c.fillStyle = '#fff4da'; c.textBaseline = 'middle'; [['Kaşarlı tost', '20 ₺'], ['Sucuklu kaşarlı', '34 ₺'], ['Ayran', '8 ₺']].forEach(([a, b], i) => { c.textAlign = 'left'; c.fillText(a, 14, 22 + i * 26); c.textAlign = 'right'; c.fillText(b, 186, 22 + i * 26); }); });
  const mbm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: mb })); mbm.position.set(-7.4, 6.9, -5.4); g.add(mbm);
  // lambalar
  [-4.6, 3.4].forEach((x) => { const l = new THREE.Group(); l.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), M(INK), 0, 0.8, 0)); l.add(mesh(new THREE.ConeGeometry(0.62, 0.55, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8432f, side: THREE.DoubleSide }), 0, -0.1, 0, true)); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); bulb.position.y = -0.25; l.add(bulb); l.position.set(x, 7.2, -4.6); g.add(l); });
  // dekor
  const dec = {};
  const radio = new THREE.Group(); radio.add(mesh(rbox(1.2, 0.75, 0.55, 0.1), M(0xb06c2e), 0, 0.38, 0, true)); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), M(0xf0d9a8)); sp.position.set(-0.28, 0.36, 0.28); radio.add(sp); radio.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 5), M(INK), 0.4, 0.95, -0.1)).rotation.z = -0.4; [0.18, 0.4].forEach((x) => { const kn = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 8), M(0xffc43d), x + 0.15, 0.2, 0.3); kn.rotation.x = Math.PI / 2; radio.add(kn); });
  radio.position.set(-8.6, 1.06, -0.1); dec.radyo = radio;
  const plant = new THREE.Group(); plant.add(mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 14), M(0xd9774a), 0, 0.3, 0, true)); plant.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), M(0x3f9a33), 0, 0.95, 0)); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, p = mesh(new THREE.SphereGeometry(0.2, 8, 6), M(0xff9ec0), Math.cos(a) * 0.26, 1.45, Math.sin(a) * 0.26, true); p.scale.y = 0.4; plant.add(p); } plant.add(mesh(new THREE.SphereGeometry(0.14, 8, 6), M(0xffc43d), 0, 1.5, 0)); plant.position.set(8.5, 1.06, 0.0); dec.saksi = plant;
  const neon = new THREE.Group(); const nt = canvasTex(256, 160, (c) => { c.fillStyle = '#2b1b2f'; c.beginPath(); c.roundRect(0, 0, 256, 160, 22); c.fill(); c.strokeStyle = '#ffe66a'; c.lineWidth = 6; c.shadowColor = '#ffe66a'; c.shadowBlur = 14; c.beginPath(); c.roundRect(14, 14, 228, 132, 14); c.stroke(); c.shadowColor = '#ff4fa0'; c.shadowBlur = 26; c.font = '800 80px "Baloo 2"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff9ccb'; c.fillText('TOST', 128, 84); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), new THREE.MeshBasicMaterial({ map: nt })); neon.add(nm); neon.position.set(11.2, 5.9, -5.4); dec.neon = neon;
  Object.values(dec).forEach((d) => { d.visible = false; g.add(d); });
  g.userData.decor = dec;
  return g;
}
