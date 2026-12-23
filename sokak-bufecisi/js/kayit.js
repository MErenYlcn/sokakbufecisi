/* Üç kayıt yuvası: slot_1, slot_2, slot_3. Her yuva oyunun tamamını tek JSON olarak tutar.
   Eski sürümün tek kaydı bir kez slot_1'e kopyalanır, eski anahtarlar silinmez. */
export const SLOTS = ['slot_1', 'slot_2', 'slot_3'];
const P = 'sokak-bufecisi-', OLD = P + 'v1', OLD3 = P + '3d', LAST = P + 'slot', SET = P + 'ayar';
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, json = (t) => { try { const o = JSON.parse(t || 'null'); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
export const read = (id) => json(get(P + id));
export const write = (id, o) => put(P + id, JSON.stringify(o));
export const wipe = (id) => { try { localStorage.removeItem(P + id); } catch (e) { /* depolama kapalı */ } };
export const setLast = (id) => put(LAST, id);
export const settings = () => json(get(SET)) || {};
export const saveSettings = (o) => put(SET, JSON.stringify(o));
/* açılış: son oynanan yuva; ilk açılışta eski kayıt taşınır */
export function boot() {
  const l = get(LAST); if (SLOTS.includes(l)) return l; const j = json(get(OLD)), e = json(get(OLD3)); if (j && !get(P + 'slot_1')) { write('slot_1', Object.assign({}, e, j)); if (e && !get(SET)) saveSettings({ sound: j.sound !== false, q: e.q, sens: e.sens, v: e.v }); } setLast('slot_1'); return 'slot_1';
}
