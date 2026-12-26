/* İçine girilen dükkânların reyonları: ürün örnekleri, fiyat etiketleri ve kasa. Yalnız yakındaki dükkân çizilir */
import * as THREE from 'three';
import { canvasTex } from './build.js';
import { SHOPS } from './world.js';
import { GOODS, EQ, BOX, MASA, kdAd } from './biz.js';
import { buildShow, buildTill } from './kiosk.js';
import { doseme } from './icmekan.js';
import { buildTable } from './masa.js';

/* reyon etiketi: günün fiyatı ve dünkü normale göre farkı */
function etiket(c, ad, alt, fark) { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 384, 152); c.strokeStyle = '#a81f1c'; c.lineWidth = 7; c.strokeRect(5, 5, 374, 142); c.textAlign = 'center'; c.fillStyle = '#2a1710'; c.font = '800 44px "Baloo 2",sans-serif'; c.fillText(ad, 192, 58, 350); c.fillStyle = '#a81f1c'; c.font = '800 48px "Baloo 2",sans-serif'; if (fark) { c.fillText(alt, 160, 118, 270); c.fillStyle = fark > 0 ? '#a81f1c' : '#2f7a43'; c.beginPath(); const y = fark > 0 ? 1 : -1; c.moveTo(338, 101 - 15 * y); c.lineTo(356, 101 + 13 * y); c.lineTo(320, 101 + 13 * y); c.fill(); } else c.fillText(alt, 192, 118, 350); }

const yer = (b) => { const q = new THREE.Group(); q.position.set(b.x, b.y, b.z); q.rotation.y = b.r * Math.PI / 2; return q; }, sabit = (g) => g.traverse((o) => { o.castShadow = false; o.updateMatrix(); o.matrixAutoUpdate = false; });
const levha = (b, mat) => { const [x, y, z, w, t] = b.et, m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .4), mat); m.position.set(x, y, z); m.rotation.x = t; return m; };

export class Stores {
  constructor(scene, world, K) {
    this.et = []; this.ek = ''; this.rooms = world.rooms; this.in = null; this.K = K;
    for (const r of this.rooms) {
      const g = (r.g = new THREE.Group()), P = r.P; g.position.set(r.ox, 0, r.oz); g.rotation.y = r.r * Math.PI / 2; r.stand = [];
      if (r.id !== 'spot') SHOPS[r.id].sells.forEach((id, i) => { const b = P.bays[i], q = yer(b), G = GOODS[id], s = buildShow(id, K, b.cok); s.scale.setScalar(b.s || 1); q.add(s);
        const m = levha(b, new THREE.MeshStandardMaterial({ roughness: .8, emissive: 0x2a2a2a, map: canvasTex(384, 152, (c) => etiket(c, G ? G.name : EQ[id].name, G ? `${BOX} adet · ₺${G.u * BOX}` : '₺' + EQ[id].price)) })); if (G) this.et.push([id, m.material.map]); q.add(m); g.add(q);
        g.updateMatrixWorld(true); r.stand.push({ id, p: q.localToWorld(new THREE.Vector3(0, b.py || .1, 0)) }); });
      if (P.tl) { const t = buildTill(); t.position.set(P.tl[0], P.tl[1], P.tl[2]); t.rotation.y = P.tl[3]; g.add(t); } sabit(g); g.visible = false; scene.add(g);
      const f = (r.f = new THREE.Group()); f.position.copy(g.position); f.rotation.copy(g.rotation); f.add(doseme(r.id, r.w, P)); sabit(f); f.visible = false; scene.add(f);
    }
  }
  /* anahtar değişince (yeni gün, kampanya, beceri) koli etiketleri yeniden yazılır. f(id): [koli fiyatı, piyasa çarpanı] */
  fiyat(key, f) { if (key === this.ek) return; this.ek = key; for (const [id, t] of this.et) { const [p, k] = f(id); etiket(t.image.getContext('2d'), GOODS[id].name, `${BOX} adet · ₺${p}`, k > 1.04 ? 1 : k < .96 ? -1 : 0); t.needsUpdate = true; } }
  /* 2. Elci'nin günlük malı: etikette fiyat ve kondisyon yazar; satılan ya da kucağa alınan eksilir */
  spot(L) {
    const r = this.rooms.find((q) => q.id === 'spot'); if (!r) return; for (const o of r.dyn || []) { o.traverse((m) => { if (m.userData.et) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }); o.removeFromParent(); } r.dyn = []; r.stand = [];
    L.forEach((t, i) => { const b = r.P.bays[i]; if (t.sat || t.al || !b) return; const q = yer(b), G = GOODS[t.id]; let s; if (MASA[t.id]) { s = new THREE.Group(); const m = buildTable(t.id, t.kd); m.scale.setScalar(.48); s.add(m); } else s = buildShow(t.id, this.K); s.scale.setScalar(b.s || 1); if (t.kd < 60) s.rotation.y = .12; q.add(s);
      /* mukavvaya keçeli kalemle yazılmış fiyat */
      const m = levha(b, new THREE.MeshStandardMaterial({ roughness: .95, map: canvasTex(384, 152, (c) => { c.fillStyle = '#b48a58'; c.fillRect(0, 0, 384, 152); for (let k = 0; k < 24; k++) { c.fillStyle = k % 2 ? 'rgba(80,50,24,.16)' : 'rgba(255,230,190,.12)'; c.fillRect(0, k * 6.4, 384, 2); } c.save(); c.translate(192, 76); c.rotate((i % 3 - 1) * .035); c.textAlign = 'center'; c.fillStyle = '#1a1412'; c.font = '800 40px Nunito,sans-serif'; c.fillText(G ? G.name : EQ[t.id].name, 0, -28, 340); c.font = '700 25px Nunito,sans-serif'; c.fillText(G ? `${t.n} adet, elde kalan` : `%${t.kd}, ${kdAd(t.kd)}`, 0, 4, 340); c.fillStyle = '#8c1812'; c.font = '800 54px Nunito,sans-serif'; c.fillText(t.p + ' TL', 0, 56, 340); c.fillRect(-70, 62, 140, 4); c.restore(); }) })); m.rotation.z = (i % 3 - 1) * .06; m.userData.et = 1; q.add(m);
      r.g.add(q); r.g.updateMatrixWorld(true); q.traverse((o) => { o.castShadow = false; }); r.dyn.push(q); r.stand.push({ id: t.id, sp: i, p: q.localToWorld(new THREE.Vector3(0, b.py || .1, 0)) }); });
  }
  /* p: oyuncu. Dönüş: içinde bulunduğu dükkân ya da null */
  update(p) { this.in = null; for (const r of this.rooms) { const d = Math.hypot(p.x - r.c.x, p.z - r.c.z); const b = r.box; r.g.visible = d < 12.4; r.f.visible = d < 14; if (p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) this.in = r; } if (this.in) for (const r of this.rooms) r.g.visible = r.f.visible = r === this.in; return this.in; }
}
