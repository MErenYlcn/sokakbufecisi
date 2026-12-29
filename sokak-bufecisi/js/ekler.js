/* 1.7 donanımı: teslim kenarları, arka depo rafı, teslimat paleti, jeneratör, kamera, el araçları, sigorta, klima ve vantilatör.
   Yerel eksen büfeninkidir (kiosk.js). Pasaj x −4.85 ile −2.87 arasındadır; depo rafı pasajın arka yarısında, geçit kapısının dibinde durur. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';
import { Batch, MAT, canvasTex } from './build.js';
import { BACK, REAR, FACE, UST, xb, orta } from './ust.js';
import { salonEnd } from './masa.js';
import { GOODS, BOX, AMBAR } from './biz.js';

const S = (o) => new THREE.MeshStandardMaterial(o), M = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.receiveShadow = true; return q; };
const kutu = (w, h, d) => new THREE.BoxGeometry(w, h, d), sil = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const yazi = (w, h, bg, fg, L) => canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach(([t, s], i) => { c.font = `800 ${s}px "Baloo 2",sans-serif`; c.fillText(t, w / 2, h * (i + 1) / (L.length + 1) + 3, w - 30); }); });
const levha = (w, h, tex) => M(new THREE.PlaneGeometry(w, h), S({ map: tex, roughness: .75, emissive: 0x2a2a2a }));

/* depo rafı ve teslim kenarlarının ölçüleri; çarpışma, yürüyüş ve işlem mesafesi de bunları kullanır */
export const RAF = [-4.84, 5.85, -4.4, 8.95], PALET = [-4.86, 9.35, -3.91, 10.4], JEN = [-4.84, 4.55, -4.25, 5.45];
export const TESLIMK = [{ b: [-3.3, .3, -2.88, 1.6], d: [-3.72, .95], a: Math.PI / 2, y: 1.0 }, { b: [2.02, 5.5, 2.58, 5.88], d: [1.72, 6.2], a: 0, y: 1.0 }];
export const ekKutu = (own, lv) => [TESLIMK[0].b, RAF, ...(own('jenerator') ? [JEN] : []), ...(lv ? [TESLIMK[1].b] : [])];

/* el araçları: kök noktası tutulan yerdedir */
export function buildAlet(k) {
  const g = new THREE.Group(), ah = S({ color: 0xc79a5f, roughness: .7 }), me = S({ color: 0x9aa1a5, roughness: .35, metalness: .7 }), ko = S({ color: 0x23272a, roughness: .5 });
  if (k === 'paspas') { g.add(M(sil(.013, .013, 1.25, 8), ah, 0, -.35, 0), M(sil(.03, .04, .07, 10), ko, 0, -.98, 0)); const ip = S({ color: 0xdfe6e4, roughness: 1 }); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.28, r = .03 + (i % 3) * .022, q = M(sil(.011, .015, .2, 5), ip, Math.cos(a) * r, -1.09, Math.sin(a) * r); q.rotation.set(Math.sin(a) * r * 5, 0, -Math.cos(a) * r * 5); g.add(q); } }
  if (k === 'sprey') { const m = S({ color: 0x3f9a78, roughness: .35 }); const V = (L) => new THREE.LatheGeometry(L.map((q) => new THREE.Vector2(...q)), 48), be = S({ color: 0xf0f3f0, roughness: .4 }); me.side = THREE.DoubleSide;
    g.add(M(V([[0, -.104], [.026, -.104], [.0305, -.1], [.0315, -.096], [.0315, .05], [.03, .06], [.024, .072], [.019, .078]]), m), M(V([[.0325, -.1], [.0325, -.094], [.0315, -.093]]), me), M(V([[.02, .074], [.02, .08], [.014, .084], [0, .084]]), me), M(V([[.0165, .08], [.0165, .098], [.0145, .103], [0, .104]]), be), M(sil(.003, .003, .004, 12).rotateX(Math.PI / 2), S({ color: 0x2a3432 }), 0, .094, .0165));
    /* silindire sarılı etiket: iki yüzünden de okunur */
    const et = canvasTex(1024, 512, (c) => { const q = c.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#f7fbf4'); q.addColorStop(1, '#cfe9d8'); c.fillStyle = q; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#1f6b4a'; c.fillRect(0, 0, 1024, 22); c.fillRect(0, 490, 1024, 22); for (const x of [256, 768]) { c.save(); c.translate(x, 0); c.textAlign = 'center'; c.fillStyle = '#1f6b4a'; c.font = '800 118px "Baloo 2",sans-serif'; c.fillText('FERAH', 0, 178, 400); c.font = '800 44px Nunito,sans-serif'; c.fillText('oda spreyi', 0, 240); for (const [X, Y, a] of [[-62, 372, -.7], [0, 352, 0], [62, 372, .7]]) { c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = '#6fb27f'; c.beginPath(); c.moveTo(0, 66); c.bezierCurveTo(-54, 20, -34, -52, 0, -70); c.bezierCurveTo(34, -52, 54, 20, 0, 66); c.fill(); c.strokeStyle = '#2f7d52'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 66); c.lineTo(0, -40); c.stroke(); c.restore(); } c.restore(); } });
    const lb = M(new THREE.CylinderGeometry(.0319, .0319, .1, 48, 1, true, Math.PI / 2), S({ map: et, roughness: .42 }), 0, -.025, 0); g.add(lb); }
  if (k === 'sondur') { const r = S({ color: 0xc02420, roughness: .32 }); g.add(M(sil(.062, .062, .3, 40), r, 0, -.1, 0), M(new THREE.SphereGeometry(.062, 40, 14, 0, 6.3, 0, 1.57), r, 0, .05, 0), M(sil(.02, .022, .05), me, 0, .125, 0), M(kutu(.02, .012, .12), ko, 0, .16, .03), M(kutu(.02, .01, .1), ko, 0, .185, .03)); const h = new THREE.CatmullRomCurve3([[0, .14, -.02], [-.07, .12, -.03], [-.1, 0, 0], [-.085, -.08, .03]].map((p) => new THREE.Vector3(...p))); g.add(M(new THREE.TubeGeometry(h, 12, .009, 6), ko)); const u = M(sil(.012, .022, .09, 10), ko, -.085, -.11, .045); u.rotation.x = -.35; g.add(u); const e = levha(.075, .1, yazi(128, 170, '#fff8e9', '#a81f1c', [['YANGIN', 30], ['TÜPÜ', 30]])); e.position.set(0, -.1, .0635); g.add(e); }
  if (k === 'bez') { /* katlanmış mikrofiber bez */ const m = S({ roughness: 1, map: canvasTex(128, 128, (c) => { c.fillStyle = '#3f86b4'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 4) for (let j = 0; j < 128; j += 4) { c.fillStyle = (i + j) % 8 ? 'rgba(255,255,255,.07)' : 'rgba(0,20,50,.12)'; c.fillRect(i, j, 3, 3); } c.strokeStyle = '#dcebf3'; c.lineWidth = 5; c.strokeRect(9, 9, 110, 110); }) }); g.add(M(new RoundedBoxGeometry(.2, .014, .16, 3, .006), m, 0, .008, 0), M(new RoundedBoxGeometry(.192, .013, .15, 3, .006), m, .003, .021, .002)); }
  if (k === 'supurge') { /* saplı çalı süpürgesi: kök noktası sapın ortasında */
    g.add(M(sil(.013, .013, 1.0, 12), S({ color: 0xc8402c, roughness: .45 }), 0, -.12, 0), M(new THREE.SphereGeometry(.017, 12, 8), S({ color: 0xc8402c, roughness: .45 }), 0, .385, 0), M(new RoundedBoxGeometry(.3, .06, .055, 3, .02), S({ color: 0x2f6f9a, roughness: .5 }), 0, -.64, 0)); const kl = [S({ color: 0xe4b84a, roughness: 1 }), S({ color: 0xcf9a32, roughness: 1 })];
    for (let i = 0; i < 44; i++) { const x = (i % 11 - 5) * .0265, z = ((i / 11 | 0) - 1.5) * .013, q = M(sil(.0042, .0062, .22, 5), kl[i % 2], x * 1.14, -.77, z * 1.5); q.rotation.set(z * 4, 0, x * .85); g.add(q); } }
  if (k === 'terlik') { /* ev terliği: taban, tüylü bant */
    const s = new THREE.Shape(); s.moveTo(-.03, -.125); s.bezierCurveTo(-.055, -.13, -.045, -.03, -.05, .04); s.bezierCurveTo(-.056, .13, .05, .15, .05, .045); s.bezierCurveTo(.05, -.02, .045, -.13, .03, -.125); s.bezierCurveTo(.015, -.14, -.015, -.14, -.03, -.125); const e = (d, b, m, y) => { const q = M(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 18 }), m, 0, y, 0); q.rotation.x = -Math.PI / 2; g.add(q); }; e(.012, .004, S({ color: 0x2a1c17, roughness: .9 }), -.02); e(.006, .003, S({ color: 0x8e4a5c, roughness: 1 }), -.004);
    const b = M(new THREE.CylinderGeometry(.054, .058, .085, 24, 1, true, -Math.PI / 2, Math.PI), S({ color: 0x9c2444, roughness: .95, side: THREE.DoubleSide }), 0, .0, -.05); b.rotation.x = Math.PI / 2; b.rotation.y = 0; b.rotation.z = Math.PI; b.scale.set(1, 1, .95); g.add(b); g.add(M(new THREE.SphereGeometry(.02, 16, 12), S({ color: 0xc9a2ac, roughness: 1 }), 0, .062, -.05)); }
  if (k === 'tabanca') { /* oyuncak su tabancası: namlu −z yönünde */
    const sr = S({ color: 0x2aa06a, roughness: .3 }), tu = S({ color: 0xf08a24, roughness: .3 }), su = S({ color: 0x8fd4ee, roughness: .1, transparent: true, opacity: .7 }); g.add(M(new RoundedBoxGeometry(.045, .07, .2, 4, .018), sr, 0, .02, -.03), M(sil(.013, .017, .09, 16).rotateX(Math.PI / 2), tu, 0, .03, -.17), M(sil(.034, .034, .13, 24).rotateX(Math.PI / 2), su, 0, .088, -.02), M(sil(.02, .02, .02, 18).rotateX(Math.PI / 2), tu, 0, .088, .055)); const sp = M(new RoundedBoxGeometry(.036, .12, .052, 4, .014), sr, 0, -.055, .045); sp.rotation.x = -.25; const te = M(new THREE.TorusGeometry(.022, .004, 8, 20), tu, 0, -.022, -.005); te.rotation.y = Math.PI / 2; g.add(sp, te); }
  if (k === 'duduk') { /* hakem düdüğü ve ipi */
    const m = S({ color: 0xd9a92c, roughness: .22, metalness: .85 }); g.add(M(sil(.022, .022, .024, 28).rotateZ(Math.PI / 2), m, 0, 0, 0), M(kutu(.022, .014, .05), m, 0, .014, .03), M(kutu(.012, .004, .012), ko, 0, .0225, .012)); g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.02, -.01], [-.05, -.07, -.02], [-.02, -.13, 0], [.04, -.09, .01], [.01, -.025, -.012]].map((p) => new THREE.Vector3(...p))), 24, .003, 6), S({ color: 0x9e2222, roughness: .9 }))); }
  g.traverse((o) => { o.castShadow = false; }); return g;
}
/* kovalama aletlerinin durduğu boyalı kova */
function kovaKur(K, g) { const o = new THREE.Group(), m = S({ color: 0x9e2a22, roughness: .4, side: THREE.DoubleSide }), me = S({ color: 0xb9bfc3, roughness: .35, metalness: .75 }); o.position.set(2.29, 0, 4.93); o.add(M(new THREE.LatheGeometry([[0, .012], [.13, .012], [.175, .36], [.182, .364], [.17, .36]].map((p) => new THREE.Vector2(...p)), 32), m), M(new THREE.TorusGeometry(.177, .006, 8, 40).rotateX(Math.PI / 2), me, 0, .362, 0), M(new THREE.TorusGeometry(.142, .005, 8, 40).rotateX(Math.PI / 2), me, 0, .07, 0)); const e = M(new THREE.CylinderGeometry(.1625, .148, .13, 32, 1, true, Math.PI - .75 + .35, 1.5), S({ roughness: .7, map: yazi(512, 150, '#fff3d8', '#8a2824', [['KOVALAMA', 74], ['TAKIMI', 60]]) }), 0, .215, 0); e.position.y = .2; o.add(e); o.traverse((q) => { q.castShadow = false; }); g.add(o); K.kova = o; }
/* kancalar: mutfağın arka duvarında, kapının iki yanında */
export const KANCA = { paspas: [2.1, 1.98, 5.3], sprey: [.81, 1.5, 5.31], sondur: [.81, .95, 5.3], bez: [1.71, .625, 2.6], supurge: [2.4, .43, 4.95], terlik: [2.35, .3, 4.93], tabanca: [2.22, .39, 4.93], duduk: [2.29, .29, 4.728] };
/* aletin kancadaki duruşu: [x, y, z] dönüşü */
export const DURUS = { paspas: [0, 0, 0], bez: [0, 0, 0], supurge: [Math.PI, 1.3, 0], terlik: [-Math.PI / 2, 0, Math.PI / 2], tabanca: [-Math.PI / 2, 0, 0], duduk: [0, 0, Math.PI] };

export function buildEkler(K, g) {
  const E = new THREE.Group(); g.add(E); K.ekler = E; const B = new Batch(1e6), MT = 0x8f979b, W = 0xefe9dc, R = 0x7c1f1b; B.f = null;
  /* pasajdaki teslim kenarı: duvara dayalı, ısıtma lambalı raf */
  const rafT = (B, [x0, z0, x1, z1], yan) => {
    B.box('paint', x0, 0, z0, x1, .92, z1, R); B.box('stone', x0 - .03, .92, z0 - .03, x1 + (yan ? 0 : .03), .97, z1 + .03, 0xf0ebe0); const y = 1.55; B.box('metal', x0 + .03, y, z0, x1, y + .05, z1, MT);
    for (const [x, z] of yan ? [[x0 + .04, z0 + .02], [x0 + .04, z1 - .05]] : [[x0 + .02, z1 - .06], [x1 - .05, z1 - .06]]) B.box('metal', x, .97, z, x + .03, y, z + .03, MT); const n = 3; for (let i = 0; i < n; i++) { const X = yan ? (x0 + x1) / 2 : x0 + (i + .5) * (x1 - x0) / n, Z = yan ? z0 + (i + .5) * (z1 - z0) / n : (z0 + z1) / 2; B.box('lit', X - .05, y - .015, Z - .05, X + .05, y, Z + .05, 0xffb468); B.box('metal', X - .14, .97, Z - .15, X + .14, .975, Z + .15, 0xc4c9cc); }
  };
  rafT(B, TESLIMK[0].b, true);
  /* depo rafı: dört kat, sac; altı ızgara, yanında uyarı levhası */
  { const [x0, z0, x1, z1] = RAF; for (const x of [x0, x1 - .03]) for (const z of [z0, (z0 + z1) / 2, z1 - .03]) B.box('metal', x, 0, z, x + .03, 2.12, z + .03, 0x4f6f8a); for (let i = 0; i < 4; i++) B.box('metal', x0, .14 + i * .48, z0, x1, .17 + i * .48, z1, 0xc6ccd0); }
  /* teslimat paleti: geçitte, pasajın arka ağzında */
  { const [x0, z0, x1, z1] = PALET; for (let i = 0; i < 6; i++) B.box('wood', x0 + i * (x1 - x0 - .12) / 5, .07, z0, x0 + i * (x1 - x0 - .12) / 5 + .12, .09, z1, 0xb98f5e); for (const z of [z0, (z0 + z1) / 2 - .04, z1 - .08]) B.box('wood', x0, 0, z, x1, .07, z + .08, 0x9a7446); }
  B.flush(E, MAT, { lit: 1, noCast: 1 });
  { const a = levha(1.26, .24, yazi(504, 96, '#8a2824', '#fff3d8', [['TESLİM KENARI', 42], ['Numaran hazır olunca buradan al', 23]])); a.position.set(-2.9, 2.27, .9); a.rotation.y = -Math.PI / 2; E.add(a); const a2 = levha(.4, .24, yazi(200, 120, '#8a2824', '#fff3d8', [['TESLİM', 44], ['KENARI', 40]])); a2.position.set(-3.09, 1.68, .29); a2.rotation.y = Math.PI; E.add(a2);
    const b = levha(.9, .3, yazi(360, 120, '#23405a', '#ffffff', [['DEPO', 52]])); b.position.set(-4.835, 2.36, 7.4); b.rotation.y = Math.PI / 2; E.add(b); const c = levha(.9, .3, yazi(360, 120, '#f0c23a', '#2a1710', [['MAL KABUL', 48], ['Koli bırakma yeri', 22]])); c.position.set(-4.835, 2.36, 8.72); c.rotation.y = Math.PI / 2; E.add(c); }
  K.tes = TESLIMK.map((t) => { const o = new THREE.Group(); o.position.set((t.b[0] + t.b[2]) / 2, .975, (t.b[1] + t.b[3]) / 2); o.rotation.y = t.a; g.add(o); return o; });
  K.tes2 = new THREE.Group(); { const b = new Batch(1e6); b.f = null; rafT(b, TESLIMK[1].b, false); b.flush(K.tes2, MAT, { lit: 1, noCast: 1 }); const a = levha(.56, .2, yazi(336, 120, '#8a2824', '#fff3d8', [['TESLİM KENARI', 42]])); a.position.set(2.3, 1.76, BACK + .035); K.tes2.add(a); } g.add(K.tes2);

  /* depodaki koliler: ürün başına tek ağ, simgesi kolinin yüzünde */
  K.koli = new THREE.Group(); g.add(K.koli); const kar = S({ color: 0xb98a55, roughness: .95 }), ick = new Map(), ic = (u) => { if (!ick.has(u)) { const t = new THREE.TextureLoader().load(u); t.colorSpace = THREE.SRGBColorSpace; ick.set(u, S({ map: t, transparent: true, roughness: .9 })); } return ick.get(u); };
  const cg = kutu(.36, .3, .43), pgG = new THREE.PlaneGeometry(.2, .2).rotateY(Math.PI / 2); let was = '', inst = null; K.yuva = (i) => [RAF[0] + .23, .32 + (3 - (i / 6 | 0)) * .48, RAF[1] + .27 + (i % 6) * .505]; K.koliL = [];
  K.setAmbar = (A, icons) => {
    const L = []; for (const id in GOODS) for (let n = A[id] || 0; n > 0 && L.length < AMBAR; n -= BOX) L.push(id); const key = L.join(); if (key === was || !icons.beyaz) return; was = key; K.koliL = L; if (!inst) { inst = new THREE.InstancedMesh(cg, kar, AMBAR); inst.frustumCulled = false; g.add(inst); K.koliI = inst; } for (const m of K.koli.children) m.dispose && m.dispose(); K.koli.clear(); inst.count = L.length; const m4 = new THREE.Matrix4(), by = {};
    L.forEach((id, i) => { const [x, y, z] = K.yuva(i); inst.setMatrixAt(i, m4.makeRotationY(((i * 7) % 5 - 2) * .02).setPosition(x, y, z)); (by[id] = by[id] || []).push([x + .19, y, z]); }); inst.instanceMatrix.needsUpdate = true;
    for (const id in by) { const q = new THREE.InstancedMesh(pgG, ic(icons[id]), by[id].length); q.frustumCulled = false; by[id].forEach((p, i) => q.setMatrixAt(i, m4.makeTranslation(...p))); K.koli.add(q); }
  };

  /* satın alınan güvenlik ve enerji donanımı */
  const sari = S({ color: 0xd89a18, roughness: .45 }), kara = S({ color: 0x24282b, roughness: .55 }), gri = S({ color: 0xaab0b3, roughness: .4, metalness: .5 });
  { const o = (K.jenerator = new THREE.Group()); o.add(M(new RoundedBoxGeometry(.4, .3, .56, 2, .03), sari, 0, .36, 0), M(kutu(.36, .2, .3), kara, 0, .16, .1), M(sil(.1, .1, .3).rotateX(Math.PI / 2), gri, 0, .2, -.16)); for (const x of [-.24, .24]) for (const z of [-.36, .36]) o.add(M(sil(.014, .014, .56, 6), kara, x, .28, z)); for (const x of [-.24, .24]) for (const y of [.02, .56]) o.add(M(sil(.014, .014, .72, 6).rotateX(Math.PI / 2), kara, x, y, 0)); o.add(M(sil(.02, .02, .16, 8), gri, .1, .58, -.2)); o.position.set(-4.55, 0, 5); g.add(o); }
  { const o = (K.kamera = new THREE.Group()); o.add(M(kutu(.02, .1, .1), gri, 0, 0, -.12), M(kutu(.03, .03, .12), gri, 0, 0, -.07), M(new RoundedBoxGeometry(.09, .08, .2, 2, .012), S({ color: 0xf0f1ee, roughness: .4 }), 0, -.03, .06), M(sil(.028, .028, .02).rotateX(Math.PI / 2), kara, 0, -.03, .165)); const l = M(new THREE.SphereGeometry(.007, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff3020 }), .03, -.005, .16); o.add(l); o.position.set(-3.0, 2.6, 3.6); o.rotation.set(.35, -.65, 0, 'YXZ'); g.add(o); }
  { const o = (K.levha = new THREE.Group()); o.add(M(kutu(.34, .44, .012), gri), (() => { const q = levha(.32, .42, yazi(192, 252, '#f3c21f', '#241a08', [['DİKKAT', 40], ['ALARM VAR', 30], ['7/24 izlenir', 22]])); q.position.z = .008; return q; })()); o.position.set(-3.1, 1.55, REAR + .02); o.position.x = -4.95 + .2; o.position.set(-2.895, 1.62, 5.2); o.rotation.y = -Math.PI / 2; g.add(o); }

  /* el araçları kancada; alınınca yerinde boş kanca kalır */
  K.alet = {}; { const [x, y, z] = KANCA.bez, o = buildAlet('bez'); o.position.set(x, y, z); g.add(o); K.alet.bez = { o, w: new THREE.Vector3() }; } for (const k of ['supurge', 'terlik', 'tabanca', 'duduk']) { const o = buildAlet(k); o.position.set(...KANCA[k]); o.rotation.set(...DURUS[k]); g.add(o); K.alet[k] = { o, w: new THREE.Vector3() }; } kovaKur(K, g); for (const k in KANCA) { if (k === 'bez' || K.alet[k]) continue; const [x, y, z] = KANCA[k], o = buildAlet(k), h = M(kutu(.05, .02, .05), gri, x, y + (k === 'paspas' ? .22 : k === 'sprey' ? -.115 : -.275), z + .01); o.position.set(x, y, z); if (k === 'paspas') h.position.y = y + .02; if (k !== 'paspas') o.rotation.y = Math.PI; g.add(o, h); K.alet[k] = { o, w: new THREE.Vector3() }; }
  /* sigorta kutusu */
  { const o = (K.sigorta = new THREE.Group()); o.add(M(kutu(.26, .34, .06), S({ color: 0xdfe2df, roughness: .5 })), M(kutu(.2, .12, .02), kara, 0, .03, -.032)); K.sigKol = M(kutu(.03, .05, .03), S({ color: 0x2f8a4a, roughness: .5 }), 0, .03, -.05); o.add(K.sigKol); K.sigL = M(new THREE.SphereGeometry(.011, 8, 6), new THREE.MeshBasicMaterial({ color: 0x39d060 }), .08, -.1, -.034); o.add(K.sigL); o.position.set(2.36, 1.75, 5.31); g.add(o); K.setSig = (at) => { K.sigKol.position.y = at ? -.005 : .045; K.sigKol.material.color.set(at ? 0xc02420 : 0x2f8a4a); K.sigL.material.color.set(at ? 0xff3020 : 0x39d060); }; }

  /* klima ve vantilatörler: bölme açılıp cihaz takılınca kurulur */
  K.cih = new THREE.Group(); g.add(K.cih); K.per = []; let ck = '';
  const beyaz = S({ color: 0xf2f3ef, roughness: .45 }), kanat = S({ color: 0x7a5232, roughness: .6 }), pg = new RoundedBoxGeometry(.8, .27, .2, 2, .03), kl = (x, y, z, r) => { const o = new THREE.Group(); o.add(M(pg, beyaz), M(kutu(.7, .03, .02), kara, 0, -.09, .095), M(kutu(.05, .012, .004), new THREE.MeshBasicMaterial({ color: 0x46d07a }), .3, .04, .102)); o.position.set(x, y, z); o.rotation.y = r; K.cih.add(o); };
  const va = (x, y, z, r = .55) => { const o = new THREE.Group(), p = new THREE.Group(); o.add(M(sil(.012, .012, .16, 6), gri, 0, -.08, 0), M(sil(.07, .06, .08), gri, 0, -.18, 0)); for (let i = 0; i < 4; i++) { const b = M(kutu(r, .01, .11), kanat, 0, 0, 0); b.geometry.translate(r / 2 + .05, 0, 0); b.rotation.y = i * Math.PI / 2; p.add(b); } p.position.y = -.2; o.add(p); o.position.set(x, y, z); K.cih.add(o); K.per.push(p); };
  K.setCihaz = (C, w, lv, kat) => {
    const key = JSON.stringify([C, w, lv, kat]); if (key === ck) return; ck = key; K.cih.traverse((m) => m.geometry && m.geometry !== pg && m.geometry.dispose()); K.cih.clear(); K.per = []; const q = (id) => C[id] || {}, X = 2.7 + w;
    if (q('on').v) va(.1, 2.74, 2.4); if (q('on').k) kl(-.45, 2.42, BACK - .25, Math.PI);
    if (lv && q('arka').v) va(X - 1.05, 2.74, 8.55, .5); if (lv && q('arka').k) kl(X - .23, 2.3, 7.0, -Math.PI / 2); if (q('kor').v) va(1.43, 2.74, 7.1, .34); if (q('kor').k) kl(1.43, 2.52, BACK + .13, 0);
    if (kat) { if (q('mer').v) va(-1.2, 6.28, 8.7, .42); if (q('mer').k) kl(-2.0, 5.85, REAR - .3, Math.PI); if (q('ust').v) kat > 1 ? va(orta(w) - 1.6, 6.28, 2.2, .7) : va(X - 1, 6.28, 7.4, .5); if (q('ust').k) kat > 1 ? kl(-3.4, 5.85, 5.22, Math.PI) : kl(X - .4, 5.85, BACK + .2, 0); }
    K.cih.traverse((m) => { m.castShadow = false; });
  };

  /* seçilen bölmenin sınırı ve kapalı bölme levhaları */
  K.sin = new THREE.Group(); g.add(K.sin); const sm = new THREE.MeshBasicMaterial({ color: 0x3fb8ff, transparent: true, opacity: .8, depthWrite: false });
  K.sinir = (L) => { K.sin.traverse((m) => m.geometry && m.geometry.dispose()); K.sin.clear(); for (const [x0, z0, x1, z1, y] of L) for (const [a, b, c, d] of [[x0, z0, x1, z0 + .05], [x0, z1 - .05, x1, z1], [x0, z0, x0 + .05, z1], [x1 - .05, z0, x1, z1]]) K.sin.add(M(kutu(c - a, .015, d - b), sm, (a + c) / 2, y + .02, (b + d) / 2)); };
  const kt = yazi(256, 160, '#a81f1c', '#fff8e9', [['BÖLME', 40], ['KAPALI', 52]]); K.kapL = new THREE.Group(); g.add(K.kapL); let kk = '';
  K.setKapali = (L, lv, kat, w) => { const key = [L.join(), lv, kat, w].join('|'); if (key === kk) return; kk = key; K.kapL.traverse((m) => m.geometry && m.geometry.dispose()); K.kapL.clear(); const P = { arka: [.62, 0, salonEnd(lv) + .25, 0], kor: [1.02, .03, 7.6, -.5], mer: [.78, .03, 6.72, Math.PI / 2], ust: [-1.25, UST, 8.0, Math.PI] }; for (const k of L) { if (!P[k] || !lv || (k === 'ust' || k === 'mer') && !kat) continue; const [x, y, z, r] = P[k], o = new THREE.Group(); o.add(M(kutu(.02, .8, .02), kara, -.16, .4, -.02), M(kutu(.02, .8, .02), kara, .16, .4, -.02), M(kutu(.4, .02, .22), kara, 0, .01, 0)); for (const s of [0, 1]) { const e = levha(.4, .25, kt); e.position.set(0, .74, s ? -.035 : .002); e.rotation.y = s * Math.PI; o.add(e); } o.position.set(x, y, z); o.rotation.y = r; K.kapL.add(o); } };
  void FACE; void xb;
  return E;
}
