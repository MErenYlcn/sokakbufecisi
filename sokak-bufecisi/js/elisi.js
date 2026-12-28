/* El işi: tostu makinenin kapağıyla bastırma. Kamera işin üstüne iner, parmak ya da fare işi doğrudan yapar.
   İş sürerken dükkânda zaman yavaş akar; istemeyen "Hızlı yap" ile geçer ya da ayarlardan kapatır. */
import * as THREE from 'three';
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s);
const BAS = [.52, .8];
export function createElisi(g) {
  let A = null, k = 0, son = null; const fr = { x: 0, y: 0 };
  const el = $('#eli'), ip = $('#eli-t'), bar = $('#eli-b'), dol = $('#eli-b i'), yes = $('#eli-b u');
  const yaz = (t) => { if (ip.textContent !== t) ip.textContent = t; }, yon = (o, v, z) => { const a = g.kp(0, 0, 0), b = g.kp(0, 0, z); return v.copy(o).add(b.sub(a)); };
  function ac(a) { A = a; A.t = 0; A.bas = 0; A.birak = 1; fr.x = innerWidth / 2; fr.y = innerHeight * .55; document.body.classList.add('eli'); el.classList.remove('hidden'); g.anahtar(); }
  function kapat() { if (!A) return; const a = A; A = null; son = a; document.body.classList.remove('eli'); el.classList.add('hidden'); if (a.m) a.m.elz = undefined; g.anahtar(); }
  /* ---- tost ---- */
  function tost(m, x, bitti) { ac({ k: 'tost', m, x, bs: 0, hd: 0, yol: 0, bitti }); }
  function tostUp(dt) {
    const a = A, m = a.m; if (m.s !== 'cooking') return kapat(); if (a.kl && a.bas) a.hd = Math.min(1, a.hd + dt * .75); else if (!a.bas) a.hd = Math.max(0, a.hd - dt * 1.8); a.bs += (a.hd - a.bs) * Math.min(1, dt * 11); const b = a.bs; m.elz = b < .36 ? -.95 + .88 * (b / .36) : -.07 + .1 * (b - .36) / .64; if (m.mesh) m.mesh.scale.y = b < .3 ? 1.02 : 1.02 - (b - .3) * .52;
    const iyi = b > BAS[0] && b < BAS[1]; if (b > .36) { if (Math.random() < dt * (iyi ? 26 : 12)) g.buhar(a.x); if (a.t - (a.ses || -1) > .55) { a.ses = a.t; g.ses('hiss'); } } if (iyi) a.yol += dt / 1.15; else if (b > BAS[1]) a.cok = (a.cok || 0) + dt;
    olcek(b, BAS, a.yol); yaz(b < .36 ? 'Kapağı aşağı çek' : b < BAS[0] ? 'Biraz daha bastır' : iyi ? 'Böyle tut…' : 'Çok bastın, biraz gevşet'); if (a.yol >= 1) bitir();
  }
  let ol = ''; function olcek(f, z, y) { const s = (f * 100 | 0) + ',' + ((y || 0) * 100 | 0); if (s === ol) return; ol = s; dol.style.height = f * 100 + '%'; dol.className = f > z[1] ? 'cok' : f > z[0] ? 'iyi' : ''; yes.style.bottom = z[0] * 100 + '%'; yes.style.height = (z[1] - z[0]) * 100 + '%'; bar.style.setProperty('--y', y ? y * 360 + 'deg' : '0deg'); }
  /* puan: 0 olur, 1 iyi, 2 tam kararında */
  function bitir(hizli) {
    if (!A) return; const a = A; let p = 0; p = hizli ? 0 : (a.cok || 0) < .35 ? 2 : 1;
    kapat(); a.bitti(p, hizli);
  }
  /* ---- giriş ---- */
  function basla() { if (!A) return; A.bas = 1; A.y0 = fr.y; A.h0 = A.hd || 0; } function birak() { if (A) A.bas = 0; }
  function ptr(e, t) { if (!A) return false; if (t === 'd') { fr.x = e.clientX; fr.y = e.clientY; fr.tel = e.pointerType !== 'mouse'; basla(); } else if (t === 'm') { fr.x = e.clientX; fr.y = e.clientY; cek(); } else birak(); return true; }
  const cek = () => { if (A && A.bas) A.hd = cl(A.h0 + (fr.y - A.y0) / (innerHeight * .42), 0, 1); };
  function fare(dx, dy) { fr.tel = false; fr.x = cl(fr.x + dx, 0, innerWidth); fr.y = cl(fr.y + dy, 0, innerHeight * 1.4); cek(); }
  $('#eli-h').onclick = () => { g.ses('tap'); bitir(true); };
  function update(dt, tus) { k += ((A ? 1 : 0) - k) * (1 - Math.exp(-dt * 8)); if (!A) { if (k < .004) { k = 0; son = null; } return; } A.t += dt; if (A.birak) { if (!tus) A.birak = 0; } else if (tus && !A.kl) { A.kl = 1; basla(); } else if (!tus && A.kl) { A.kl = 0; birak(); } tostUp(dt); }
  /* kamera: işin hemen üstü */
  const p1 = V(), p2 = V(), q1 = V(); function kamera(cp, c2) { const a = A || son; if (!a || !k) return 0; const o = g.makine(a.x); o.getWorldPosition(q1); yon(q1, p1, .92).y += .55; yon(q1, p2, .02).y += .17; const e = k * k * (3 - 2 * k); cp.lerp(p1, e); c2.lerp(p2, e); return e; }
  return { tost, update, kamera, ptr, fare, basla, birak, bitir, kapat, get on() { return !!A; }, get A() { return A; }, fov: 46 };
}
