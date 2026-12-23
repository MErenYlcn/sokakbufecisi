/* İçine girilen dükkânların reyonları: ürün örnekleri, fiyat etiketleri ve kasa. Yalnız yakındaki dükkân çizilir */
import * as THREE from 'three';
import { canvasTex } from './build.js';
import { SHOPS } from './world.js';
import { GOODS, EQ, BOX, MASA, kdAd } from './biz.js';
import { buildShow, buildTill } from './kiosk.js';
import { esnafRaf } from './esya.js';
import { buildTable } from './masa.js';

/* reyon etiketi: günün fiyatı ve dünkü normale göre farkı */
function etiket(c, ad, alt, fark) { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 384, 152); c.strokeStyle = '#a81f1c'; c.lineWidth = 7; c.strokeRect(5, 5, 374, 142); c.textAlign = 'center'; c.fillStyle = '#2a1710'; c.font = '800 44px "Baloo 2",sans-serif'; c.fillText(ad, 192, 58, 350); c.fillStyle = '#a81f1c'; c.font = '800 48px "Baloo 2",sans-serif'; if (fark) { c.fillText(alt, 160, 118, 270); c.fillStyle = fark > 0 ? '#a81f1c' : '#2f7a43'; c.beginPath(); const y = fark > 0 ? 1 : -1; c.moveTo(338, 101 - 15 * y); c.lineTo(356, 101 + 13 * y); c.lineTo(320, 101 + 13 * y); c.fill(); } else c.fillText(alt, 192, 118, 350); }

export class Stores {
  constructor(scene, world, K) {
    this.et = []; this.ek = ''; this.rooms = world.rooms; this.in = null; this.K = K;
    for (const r of this.rooms) {
      const g = (r.g = new THREE.Group()); g.position.set(r.ox, 0, r.oz); g.rotation.y = r.r * Math.PI / 2; r.stand = [];
      if (r.id !== 'spot') SHOPS[r.id].sells.forEach((id, i) => { const b = r.bays[i], q = new THREE.Group(), G = GOODS[id]; q.position.set(b.x, .78, b.z); q.rotation.y = b.r * Math.PI / 2; const s = buildShow(id, K); s.position.z = .3; q.add(s);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(.86, .34), new THREE.MeshStandardMaterial({ roughness: .8, emissive: 0x2a2a2a, map: canvasTex(384, 152, (c) => etiket(c, G ? G.name : EQ[id].name, G ? `${BOX} adet · ₺${G.u * BOX}` : '₺' + EQ[id].price)) })); if (G) this.et.push([id, m.material.map]); m.position.set(0, -.33, .553); q.add(m); g.add(q);
        g.updateMatrixWorld(true); r.stand.push({ id, p: q.localToWorld(new THREE.Vector3(0, .1, .3)) }); });
      const rf = esnafRaf(r.id, r.raf[1]); rf.position.set(r.raf[0], .16, r.raf[2]); g.add(rf); r.rf = rf; const t = buildTill(); t.position.set(...r.tl); t.rotation.y = Math.PI / 2; g.add(t); g.traverse((o) => { o.castShadow = false; o.updateMatrix(); o.matrixAutoUpdate = false; }); g.visible = false; scene.add(g);
    }
  }
  /* anahtar değişince (yeni gün, kampanya, beceri) koli etiketleri yeniden yazılır. f(id): [koli fiyatı, piyasa çarpanı] */
  fiyat(key, f) { if (key === this.ek) return; this.ek = key; for (const [id, t] of this.et) { const [p, k] = f(id); etiket(t.image.getContext('2d'), GOODS[id].name, `${BOX} adet · ₺${p}`, k > 1.04 ? 1 : k < .96 ? -1 : 0); t.needsUpdate = true; } }
  /* 2. Elci'nin günlük malı: etikette fiyat ve kondisyon yazar; satılan ya da kucağa alınan eksilir */
  spot(L) {
    const r = this.rooms.find((q) => q.id === 'spot'); if (!r) return; for (const o of r.dyn || []) { o.traverse((m) => { if (m.userData.et) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }); o.removeFromParent(); } r.dyn = []; r.stand = [];
    L.forEach((t, i) => { if (t.sat || t.al || !r.bays[i]) return; const b = r.bays[i], q = new THREE.Group(), G = GOODS[t.id]; q.position.set(b.x, .78, b.z); q.rotation.y = b.r * Math.PI / 2; let s; if (MASA[t.id]) { s = new THREE.Group(); const m = buildTable(t.id, t.kd); m.scale.setScalar(.48); s.add(m); } else s = buildShow(t.id, this.K); s.position.z = .3; if (t.kd < 60) s.rotation.y = .12; q.add(s);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.86, .34), new THREE.MeshStandardMaterial({ roughness: .9, emissive: 0x2a2a2a, map: canvasTex(384, 152, (c) => { c.fillStyle = '#e9d9b4'; c.fillRect(0, 0, 384, 152); c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.setLineDash([14, 7]); c.strokeRect(6, 6, 372, 140); c.textAlign = 'center'; c.fillStyle = '#2a1710'; c.font = '800 38px "Baloo 2",sans-serif'; c.fillText(G ? G.name : EQ[t.id].name, 192, 46, 350); c.font = '800 28px Nunito,sans-serif'; c.fillText(G ? `${t.n} adet, elde kalan` : `Kondisyon %${t.kd}, ${kdAd(t.kd)}`, 192, 82, 350); c.fillStyle = '#a81f1c'; c.font = '800 46px "Baloo 2",sans-serif'; c.fillText('₺' + t.p, 192, 130, 350); }) })); m.userData.et = 1; m.position.set(0, -.33, .553); q.add(m);
      r.g.add(q); r.g.updateMatrixWorld(true); q.traverse((o) => { o.castShadow = false; }); r.dyn.push(q); r.stand.push({ id: t.id, sp: i, p: q.localToWorld(new THREE.Vector3(0, .1, .3)) }); });
  }
  /* p: oyuncu. Dönüş: içinde bulunduğu dükkân ya da null */
  update(p) { this.in = null; for (const r of this.rooms) { const d = Math.hypot(p.x - r.c.x, p.z - r.c.z); const b = r.box; r.g.visible = d < 9.5; r.rf.visible = d < 7; if (p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) this.in = r; } if (this.in) for (const r of this.rooms) r.g.visible = r === this.in; return this.in; }
}
