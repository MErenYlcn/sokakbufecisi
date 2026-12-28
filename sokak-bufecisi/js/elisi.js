/* El işi: sosu şişeden sıkma ve tostu kapakla bastırma. Kamera işin üstüne iner, parmak ya da fare işi doğrudan yapar.
   İş sürerken dükkânda zaman yavaş akar; istemeyen "Hızlı yap" ile geçer ya da ayarlardan kapatır. */
import * as THREE from 'three';
import { sosSise, sosKapak } from './esya.js';
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s);
const SOS = [{ ad: 'Ketçap', c: 0xb81f12 }, { ad: 'Mayonez', c: 0xd9c98e }], DOLU = 170, BOL = [.5, .86], BAS = [.52, .8];
export function createElisi(g) {
  let A = null, k = 0, son = null; const rc = new THREE.Raycaster(), w1 = V(), w2 = V(), w3 = V(), O = new THREE.Object3D(), duz = new THREE.Plane(), fr = { x: 0, y: 0 };
  const el = $('#eli'), ip = $('#eli-t'), bar = $('#eli-b'), dol = $('#eli-b i'), yes = $('#eli-b u'), sec = $('#eli-s');
  const yaz = (t) => { if (ip.textContent !== t) ip.textContent = t; }, yon = (o, v, z) => { const a = g.kp(0, 0, 0), b = g.kp(0, 0, z); return v.copy(o).add(b.sub(a)); };
  function ac(a) { A = a; A.t = 0; A.bas = 0; A.birak = 1; fr.x = innerWidth / 2; fr.y = innerHeight * .55; document.body.classList.add('eli'); el.classList.remove('hidden'); g.anahtar(); }
  function kapat() { if (!A) return; const a = A; A = null; son = a; document.body.classList.remove('eli'); el.classList.add('hidden'); if (a.o) a.o.removeFromParent(); if (a.akis) a.akis.removeFromParent(); if (a.m) a.m.elz = undefined; g.anahtar(); }
  /* ---- sos ---- */
  let sise = null, akM = null; const kal = SOS.map(() => null);
  const siseKur = () => { sise = SOS.map((s) => { const o = new THREE.Group(), q = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: s.c, roughness: .32 }), n = new THREE.MeshStandardMaterial({ color: new THREE.Color(s.c).multiplyScalar(.82), roughness: .4 }); q.add(new THREE.Mesh(sosSise(), m), new THREE.Mesh(sosKapak(), n)); q.rotation.x = Math.PI; q.position.y = .21; o.add(q); o.q = q; return o; }); akM = SOS.map((s) => new THREE.Mesh(new THREE.CylinderGeometry(.0034, .0026, 1, 8), sise[SOS.indexOf(s)].q.children[0].material)); };
  function sos(b, bitti) {
    if (!sise) siseKur(); const B = g.tahta(), ciz = new THREE.Group(); B.add(ciz); b.ciz = ciz; const geo = new THREE.SphereGeometry(.0062, 8, 5).scale(1, .62, 1);
    const im = SOS.map((s, i) => { const m = new THREE.InstancedMesh(geo, sise[i].q.children[0].material, 250); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; ciz.add(m); return m; });
    const kt = new THREE.Box3().setFromObject(g.ekmek()), a = B.worldToLocal(kt.min.clone()), c = B.worldToLocal(kt.max.clone()); const ku = { x0: Math.min(a.x, c.x), x1: Math.max(a.x, c.x), z0: Math.min(a.z, c.z), z1: Math.max(a.z, c.z), y: Math.max(a.y, c.y) };
    ac({ k: 'sos', b, B, im, ku, i: 0, n: [0, 0], goz: new Set(), tas: 0, e: 0, p: V((ku.x0 + ku.x1) / 2, ku.y, (ku.z0 + ku.z1) / 2), y: ku.y, p0: V(), bitti }); degis(0);
  }
  function degis(i) { if (!A || A.k !== 'sos') return; A.i = i; if (A.o) A.o.removeFromParent(); if (A.akis) A.akis.removeFromParent(); A.o = sise[i]; A.akis = akM[i]; A.B.add(A.o, A.akis); A.akis.visible = false; sec.innerHTML = SOS.map((s, j) => `<button data-i="${j}" class="${j === i ? 'on' : ''}"><i style="background:#${s.c.toString(16).padStart(6, '0')}"></i>${s.ad}</button>`).join(''); }
  function sosUp(dt) {
    const a = A, B = a.B; if (!g.gecerli(a.b)) return kapat(); B.updateWorldMatrix(true, false);
    /* parmağın ucu görünsün diye dokunmatikte şişe biraz yukarıda durur */
    w1.set(0, a.ku.y, 0); B.localToWorld(w1); duz.setFromNormalAndCoplanarPoint(w2.set(0, 1, 0), w1); if (g.isin(rc, fr.x, fr.y - (fr.tel ? 54 : 0)) && rc.ray.intersectPlane(duz, w1)) { B.worldToLocal(w1); if (a.sn) { a.sn = 0; a.p.set(cl(w1.x, a.ku.x0 - .07, a.ku.x1 + .07), a.p.y, cl(w1.z, a.ku.z0 - .06, a.ku.z1 + .06)); } a.p0.copy(a.p); a.p.lerp(w1.setY(a.p.y), Math.min(1, dt * 13)); } a.p.x = cl(a.p.x, a.ku.x0 - .07, a.ku.x1 + .07); a.p.z = cl(a.p.z, a.ku.z0 - .06, a.ku.z1 + .06);
    w2.set(a.p.x, a.ku.y + .3, a.p.z); B.localToWorld(w2); rc.set(w2, w3.set(0, -1, 0)); rc.far = 1; const h = rc.intersectObject(g.ekmek(), true)[0]; const yy = h ? B.worldToLocal(w3.copy(h.point)).y : .024; rc.far = Infinity; a.y += (Math.max(yy, a.ku.y * .6) - a.y) * Math.min(1, dt * 14);
    const bs = a.bas && a.t > .25, uc = a.y + .042; a.o.position.set(a.p.x, uc, a.p.z); a.o.rotation.set(-.62, 0, -.5); const sk = 1 - (bs ? .14 : 0); a.o.q.scale.x += (sk - a.o.q.scale.x) * Math.min(1, dt * 12); a.o.q.scale.z = 2 - a.o.q.scale.x;
    const f = a.n[a.i] / DOLU; a.akis.visible = !!bs && a.n[a.i] < 250; if (a.akis.visible) { const l = Math.max(.01, uc - yy); a.akis.position.set(a.p.x, yy + l / 2, a.p.z); a.akis.scale.y = l; a.e += dt * 72; const n0 = Math.max(1, a.e | 0); let q = 0; if (a.t - (a.ses || 0) > .3) { a.ses = a.t; g.ses('sos'); }
      while (a.e > 1) { a.e--; const j = a.n[a.i]; if (j >= 250) break; const u = ++q / n0; O.position.set(a.p0.x + (a.p.x - a.p0.x) * u + (Math.random() - .5) * .0016, yy + .002, a.p0.z + (a.p.z - a.p0.z) * u + (Math.random() - .5) * .0016); const s = .9 + Math.random() * .22; O.scale.set(s, s, s); O.rotation.set(0, Math.random() * 6, 0); O.updateMatrix(); a.im[a.i].setMatrixAt(j, O.matrix); a.im[a.i].count = ++a.n[a.i]; a.im[a.i].instanceMatrix.needsUpdate = true; if (h) a.goz.add(a.i + ',' + Math.floor((a.p.x - a.ku.x0) / (a.ku.x1 - a.ku.x0) * 4) + ',' + Math.floor((a.p.z - a.ku.z0) / (a.ku.z1 - a.ku.z0) * 3)); else a.tas++; } }
    olcek(Math.min(1, f), BOL); yaz(f > BOL[1] ? 'Fazla oldu, sıkmayı bırak' : f > BOL[0] ? 'Kararında, bırak' : `${SOS[a.i].ad} şişesini basılı tut, ekmeğin üstünde gezdir`);
    if (!a.bas && f >= BOL[0]) { a.bk = (a.bk || 0) + dt; if (a.bk > .4) { a.bk = 0; const o = 1 - a.i; if (a.n[o] / DOLU < BOL[0]) degis(o); else bitir(); } } else a.bk = 0;
  }
  /* ---- tost ---- */
  function tost(m, x, bitti) { ac({ k: 'tost', m, x, bs: 0, hd: 0, yol: 0, bitti }); sec.innerHTML = ''; }
  function tostUp(dt) {
    const a = A, m = a.m; if (m.s !== 'cooking') return kapat(); if (a.kl && a.bas) a.hd = Math.min(1, a.hd + dt * .75); else if (!a.bas) a.hd = Math.max(0, a.hd - dt * 1.8); a.bs += (a.hd - a.bs) * Math.min(1, dt * 11); const b = a.bs; m.elz = b < .36 ? -.95 + .88 * (b / .36) : -.07 + .1 * (b - .36) / .64; if (m.mesh) m.mesh.scale.y = b < .3 ? 1.02 : 1.02 - (b - .3) * .52;
    const iyi = b > BAS[0] && b < BAS[1]; if (b > .36) { if (Math.random() < dt * (iyi ? 26 : 12)) g.buhar(a.x); if (a.t - (a.ses || -1) > .55) { a.ses = a.t; g.ses('hiss'); } } if (iyi) a.yol += dt / 1.15; else if (b > BAS[1]) a.cok = (a.cok || 0) + dt;
    olcek(b, BAS, a.yol); yaz(b < .36 ? 'Kapağı aşağı çek' : b < BAS[0] ? 'Biraz daha bastır' : iyi ? 'Böyle tut…' : 'Çok bastın, biraz gevşet'); if (a.yol >= 1) bitir();
  }
  let ol = ''; function olcek(f, z, y) { const s = (f * 100 | 0) + ',' + ((y || 0) * 100 | 0); if (s === ol) return; ol = s; dol.style.height = f * 100 + '%'; dol.className = f > z[1] ? 'cok' : f > z[0] ? 'iyi' : ''; yes.style.bottom = z[0] * 100 + '%'; yes.style.height = (z[1] - z[0]) * 100 + '%'; bar.style.setProperty('--y', y ? y * 360 + 'deg' : '0deg'); }
  /* puan: 0 olur, 1 iyi, 2 tam kararında */
  function bitir(hizli) {
    if (!A) return; const a = A; let p = 0; if (a.k === 'sos') { if (!hizli) { const o = a.n.map((n) => n / DOLU), tam = o.every((f) => f >= BOL[0] - .02 && f <= BOL[1] + .02), yay = a.goz.size; p = tam && yay >= 9 && a.tas < 34 ? 2 : yay >= 5 && a.tas < 75 ? 1 : 0; } else { for (let i = 0; i < 2; i++) if (!a.n[i]) otomatik(a, i); } } else p = hizli ? 0 : (a.cok || 0) < .35 ? 2 : 1;
    kapat(); a.bitti(p, hizli);
  }
  function otomatik(a, i) { const { ku } = a, y = ku.y; for (let j = 0; j < 120; j++) { const u = j / 119, x = ku.x0 + (ku.x1 - ku.x0) * (.16 + .68 * u), z = (ku.z0 + ku.z1) / 2 + Math.sin(u * 15 + i * 2.4) * (ku.z1 - ku.z0) * .26; O.position.set(x, y - .002, z); O.scale.setScalar(1); O.rotation.set(0, 0, 0); O.updateMatrix(); a.im[i].setMatrixAt(j, O.matrix); } a.im[i].count = 120; a.im[i].instanceMatrix.needsUpdate = true; }
  /* ---- giriş ---- */
  function basla() { if (!A) return; A.bas = A.sn = 1; A.y0 = fr.y; A.h0 = A.hd || 0; } function birak() { if (A) A.bas = 0; }
  function ptr(e, t) { if (!A) return false; if (t === 'd') { fr.x = e.clientX; fr.y = e.clientY; fr.tel = e.pointerType !== 'mouse'; basla(); } else if (t === 'm') { fr.x = e.clientX; fr.y = e.clientY; cek(); } else birak(); return true; }
  const cek = () => { if (A && A.k === 'tost' && A.bas) A.hd = cl(A.h0 + (fr.y - A.y0) / (innerHeight * .42), 0, 1); };
  function fare(dx, dy) { fr.tel = false; fr.x = cl(fr.x + dx, 0, innerWidth); fr.y = cl(fr.y + dy, 0, innerHeight * 1.4); cek(); }
  $('#eli-h').onclick = () => { g.ses('tap'); bitir(true); }; sec.onclick = (e) => { const b = e.target.closest('button'); if (b) { g.ses('tap'); degis(+b.dataset.i); } };
  function update(dt, tus) { k += ((A ? 1 : 0) - k) * (1 - Math.exp(-dt * 8)); if (!A) { if (k < .004) { k = 0; son = null; } return; } A.t += dt; if (A.birak) { if (!tus) A.birak = 0; } else if (tus && !A.kl) { A.kl = 1; basla(); } else if (!tus && A.kl) { A.kl = 0; birak(); } A.k === 'sos' ? sosUp(dt) : tostUp(dt); }
  /* kamera: işin hemen üstü */
  const p1 = V(), p2 = V(), q1 = V(); function kamera(cp, c2) { const a = A || son; if (!a || !k) return 0; const o = a.k === 'sos' ? g.tahta() : g.makine(a.x); o.getWorldPosition(q1); if (a.k === 'sos') { yon(q1, p1, .25).y += .45; yon(q1, p2, .015).y += .03; } else { yon(q1, p1, .92).y += .55; yon(q1, p2, .02).y += .17; } const e = k * k * (3 - 2 * k); cp.lerp(p1, e); c2.lerp(p2, e); return e; }
  return { sos, tost, update, kamera, ptr, fare, basla, birak, bitir, kapat, get on() { return !!A; }, get A() { return A; }, fov: 46 };
}
