/* Sokak Büfecisi 3D: oyun mantığı + sahne + arayüz */
import * as THREE from 'three';
import * as MD from './models.js';

const SB = window.SB, A = SB.art, D = SB.data, AU = SB.audio;
const $ = (s) => document.querySelector(s);
const KEY = 'sokak-bufecisi-v1';
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- kayıt ---------- */
function freshSave(sound) { const d = { day: 1, money: 0, owned: {}, sound: sound !== false }; D.BASE_OWNED.forEach((k) => (d.owned[k] = true)); return d; }
let S = loadSave();
function loadSave() {
  const d = freshSave();
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && typeof j.day === 'number') { d.day = Math.max(1, j.day | 0); d.money = Math.max(0, j.money | 0); d.sound = j.sound !== false; (j.owned || []).forEach((k) => (d.owned[k] = true)); }
  } catch (e) {}
  return d;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ day: S.day, money: S.money, owned: Object.keys(S.owned), sound: S.sound })); } catch (e) {} }
const has = (id) => !!S.owned[id];
const hasProgress = () => S.day > 1 || S.money > 0 || Object.keys(S.owned).length > D.BASE_OWNED.length;
AU.on = S.sound;

/* ---------- sahne ---------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x2a160a);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);
scene.add(new THREE.HemisphereLight(0xfff4da, 0x9a7a5a, 1.35));
const sun = new THREE.DirectionalLight(0xffffff, 2.3); sun.position.set(5, 16, 11); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun);
const warm = new THREE.PointLight(0xffd9a0, 40, 18); warm.position.set(0, 6, 1); scene.add(warm);

const room = MD.buildRoom(); scene.add(room);
const TOP = 1.04;
const BASKET_X = [-7.7, -5.8], BOARD_X = -3.7, MACH_X = [-1.4, 0.7, 2.8], PLATE_X = [4.9, 6.5, 8.1], TUB_X = [-7.8, -5.8, -3.8, -1.8, 0.2], DRINK_X = [3.3, 5.3, 7.3];
const ROW1 = 1.9, ROW2 = 5.0;
const CX = [-2.4, 1.6, 5.6], CZ = -1.7;

const interactives = [];
function reg(obj, fn, key) { obj.userData.act = fn; obj.userData.key = key; interactives.push(obj); scene.add(obj); return obj; }

const W3 = { baskets: {}, tubs: {}, drinks: {}, machines: [], plates: [], plateToast: [null, null, null] };
// ekmek sepetleri
['beyaz', 'ayvalik'].forEach((id, i) => {
  const b = MD.buildBasket(id, !has(id)); b.position.set(BASKET_X[i], TOP, ROW1);
  const lab = MD.labelPlane(D.BREADS[id].short, 1.6, 0.5); lab.position.set(0, 0.02, 1.35); b.add(lab);
  reg(b, () => tapBread(id), 'b:' + id); W3.baskets[id] = b;
});
// tahta
const board = MD.buildBoard(); board.position.set(BOARD_X, TOP, ROW1); reg(board, () => tapBoard(), 'board');
const cancel = new THREE.Group();
cancel.add(Object.assign(new THREE.Mesh(new (class extends THREE.BoxGeometry {})(1.5, 0.28, 0.6), new THREE.MeshStandardMaterial({ color: 0xc0392b })), { castShadow: true }));
{ const t = MD.canvasTex(256, 100, (g, W, H) => { g.font = '800 62px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#3a2012'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeText('✕ vazgeç'.replace('✕', 'x'), W / 2, H / 2 + 4); g.fillText('x vazgeç', W / 2, H / 2 + 4); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.rotation.x = -Math.PI / 2; p.position.y = 0.16; cancel.add(p); }
cancel.position.set(BOARD_X, TOP + 0.14, ROW1 + 1.45); cancel.visible = false;
cancel.add((() => { const h = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1, 0.9), new THREE.MeshBasicMaterial({ visible: false })); return h; })());
reg(cancel, () => tapCancel(), 'cancel');
// makineler
for (let i = 0; i < 3; i++) {
  const m = MD.buildMachine(); m.group.position.set(MACH_X[i], TOP, ROW1); m.setLocked(i >= 2 && !has('tost3'));
  reg(m.group, () => tapMachine(i), 'm' + i); W3.machines.push(m);
}
// tabaklar
for (let i = 0; i < 3; i++) { const p = MD.buildPlate(); p.position.set(PLATE_X[i], TOP, ROW1); reg(p, () => tapPlate(i), 'p' + i); W3.plates.push(p); }
const plateLab = MD.labelPlane('tabaklar', 2.4, 0.5); plateLab.position.set(PLATE_X[1], TOP + 0.02, ROW1 + 1.4); scene.add(plateLab);
// küvetler
Object.keys(D.INGS).forEach((id, i) => { const t = MD.buildTub(id, D.INGS[id].name, !has(id)); t.position.set(TUB_X[i], TOP, ROW2); reg(t, () => tapIng(id), 'i:' + id); W3.tubs[id] = t; });
// içecek dolabı
const cab = MD.buildCabinet(); cab.position.set(5.3, TOP, ROW2 + 0.05); scene.add(cab);
Object.keys(D.DRINKS).forEach((id, i) => {
  const g = new THREE.Group(); g.position.set(DRINK_X[i], TOP + 0.74, ROW2);
  [-0.62, 0, 0.62].forEach((dx, k) => { const d = MD.buildDrink(id); d.position.set(dx, 0, k % 2 ? 0.15 : -0.1); g.add(d); });
  const lk = new THREE.Group(); lk.visible = !has(id); g.add(lk);
  const sh = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.7, 1.5), new THREE.MeshBasicMaterial({ color: 0x46505a, transparent: true, opacity: 0.62 })); sh.position.y = 0.7; lk.add(sh);
  const ls = MD.lockSprite(1.1); ls.position.y = 1.0; lk.add(ls); g.userData.lock = lk;
  const lab = MD.labelPlane(D.DRINKS[id].name, 1.9, 0.46); lab.position.set(0, -0.72, 1.12); g.add(lab);
  { const hb = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 1.7), new THREE.MeshBasicMaterial({ visible: false })); hb.position.set(0, 0.6, 0); g.add(hb); }
  reg(g, () => tapDrink(id), 'd:' + id); W3.drinks[id] = g;
});
function refreshWorld() {
  Object.keys(W3.baskets).forEach((k) => (W3.baskets[k].userData.lock.visible = !has(k)));
  Object.keys(W3.tubs).forEach((k) => (W3.tubs[k].userData.lock.visible = !has(k)));
  Object.keys(W3.drinks).forEach((k) => (W3.drinks[k].userData.lock.visible = !has(k)));
  W3.machines[2].setLocked(!has('tost3'));
  const dec = room.userData.decor; dec.radyo.visible = has('radyo'); dec.saksi.visible = has('saksi'); dec.neon.visible = has('neon');
}
refreshWorld();

/* ---------- usta ve menü karakterleri ---------- */
const chef = MD.buildChef(); chef.group.position.set(-7.4, 0, CZ); chef.group.scale.setScalar(1.0); scene.add(chef.group);
const menuCust = ['teyze', 'ogrenci', 'taksici', 'dede'].map((k, i) => { const c = MD.buildCustomer(k); c.group.position.set(-3.6 + i * 3.2, 0, CZ); scene.add(c.group); return c; });

/* ---------- parçacıklar ---------- */
const softMat = () => new THREE.SpriteMaterial({ map: MD.softTex(), transparent: true, depthWrite: false });
let parts = [], flies = [], floaters = [];
function puff(x, y, z, col, size, vy, life) { const s = new THREE.Sprite(softMat()); s.material.color.setHex(col); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); parts.push({ s, vx: rand(-0.15, 0.15), vy: vy || 0.9, vz: rand(-0.1, 0.1), life: life || 1, max: life || 1, grow: 1.2, size }); }
function sparkle(x, y, z) { for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(softMat()); s.material.color.setHex(0xffe66a); s.position.set(x, y, z); s.scale.setScalar(0.3); scene.add(s); parts.push({ s, vx: rand(-3, 3), vy: rand(1, 4), vz: rand(-1, 1), life: 0.8, max: 0.8, grow: 0.3, size: 0.3, g: 7 }); } }
function floatText(text, x, y, z) {
  const t = MD.canvasTex(256, 96, (g, W, H) => { g.font = '800 70px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#3a2012'; g.strokeText(text, W / 2, H / 2 + 4); g.fillStyle = '#ffe66a'; g.fillText(text, W / 2, H / 2 + 4); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(2.6, 0.98, 1); s.position.set(x, y, z); s.renderOrder = 20; scene.add(s); floaters.push({ s, life: 1.4, max: 1.4 });
}
function fly(toast, from, to, dur) { toast.position.copy(from); scene.add(toast); flies.push({ obj: toast, from: from.clone(), to: to.clone(), t: 0, dur: dur || 0.32 }); }

/* ---------- oyun durumu ---------- */
let scr = 'menu', run = null, sum = null, marketFrom = 'menu', tab = 0, time = 0, resetArm = 0, msgT = 0;
const machineCount = () => (has('tost3') ? 3 : 2);
const cookTime = () => (has('turbo') ? D.COOK_TURBO : D.COOK);
const worldOf = (obj) => obj.getWorldPosition(new THREE.Vector3());

function showMsg(t) { const m = $('#msg'); m.textContent = t; m.classList.remove('hidden'); m.style.opacity = 1; msgT = 2.2; }
function sfx(n, a) { if (n === 'ingredient') AU.ingredient(a); else AU.play(n); }

function startDay() {
  clearRun();
  run = {
    t: D.DAY_TIME, earned: 0, happy: 0, lost: 0, tutorial: S.day === 1,
    board: null, boardPop: 0, machines: [0, 1, 2].map(() => ({ s: 'empty', t: 0, toast: null, mesh: null, vis: '' })),
    plates: [null, null, null], plateArm: [0, 0, 0], cust: [null, null, null], slotDelay: [0, 0, 0], spawnCd: 0.6,
    chef: { mood: 'normal', t: 0 }, ending: 0,
  };
  setScreen('play'); menuCust.forEach((c) => (c.group.visible = false));
  updateHud(true);
}
function clearRun() {
  if (!run) return;
  run.cust.forEach((c) => c && removeCust(c));
  run.machines.forEach((m, i) => W3.machines[i].setToast(null));
  run.plates.forEach((_, i) => setPlate(i, null));
  setBoardView(null);
  parts.forEach((p) => scene.remove(p.s)); parts = []; flies.forEach((f) => scene.remove(f.obj)); flies = []; floaters.forEach((f) => scene.remove(f.s)); floaters = [];
  run = null;
}

function makeOrder() {
  const day = S.day;
  const breads = Object.keys(D.BREADS).filter(has), ings = Object.keys(D.INGS).filter(has), drinks = Object.keys(D.DRINKS).filter(has);
  const cap = day === 1 ? 1 : day <= 3 ? 2 : 3;
  const mkToast = () => {
    let n = 1; while (n < cap && n < ings.length && Math.random() < 0.5) n++;
    const pool = ings.slice(), sel = []; for (let i = 0; i < n; i++) sel.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); sel.sort();
    const bread = pick(breads);
    return { kind: 'toast', bread, ings: sel, done: false, price: D.BREADS[bread].price + sel.reduce((a, k) => a + D.INGS[k].price, 0) };
  };
  const lines = [mkToast()];
  if (day >= 3 && Math.random() < 0.3) lines.push(mkToast());
  if (lines.length === 1 && drinks.length && Math.random() < (day === 1 ? 0.4 : 0.65)) { const id = pick(drinks); lines.push({ kind: 'drink', id, done: false, price: D.DRINKS[id].price }); }
  return lines;
}

function spawnCustomer(slot) {
  const type = pick(D.CUSTOMERS), base = Math.max(26, 48 - 2 * S.day);
  const patMax = base * (1 + (has('sabir') ? 0.3 : 0) + (has('radyo') ? 0.1 : 0));
  const c = { slot, type: type.id, say: pick(type.say), lines: makeOrder(), pat: patMax, patMax, leave: null, lt: 0, age: 0, bounce: 0, lastBal: -1, doneKey: '' };
  c.model = MD.buildCustomer(type.id); c.model.group.position.set(CX[slot], -3, CZ); scene.add(c.model.group);
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 352;
  const tex = new THREE.CanvasTexture(bc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  c.bal = { canvas: bc, ctx: bc.getContext('2d'), tex, sprite: new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })) };
  c.bal.sprite.scale.set(3.6, 3.6 * 176 / 256, 1); c.bal.sprite.renderOrder = 15; c.bal.sprite.position.set(CX[slot], 5.2, CZ + 0.5); scene.add(c.bal.sprite);
  run.cust[slot] = c; paintBalloon(c); sfx('custIn');
}
function removeCust(c) { scene.remove(c.model.group); scene.remove(c.bal.sprite); c.bal.tex.dispose(); c.bal.sprite.material.dispose(); }

function paintBalloon(c) {
  const g = c.bal.ctx; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 256, 176);
  const bw = 236, bx = 10, bottom = 156, cx = 128;
  const txt = (s, x, y, size) => { g.font = `800 ${size}px "Nunito",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2012'; g.fillText(s, x, y); };
  if (c.leave) { A.balloon(g, bx + 6, bottom - 44, bw - 12, 44, cx); txt(c.leave === 'happy' ? 'Eline sağlık usta!' : 'Bekleyemem, gidiyorum!', cx, bottom - 21, 17); }
  else {
    const rows = c.lines.length, bh = 12 + 20 + rows * 34 + 20, by = bottom - bh;
    A.balloon(g, bx, by, bw, bh, cx); txt(c.say, cx, by + 19, 15);
    c.lines.forEach((l, i) => {
      const ry = by + 32 + i * 34; A.rr(g, bx + 10, ry, bw - 20, 30, 10, l.done ? '#b9e6a8' : A.CREAM, 2.5);
      if (l.kind === 'toast') { let ix = bx + 30; A.item(g, l.bread, ix, ry + 15, 26); l.ings.forEach((k) => { ix += 30; A.item(g, k, ix, ry + 15, 26); }); } else A.item(g, l.id, bx + 30, ry + 15, 26);
      if (l.done) { A.circ(g, bx + bw - 30, ry + 15, 11, A.GREEN, 2.5); A.check(g, bx + bw - 30, ry + 15, 10, '#fff', 3.5); }
    });
    const frac = c.pat / c.patMax, bar = by + bh - 16, pw = bw - 40;
    A.rr(g, bx + 20, bar, pw, 10, 5, '#e4ddd0', 2.5);
    if (frac > 0.02) A.rr(g, bx + 20, bar, Math.max(8, pw * frac), 10, 5, frac > 0.5 ? '#57b447' : frac > 0.25 ? '#ffc43d' : '#e53b2c', 2.5);
  }
  c.bal.tex.needsUpdate = true; c.lastBal = c.pat;
}

const sameToast = (a, line) => a.bread === line.bread && a.ings.join() === line.ings.join();
function findCustomer(test) { let best = null; run.cust.forEach((c) => { if (c && !c.leave && c.age > 0.3 && c.lines.some((l) => !l.done && test(l))) { if (!best || c.pat < best.pat) best = c; } }); return best; }
function serve(c, line) {
  line.done = true; c.bounce = 0.45;
  if (c.lines.every((l) => l.done)) {
    c.leave = 'happy'; c.lt = 0;
    const sale = Math.round(c.lines.reduce((a, l) => a + l.price, 0) * (has('neon') ? 1.1 : 1));
    const tip = Math.round(sale * (has('saksi') ? 0.5 : 0.35) * Math.max(0, c.pat / c.patMax));
    run.earned += sale + tip; run.happy++; run.chef = { mood: 'happy', t: 1.6 };
    floatText('+₺' + (sale + tip), CX[c.slot], 4.0, CZ + 1); sparkle(CX[c.slot], 3.0, CZ + 1); sfx('done'); updateHud();
  } else sfx('part');
  paintBalloon(c);
}
function deliverToast(toast, fromPos) {
  const c = findCustomer((l) => l.kind === 'toast' && sameToast(toast, l)); if (!c) return false;
  const line = c.lines.find((l) => !l.done && l.kind === 'toast' && sameToast(toast, l));
  const t = MD.buildToast(toast.bread, toast.ings, 'cooked'); fly(t, fromPos, new THREE.Vector3(CX[c.slot], 2.6, CZ + 0.8), 0.35);
  serve(c, line); return true;
}

/* ---- tahta görünümü ---- */
function setBoardView(b) {
  const st = board.userData.stack; while (st.children.length) st.remove(st.children[0]);
  if (!b) return;
  const bread = MD.buildBread(b.bread, 1.45); st.add(bread);
  const n = b.ings.length;
  b.ings.forEach((id, i) => { const it = MD.buildIngredient(id, 1.25); it.position.set((i - (n - 1) / 2) * 0.62, 0.17 + i * 0.01, 0.08 + (i % 2) * 0.06); it.rotation.y = i * 1.3; st.add(it); });
}
function setPlate(i, toast) {
  if (W3.plateToast[i]) { W3.plates[i].remove(W3.plateToast[i]); W3.plateToast[i] = null; }
  if (toast) { const t = MD.buildToast(toast.bread, toast.ings, 'cooked'); t.position.set(0, 0.1, 0); t.scale.setScalar(1.05); W3.plates[i].add(t); W3.plateToast[i] = t; }
}

/* ---- dokunuşlar ---- */
function bump(obj) { if (obj) obj.userData.bump = 0.18; }
function tapBread(id) {
  bump(W3.baskets[id]);
  if (!has(id)) { showMsg(D.BREADS[id].short + ' markette satılıyor.'); AU.play('warn'); return; }
  if (run.board) { showMsg('Tahta dolu. Önce tostu makineye koy.'); AU.play('warn'); return; }
  run.board = { bread: id, ings: [] }; setBoardView(run.board); run.boardPop = 0.25; sfx('bread');
}
function tapIng(id) {
  bump(W3.tubs[id]);
  if (!has(id)) { showMsg(D.INGS[id].name + ' markette satılıyor.'); AU.play('warn'); return; }
  if (!run.board) { showMsg('Önce bir ekmek seç.'); AU.play('warn'); return; }
  if (run.board.ings.includes(id)) { showMsg(D.INGS[id].name + ' zaten var.'); AU.play('warn'); return; }
  run.board.ings.push(id); run.board.ings.sort(); setBoardView(run.board); run.boardPop = 0.25; sfx('ingredient', run.board.ings.length);
}
function tapBoard() {
  bump(board); const b = run.board; if (!b) return;
  if (!b.ings.length) { showMsg('Malzemesiz tost makineye girmez.'); AU.play('warn'); return; }
  const i = run.machines.findIndex((m, k) => k < machineCount() && m.s === 'empty');
  if (i < 0) { showMsg('Makinelerin hepsi dolu!'); AU.play('warn'); return; }
  const m = run.machines[i]; m.s = 'cooking'; m.t = 0; m.toast = { bread: b.bread, ings: b.ings.slice() }; m.vis = '';
  const t = MD.buildToast(b.bread, b.ings, 'raw'); W3.machines[i].setToast(t);
  fly(MD.buildToast(b.bread, b.ings, 'raw'), worldOf(board).add(new THREE.Vector3(0, 0.6, 0)), worldOf(W3.machines[i].group).add(new THREE.Vector3(0, 1.4, 0)), 0.28);
  run.board = null; setBoardView(null); sfx('place');
}
function tapCancel() { if (run.board) { run.board = null; setBoardView(null); AU.play('tap'); } }
function emptyMachine(i) { const m = run.machines[i]; m.s = 'empty'; m.t = 0; m.toast = null; W3.machines[i].setToast(null); }
function tapMachine(i) {
  bump(W3.machines[i].group);
  if (i >= machineCount()) { showMsg('3. tost makinesi markette satılıyor.'); AU.play('warn'); return; }
  const m = run.machines[i], pos = worldOf(W3.machines[i].group).add(new THREE.Vector3(0, 1.3, 0));
  if (m.s === 'ready') {
    if (deliverToast(m.toast, pos)) { emptyMachine(i); return; }
    const p = run.plates.findIndex((q) => !q);
    if (p < 0) { showMsg('Tabaklar dolu! İstenmeyen tostu çöpe at.'); AU.play('warn'); return; }
    const tt = m.toast; run.plates[p] = tt; emptyMachine(i);
    fly(MD.buildToast(tt.bread, tt.ings, 'cooked'), pos, worldOf(W3.plates[p]).add(new THREE.Vector3(0, 0.5, 0)), 0.3); setPlate(p, tt); sfx('place');
  } else if (m.s === 'burnt') { emptyMachine(i); run.chef = { mood: 'angry', t: 1.4 }; showMsg('Yanan tost çöpe gitti.'); sfx('burn'); }
  else if (m.s === 'cooking') { showMsg('Tost daha pişmedi.'); AU.play('warn'); }
}
function tapPlate(i) {
  bump(W3.plates[i]); const t = run.plates[i]; if (!t) return;
  if (deliverToast(t, worldOf(W3.plates[i]).add(new THREE.Vector3(0, 0.6, 0)))) { run.plates[i] = null; setPlate(i, null); return; }
  if (run.plateArm[i] > 0) { run.plates[i] = null; run.plateArm[i] = 0; setPlate(i, null); showMsg('Tost çöpe gitti.'); sfx('burn'); }
  else { run.plateArm[i] = 2.6; showMsg('İsteyen yok. Çöpe atmak için bir daha dokun.'); AU.play('warn'); }
}
function tapDrink(id) {
  bump(W3.drinks[id]);
  if (!has(id)) { showMsg(D.DRINKS[id].name + ' markette satılıyor.'); AU.play('warn'); return; }
  const c = findCustomer((l) => l.kind === 'drink' && l.id === id);
  if (!c) { showMsg(D.DRINKS[id].name.split(' ')[0] + ' isteyen yok.'); AU.play('warn'); return; }
  const line = c.lines.find((l) => !l.done && l.kind === 'drink' && l.id === id);
  const d = MD.buildDrink(id); fly(d, worldOf(W3.drinks[id]).add(new THREE.Vector3(0, 1, 0)), new THREE.Vector3(CX[c.slot], 2.2, CZ + 0.8), 0.35);
  serve(c, line);
}

/* ---- güncelleme ---- */
function update(dt) {
  if (run.chef.t > 0) { run.chef.t -= dt; if (run.chef.t <= 0) run.chef.mood = 'normal'; }
  for (let i = 0; i < 3; i++) if (run.plateArm[i] > 0) run.plateArm[i] -= dt;
  if (run.t > 0) run.t = Math.max(0, run.t - dt);
  run.boardPop = Math.max(0, run.boardPop - dt);
  board.userData.stack.scale.setScalar(1 + run.boardPop * 0.6);
  cancel.visible = !!run.board;

  run.machines.forEach((m, i) => {
    const api = W3.machines[i], p = worldOf(api.group);
    if (m.s === 'cooking') {
      m.t += dt; if (Math.random() < dt * 8) puff(p.x + rand(-0.6, 0.6), p.y + 1.1, p.z + rand(-0.4, 0.4), 0xffffff, rand(0.4, 0.7), 1.1, 0.9);
      const vis = m.t / cookTime() > 0.55 ? 'cooked' : 'raw'; if (vis !== m.vis && api.toast) { m.vis = vis; }
      if (m.t >= cookTime()) { m.s = 'ready'; m.t = 0; sfx('ready'); }
    } else if (m.s === 'ready') {
      m.t += dt; if (Math.random() < dt * 5) sparkle(p.x + rand(-0.7, 0.7), p.y + 1.4, p.z);
      if (m.t >= D.BURN) { m.s = 'burnt'; m.t = 0; sfx('burn'); showMsg('YANDI!'); run.chef = { mood: 'angry', t: 1.2 }; }
    } else if (m.s === 'burnt') { if (Math.random() < dt * 9) puff(p.x + rand(-0.6, 0.6), p.y + 1.2, p.z, 0x2a1e1a, rand(0.6, 1.0), 1.3, 1.1); }
    const tm = api.group.children.find((c) => c.userData.toast);
    if (tm) { const st = m.s === 'burnt' ? 'burnt' : (m.s === 'ready' || m.vis === 'cooked') ? 'cooked' : 'raw'; if (tm.userData.cur !== st) { tm.userData.cur = st; tm.userData.setState(st); } }
    api.update(m.s, m.s === 'cooking' ? m.t / cookTime() : 1, time);
  });

  const rate = S.day === 1 ? 0.6 : 1;
  run.cust.forEach((c, i) => {
    if (!c) { run.slotDelay[i] -= dt; return; }
    c.age += dt; if (c.bounce > 0) c.bounce -= dt;
    if (c.leave) { c.lt += dt; if (c.lt > 0.01 && c.lastBal !== -2) { c.lastBal = -2; paintBalloon(c); } if (c.lt > 1.6) { removeCust(c); run.cust[i] = null; run.slotDelay[i] = rand(1.5, 4); } return; }
    c.pat -= dt * rate;
    if (c.lastBal - c.pat > c.patMax * 0.02) paintBalloon(c);
    if (c.pat <= 0) { c.pat = 0; c.leave = 'angry'; c.lt = 0; run.lost++; run.chef = { mood: 'angry', t: 1.4 }; sfx('angry'); c.lastBal = 0; paintBalloon(c); }
  });
  if (run.t > 0) {
    run.spawnCd -= dt;
    if (run.spawnCd <= 0) { const free = [0, 1, 2].filter((i) => !run.cust[i] && run.slotDelay[i] <= 0); if (free.length) { spawnCustomer(pick(free)); run.spawnCd = S.day === 1 ? 7 : 3.5; } }
  } else if (run.cust.every((c) => !c)) { run.ending += dt; if (run.ending > 0.8) finishDay(); }
  updateHud();
}

function finishDay() {
  const goal = D.goal(S.day), e = run.earned, stars = e >= goal * 1.8 ? 3 : e >= goal * 1.4 ? 2 : e >= goal ? 1 : 0;
  sum = { day: S.day, goal, earned: e, happy: run.happy, lost: run.lost, stars, win: e >= goal };
  S.money += e; if (sum.win) S.day++; save();
  clearRun(); menuCust.forEach((c) => (c.group.visible = false));
  showSummary(); sfx(sum.win ? 'dayWin' : 'dayLose');
}

/* ---- animasyon (sahne) ---- */
function animate(dt) {
  // usta
  const cm = run ? run.chef.mood : scr === 'menu' ? 'happy' : 'normal';
  chef.setFace(cm, (time * 1000) % 4100 < 130);
  chef.group.position.y = Math.sin(time * 2) * 0.03 + (cm === 'happy' ? Math.abs(Math.sin(time * 10)) * 0.08 : 0);
  chef.group.rotation.z = cm === 'angry' ? Math.sin(time * 38) * 0.04 : 0;
  menuCust.forEach((c, i) => { c.setFace(i % 2 ? 'normal' : 'happy', (time * 1000 + i * 700) % 3400 < 130); c.group.position.y = Math.sin(time * 2.2 + i) * 0.03; });
  if (run) run.cust.forEach((c) => {
    if (!c) return; const m = c.model, ease = Math.min(1, c.age / 0.4), e = 1 - Math.pow(1 - ease, 3);
    let y = -3 * (1 - e), x = CX[c.slot];
    if (c.leave) { const k = Math.min(1, Math.max(0, (c.lt - 0.95) / 0.55)); y -= k * 3.2; if (c.leave === 'angry') x += Math.sin(time * 40) * 0.07 * Math.max(0, 1 - c.lt); if (c.leave === 'happy') y += Math.abs(Math.sin(time * 14)) * 0.22 * Math.max(0, 1 - c.lt / 0.9); }
    if (c.bounce > 0) y += Math.abs(Math.sin(time * 16)) * 0.16;
    m.group.position.set(x, y + Math.sin(time * 2.2 + c.slot) * 0.03, CZ);
    const frac = c.pat / c.patMax, mood = c.leave === 'angry' ? 'angry' : c.leave === 'happy' ? 'happy' : frac > 0.55 ? 'happy' : frac > 0.25 ? 'normal' : 'angry';
    m.setFace(mood, (time * 1000 + c.slot * 900) % 3400 < 130);
    const fade = c.leave && c.lt > 0.95 ? 1 - Math.min(1, (c.lt - 0.95) / 0.55) : e;
    c.bal.sprite.material.opacity = fade; c.bal.sprite.position.y = 5.2 + (1 - e) * -0.6;
  });
  // parçacıklar
  parts = parts.filter((p) => { p.life -= dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; if (p.g) p.vy -= p.g * dt; const a = Math.max(0, p.life / p.max); p.s.material.opacity = a * 0.85; p.s.scale.setScalar(p.size * (1 + (1 - a) * p.grow)); if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); return false; } return true; });
  floaters = floaters.filter((f) => { f.life -= dt; f.s.position.y += dt * 0.9; f.s.material.opacity = Math.min(1, f.life * 2); if (f.life <= 0) { scene.remove(f.s); f.s.material.map.dispose(); f.s.material.dispose(); return false; } return true; });
  flies = flies.filter((f) => { f.t += dt; const k = Math.min(1, f.t / f.dur), e = k * k * (3 - 2 * k); f.obj.position.lerpVectors(f.from, f.to, e); f.obj.position.y += Math.sin(k * Math.PI) * 1.2; f.obj.rotation.y += dt * 8; f.obj.scale.setScalar(1.35 * (1 - 0.5 * k * k)); if (k >= 1) { scene.remove(f.obj); return false; } return true; });
  // basılınca çökme
  interactives.forEach((o) => { const b = o.userData.bump; if (b > 0) { o.userData.bump = Math.max(0, b - dt); const k = Math.sin((o.userData.bump / 0.18) * Math.PI); o.scale.set(1 + 0.05 * k, 1 - 0.1 * k, 1 + 0.05 * k); } else if (o.scale.y !== 1) o.scale.set(1, 1, 1); });
  // öğretici halka
  updateTutorial();
}

/* ---- ilk gün rehberi ---- */
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; ring.visible = false; ring.renderOrder = 5; scene.add(ring);
function tutorialTarget() {
  if (!run || !run.tutorial) return null;
  const c = run.cust.filter((x) => x && !x.leave).sort((a, b) => a.pat - b.pat)[0];
  const rm = run.machines.findIndex((m, i) => i < machineCount() && m.s === 'ready');
  if (rm >= 0) return { o: W3.machines[rm].group, txt: 'Hazır! Makineye dokun, tost servise gitsin' };
  if (!c) return { o: null, txt: 'Müşteri bekleniyor…' };
  const line = c.lines.find((l) => !l.done); if (!line) return { o: null, txt: '' };
  if (line.kind === 'drink') return { o: W3.drinks[line.id], txt: 'İçecek kutusuna dokun' };
  const b = run.board;
  if (run.machines.some((m) => m.s === 'cooking' && m.toast && sameToast(m.toast, line))) return { o: null, txt: 'Tost pişiyor… hazır olunca makine yeşil yanar' };
  if (!b) return { o: W3.baskets[line.bread], txt: 'Önce balondaki ekmeği seç' };
  if (b.bread !== line.bread || b.ings.some((x) => !line.ings.includes(x))) return { o: cancel, txt: 'Yanlış oldu. “vazgeç” ile ekmeği geri at' };
  const need = line.ings.find((x) => !b.ings.includes(x));
  if (need) return { o: W3.tubs[need], txt: 'Şimdi malzemeyi ekle' };
  return { o: board, txt: 'Tahtaya dokun: tost makineye girsin' };
}
function updateTutorial() {
  const tg = tutorialTarget(), h = $('#hint');
  if (!tg || scr !== 'play') { ring.visible = false; h.classList.add('hidden'); return; }
  if (tg.txt) { h.textContent = tg.txt; h.classList.remove('hidden'); } else h.classList.add('hidden');
  if (tg.o) { const p = worldOf(tg.o); ring.position.set(p.x, TOP + 0.06, p.z); const s = 1 + 0.12 * Math.sin(time * 7); ring.scale.set(s, s, s); ring.material.color.setHex(Math.sin(time * 7) > 0 ? 0xffffff : 0xff3b30); ring.visible = true; } else ring.visible = false;
}

/* ================= ARAYÜZ (DOM) ================= */
const hudEl = { day: $('#hud-day b'), time: $('#hud-time b'), money: $('#hud-money b'), bar: $('#hud-money .goal i'), goalTxt: $('#hud-money .goal span') };
let hudKey = '';
function updateHud(force) {
  const r = run; if (!r) return;
  const goal = D.goal(S.day), key = [S.day, Math.ceil(r.t), r.earned].join('|');
  if (key === hudKey && !force) return; hudKey = key;
  hudEl.day.textContent = S.day; hudEl.time.textContent = Math.ceil(r.t) + ' sn'; hudEl.money.textContent = '₺' + (S.money + r.earned);
  hudEl.bar.style.width = Math.min(100, (r.earned / goal) * 100) + '%'; hudEl.bar.style.background = r.earned >= goal ? '#57b447' : '#ffc43d';
}
function setScreen(s) {
  scr = s;
  ['menu', 'pause', 'sum', 'market'].forEach((k) => $('#scr-' + k).classList.toggle('hidden', !(s === k)));
  $('#hud').classList.toggle('hidden', !(s === 'play' || s === 'pause'));
  if (s !== 'play') { $('#hint').classList.add('hidden'); }
  if (s === 'menu') { menuCust.forEach((c) => (c.group.visible = true)); const mm = $('#menu-money'); mm.classList.toggle('hidden', !hasProgress()); mm.textContent = 'Kasa ₺' + S.money; $('#m-start').textContent = hasProgress() ? `Devam et: Gün ${S.day}` : 'Dükkânı aç'; $('#m-reset').textContent = 'Baştan başla'; resetArm = 0; }
  if (s === 'play') { camTipShow(); }
}
function sndIcon() { const svg = `<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#fff" stroke="#3a2012" stroke-width="2" stroke-linejoin="round"/>${S.sound ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#3a2012" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M15 9l6 6M21 9l-6 6" stroke="#3a2012" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`; $('#btn-snd').innerHTML = svg; $('#btn-snd2').innerHTML = svg; }
function toggleSound() { S.sound = !S.sound; AU.on = S.sound; save(); sndIcon(); if (S.sound) AU.play('tap'); }
sndIcon();
$('#btn-snd').onclick = toggleSound; $('#btn-snd2').onclick = toggleSound;
$('#btn-cam').onclick = () => { resetCam(); AU.play('tap'); };
$('#btn-pause').onclick = () => { setScreen('pause'); AU.play('tap'); };
$('#p-resume').onclick = () => { setScreen('play'); AU.play('tap'); };
$('#p-menu').onclick = () => { clearRun(); setScreen('menu'); AU.play('tap'); };
$('#m-start').onclick = () => { AU.unlock(); startDay(); };
$('#m-market').onclick = () => { AU.unlock(); AU.play('tap'); marketFrom = 'menu'; openMarket(); };
$('#m-reset').onclick = () => { AU.play('tap'); if (resetArm > 0) { S = freshSave(S.sound); save(); refreshWorld(); setScreen('menu'); showMsg('Yeni oyun başladı.'); } else { resetArm = 3; $('#m-reset').textContent = 'Emin misin? Tekrar dokun'; } };
$('#s-market').onclick = () => { AU.play('tap'); marketFrom = 'sum'; openMarket(); };
$('#s-next').onclick = () => { AU.play('tap'); startDay(); };
$('#k-back').onclick = () => { AU.play('tap'); if (marketFrom === 'sum') { setScreen('sum'); } else setScreen('menu'); };

function star(on) { return `<svg viewBox="0 0 100 100"><path d="M50 6l13 31 33 3-25 22 8 33-29-18-29 18 8-33L4 40l33-3z" fill="${on ? '#ffc43d' : '#d9d0bd'}" stroke="#3a2012" stroke-width="6" stroke-linejoin="round"/></svg>`; }
function showSummary() {
  setScreen('sum');
  const t = $('#s-title'); t.textContent = sum.win ? `Gün ${sum.day} tamam!` : 'Hedefe az kaldı'; t.className = sum.win ? 'ok' : 'red';
  $('#s-stars').innerHTML = [0, 1, 2].map((i) => star(i < sum.stars)).join('');
  $('#s-earn').textContent = `₺${sum.earned} / ₺${sum.goal}`; $('#s-happy').textContent = sum.happy; $('#s-lost').textContent = sum.lost; $('#s-money').textContent = '₺' + S.money;
  $('#s-next').textContent = sum.win ? 'Sonraki gün' : 'Tekrar dene';
}

/* ---- market ---- */
function openMarket() { setScreen('market'); renderMarket(); }
function renderMarket() {
  $('#k-money').textContent = '₺' + S.money;
  const tabs = $('#k-tabs'); tabs.innerHTML = '';
  D.TABS.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; b.className = tab === i ? 'on' : ''; b.onclick = () => { tab = i; AU.play('tap'); renderMarket(); }; tabs.appendChild(b); });
  const cards = $('#k-cards'); cards.innerHTML = '';
  D.SHOP.filter((s) => s.tab === tab).forEach((it) => {
    const own = has(it.id), can = S.money >= it.price, el = document.createElement('div'); el.className = 'card' + (own ? ' own' : '');
    const cv = document.createElement('canvas'); cv.width = cv.height = 220; const g = cv.getContext('2d'); A.item(g, it.id, 110, 112, 150);
    const h = document.createElement('h3'); h.textContent = it.name; const p = document.createElement('p'); p.textContent = it.desc;
    el.append(cv, h, p);
    if (own) { const t = document.createElement('div'); t.className = 'own-tag'; t.textContent = 'Dükkânda ✓'; el.appendChild(t); }
    else { const b = document.createElement('button'); b.className = 'btn green'; b.textContent = '₺' + it.price; b.disabled = !can; b.onclick = () => { if (!can) return; S.money -= it.price; S.owned[it.id] = true; save(); refreshWorld(); sfx('buy'); renderMarket(); }; el.appendChild(b); }
    cards.appendChild(el);
  });
}

/* ================= KAMERA ================= */
const cam = { az: 0, pol: 0.95, zoom: 1, tgt: new THREE.Vector3(0.2, 1.7, 2.0) };
const camGoal = { az: 0, pol: 0.95, zoom: 1 };
let fitDist = 20, VW = 0, VH = 0;
function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(VW, VH, false);
  camera.aspect = VW / VH; camera.updateProjectionMatrix();
  const t = Math.tan((camera.fov * Math.PI) / 360); fitDist = Math.max(10.4 / (t * camera.aspect), 8.2 / t);
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', resize); resize();
function resetCam() { camGoal.az = 0; camGoal.pol = 0.95; camGoal.zoom = 1; }
function applyCam(dt) {
  const k = 1 - Math.pow(0.0006, dt);
  cam.az += (camGoal.az - cam.az) * k; cam.pol += (camGoal.pol - cam.pol) * k; cam.zoom += (camGoal.zoom - cam.zoom) * k;
  let az = cam.az; if (scr === 'menu') az += Math.sin(time * 0.3) * 0.12;
  const d = fitDist * cam.zoom;
  camera.position.set(cam.tgt.x + d * Math.sin(cam.pol) * Math.sin(az), cam.tgt.y + d * Math.cos(cam.pol), cam.tgt.z + d * Math.sin(cam.pol) * Math.cos(az));
  camera.lookAt(cam.tgt);
}
let tipTimer = 0; function camTipShow() { if (S.day > 1) return; const t = $('#camtip'); t.classList.remove('hidden'); t.style.opacity = 1; tipTimer = 6; }

/* ---- giriş: sürükle = kamera, dokun = etkileşim ---- */
const ptrs = new Map(); let downAt = 0, moved = 0, pinch0 = 0, zoom0 = 1;
canvas.addEventListener('pointerdown', (e) => { AU.unlock(); canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptrs.size === 1) { downAt = performance.now(); moved = 0; } if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = camGoal.zoom; moved = 99; } });
canvas.addEventListener('pointermove', (e) => {
  const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) camGoal.zoom = clamp(zoom0 * (pinch0 / d), 0.5, 1.25); return; }
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 10) { camGoal.az = clamp(camGoal.az - dx * 0.006, -1.15, 1.15); camGoal.pol = clamp(camGoal.pol - dy * 0.005, 0.3, 1.3); cam.az = camGoal.az; cam.pol = camGoal.pol; }
});
canvas.addEventListener('pointerup', (e) => {
  const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (!had) return;
  if (ptrs.size === 0 && moved <= 10 && performance.now() - downAt < 600) pick3d(e.clientX, e.clientY);
  if (ptrs.size < 2) pinch0 = 0;
});
canvas.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); pinch0 = 0; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); camGoal.zoom = clamp(camGoal.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.5, 1.25); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => { const s = 0.12; if (e.key === 'ArrowLeft') camGoal.az = clamp(camGoal.az - s, -1.15, 1.15); if (e.key === 'ArrowRight') camGoal.az = clamp(camGoal.az + s, -1.15, 1.15); if (e.key === 'ArrowUp') camGoal.pol = clamp(camGoal.pol - s, 0.3, 1.3); if (e.key === 'ArrowDown') camGoal.pol = clamp(camGoal.pol + s, 0.3, 1.3); if (e.key === 'r') resetCam(); });
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick3d(x, y) {
  if (scr !== 'play' || !run) return;
  ndc.set((x / VW) * 2 - 1, -(y / VH) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(interactives.filter((o) => o.visible), true);
  for (const h of hits) { let o = h.object; while (o && !o.userData.act) o = o.parent; if (o) { o.userData.act(); return; } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && scr === 'play') setScreen('pause'); });

/* ================= DÖNGÜ ================= */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
  if (msgT > 0) { msgT -= dt; const m = $('#msg'); if (msgT < 0.3) m.style.opacity = Math.max(0, msgT / 0.3); if (msgT <= 0) m.classList.add('hidden'); }
  if (tipTimer > 0) { tipTimer -= dt; if (tipTimer <= 0) $('#camtip').style.opacity = 0; }
  if (resetArm > 0) { resetArm -= dt; if (resetArm <= 0 && scr === 'menu') $('#m-reset').textContent = 'Baştan başla'; }
  if (scr === 'play' && run) update(dt);
  if (run && scr === 'pause') { /* durdu */ }
  animate(scr === 'pause' ? 0 : dt);
  applyCam(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

window.__SB3 = { get run() { return run; }, get S() { return S; }, get scr() { return scr; }, startDay, tapBread, tapIng, tapBoard, tapMachine, tapPlate, tapDrink, update: (dt) => { time += dt; if (run) update(dt); animate(dt); }, setScreen, openMarket, refreshWorld, camGoal, THREE, scene, camera, renderer, finishDay };

/* ---------- başlat ---------- */
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('800 24px "Baloo 2"', 'ĞşİıÖç₺'), document.fonts.load('800 24px "Nunito"', 'ĞşİıÖç₺')]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
  setScreen('menu');
  const b = $('#boot'); b.classList.add('hide'); setTimeout(() => b.remove(), 400);
  requestAnimationFrame((t) => { last = t; frame(t); });
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
