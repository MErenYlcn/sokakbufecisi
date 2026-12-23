/* Wendöws kabuğu: açılış ekranı, masaüstü, görev çubuğu, Başlat menüsü, pencereler, bildirimler.
   Oyun kuralı bilmez; uygulamaları (js/uygulamalar.js) ve oyundan gelen bilgileri `env` ile alır. */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#e2543f" d="M4 9q9-5 18 0v14q-9-5-18 0z"/><path fill="#f3b93b" d="M26 9q9 5 18 0v14q-9 5-18 0z"/><path fill="#4b9fd8" d="M4 27q9-5 18 0v14q-9-5-18 0z"/><path fill="#63ad5b" d="M26 27q9 5 18 0v14q-9 5-18 0z"/></svg>';
const I = { out: '<svg viewBox="0 0 24 24"><path d="M10 4.500H5v15h5M9.500 12H20M16 8l4 4-4 4"/></svg>', re: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.200-5.100M19 4v4h-4"/></svg>', bell: '<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/></svg>', son: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', soff: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>', pow: '<svg viewBox="0 0 24 24"><path d="M12 3.500v8M7 6.500a7.500 7.500 0 1 0 10 0"/></svg>', min: '<svg viewBox="0 0 24 24"><path d="M6 12.500h12"/></svg>', max: '<svg viewBox="0 0 24 24"><path d="M6.500 6.500h11v11h-11z"/></svg>', cls: '<svg viewBox="0 0 24 24"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>' };

export function createWendows(root, apps, env) {
  const ids = Object.keys(apps), wins = new Map(); let z = 1, active = null, timers = [], on = false, log = [], area = null, bar = null, menu = null, center = null, toasts = null, live = false;
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  /* ---- açılış ---- */
  function start() {
    stop(); on = live = true; root.innerHTML = ''; const b = el('div', 'w-boot', `<div class="w-logo">${LOGO}<b>Wendöws</b></div><div class="w-load" role="progressbar" aria-label="Wendöws açılıyor"><i></i></div><pre></pre><small>Geçmek için dokun</small>`); root.append(b);
    const pre = b.querySelector('pre'), lines = env.checks(); lines.forEach((t, i) => later(() => { pre.textContent += (i ? '\n' : '') + t; }, 150 + i * 340));
    env.sound('boot'); let done = false; const go = () => { if (done || !on) return; done = true; timers.forEach(clearTimeout); timers = []; desktop(); }; const t0 = performance.now(); b.onclick = () => { if (performance.now() - t0 > 500) go(); }; later(go, 2500); // düğmeye basan dokunuşun kendi click olayı açılışı geçmesin
  }
  function stop() { timers.forEach(clearTimeout); timers = []; for (const id of [...wins.keys()]) close(id, true); on = live = false; active = null; log = []; root.innerHTML = ''; area = bar = menu = center = toasts = null; }

  /* beklemeye al: oyuncu masadan kalkar, bilgisayar ve pencereler açık kalır. Açılış ekranındayken kalkarsa masaüstü arkada yüklenir */
  function suspend() { if (!on) return; if (!area) { timers.forEach(clearTimeout); timers = []; desktop(); } show(null); toasts.innerHTML = ''; on = false; }
  function resume() { if (!live) return false; on = true; const n = env.alerts().filter((t) => !log.includes(t)); log = [...n, ...log].slice(0, 12); if (n.length) later(() => toast(n[0]), 400); fit(); refresh(); return true; }
  /* oturum kaydı: hangi pencereler hangi sekmede açık */
  const snap = () => (!live ? null : { on: 1, a: active, w: [...wins.values()].sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).map((v) => ({ id: v.id, st: Object.fromEntries(Object.entries(v.st).filter(([k, x]) => k !== 'tm' && k !== 'play' && x !== undefined && (typeof x !== 'object' || k === 'sp'))), m: v.el.classList.contains('min') ? 1 : 0, f: v.el.classList.contains('full') ? 1 : 0, x: Math.round(v.x), y: Math.round(v.y) })) });
  function restore(o) { stop(); on = live = true; desktop(); for (const q of (o && o.w) || []) if (apps[q.id]) { open(q.id); const v = wins.get(q.id); Object.assign(v.st, q.st || {}); if (Number.isFinite(q.x) && Number.isFinite(q.y)) { v.x = q.x; v.y = q.y; put(v); } if (q.f) v.el.classList.add('full'); try { draw(v); } catch (e) { v.st = {}; draw(v); } if (q.m) v.el.classList.add('min'); } if (o && o.a && wins.has(o.a)) focus(o.a); else top(); fit(); }

  /* ---- masaüstü ---- */
  function desktop() {
    root.innerHTML = ''; const d = el('div', 'w-desk'); area = el('div', 'w-area'); const ic = el('div', 'w-icons'); ids.forEach((id) => { const b = el('button', '', `${apps[id].icon}<span>${apps[id].name}</span>`); b.dataset.open = id; ic.append(b); }); area.append(ic);
    menu = el('div', 'w-start hidden', `<p>Uygulamalar</p><div class="w-all">${ids.map((id) => `<button data-open="${id}">${apps[id].icon}<span>${apps[id].name}</span></button>`).join('')}</div><div class="w-pw"><button data-lock>${I.out}<span>Bilgisayardan Çık</span></button><button data-re>${I.re}<span>Yeniden Başlat</span></button><button data-off>${I.pow}<span>Tam Kapat</span></button></div>`);
    center = el('div', 'w-center hidden'); toasts = el('div', 'w-toasts'); toasts.setAttribute('role', 'status');
    bar = el('div', 'w-task', `<button class="w-sb" data-start aria-label="Başlat" aria-expanded="false">${LOGO}</button><div class="w-run"></div><button class="w-lock" data-lock>${I.out}<span>Bilgisayardan Çık</span></button><div class="w-tray"><b class="w-money"></b><button data-snd></button><button data-bell aria-label="Bildirimler">${I.bell}<i></i></button><div class="w-clock"><b></b><span></span></div></div>`);
    d.append(area, menu, center, toasts, bar); root.append(d);
    d.onclick = (e) => {
      const b = e.target.closest('button'), k = b ? b.dataset : {}; if (b && !b.closest('.w-win')) env.sound('tap');
      if ('start' in k) return show(menu, menu.classList.contains('hidden')); if ('bell' in k) return show(center, center.classList.contains('hidden'));
      if ('lock' in k) return env.quit(); if ('off' in k) { stop(); return env.off(); } if ('re' in k) return start(); if ('snd' in k) { env.toggleSound(); return tray(); }
      if (k.open) { show(null); return open(k.open); } if (k.task) { show(null); return wins.get(k.task).el.classList.contains('min') || active !== k.task ? focus(k.task) : minimize(k.task); }
      if (!e.target.closest('.w-start,.w-center')) show(null);
    };
    log = env.alerts(); tray(); log.slice(0, 2).forEach((t, i) => later(() => toast(t), 500 + i * 2300));
  }
  /* Başlat ve bildirim panelinden en çok biri açık durur */
  function show(p, v) { for (const q of [menu, center]) q.classList.toggle('hidden', !(q === p && v)); bar.querySelector('[data-start]').setAttribute('aria-expanded', String(p === menu && !!v)); if (p === center && v) { center.innerHTML = '<p>Bildirimler</p>' + (log.length ? log.map((t) => `<div>${env.esc(t)}</div>`).join('') : '<div>Yeni bildirim yok.</div>'); bar.querySelector('[data-bell] i').textContent = ''; } }
  function tray() {
    if (!bar) return; const c = env.clock(), q = (s) => bar.querySelector(s); q('.w-clock b').textContent = c.time; q('.w-clock span').textContent = c.day; q('.w-money').textContent = env.money(); const s = q('[data-snd]'), o = env.soundOn(); s.innerHTML = o ? I.son : I.soff; s.setAttribute('aria-label', o ? 'Sesi kapat' : 'Sesi aç'); q('[data-bell] i').textContent = log.length || '';
    q('.w-run').innerHTML = [...wins.keys()].map((id) => `<button data-task="${id}" class="${id === active ? 'on' : ''}" aria-label="${apps[id].name}">${apps[id].icon}</button>`).join('');
  }
  function toast(t) { if (!toasts) return; const e = el('div', '', env.esc(t)); toasts.append(e); const few = innerHeight < 520; while (toasts.children.length > (few ? 1 : 2)) toasts.firstChild.remove(); later(() => e.remove(), few ? 2200 : 3600); }
  function notify(t) { if (!t || !bar) return; log.unshift(t); log.length = Math.min(log.length, 12); toast(t); tray(); }

  /* ---- pencereler ---- */
  function open(id) {
    if (wins.has(id)) return focus(id); const a = apps[id], W = area.clientWidth, H = area.clientHeight, n = wins.size % 4, w = Math.round(Math.min(a.w || 720, W * .9)), h = Math.round(Math.min(a.h || 500, H * .92));
    const e = el('section', 'w-win w-' + id, `<header class="w-bar">${a.icon}<b>${a.title || a.name}</b><button data-w="min" aria-label="Küçült">${I.min}</button><button data-w="max" aria-label="Ekranı kapla">${I.max}</button><button data-w="cls" aria-label="Kapat">${I.cls}</button></header><div class="w-body"></div>`);
    e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', a.name); const v = { id, el: e, body: e.lastChild, st: {}, x: clamp((W - w) / 2 + (n - 1) * 22, 0, W - w), y: clamp((H - h) / 2 + (n - 1) * 12, 0, H - h), w, h }; wins.set(id, v);
    e.style.width = w + 'px'; e.style.height = h + 'px'; put(v); area.append(e); drag(v, e.firstChild);
    e.addEventListener('pointerdown', () => { if (active !== id) focus(id); }, true);
    e.firstChild.onclick = (q) => { const b = q.target.closest('[data-w]'); if (!b) return; q.stopPropagation(); env.sound('tap'); if (b.dataset.w === 'min') minimize(id); else if (b.dataset.w === 'cls') close(id); else maximize(v); }; e.firstChild.ondblclick = (q) => { if (!q.target.closest('button')) maximize(v); };
    v.body.onclick = (q) => { const b = q.target.closest('button,[data-c]'); if (!b || b.disabled) return; env.sound('tap'); const r = a.click && a.click(b.dataset, v); if (typeof r === 'string') notify(r); refresh(); };
    draw(v, true); focus(id);
  }
  const put = (v) => { v.el.style.transform = `translate(${v.x}px,${v.y}px)`; };
  function draw(v, first) { const a = apps[v.id], s = v.body.querySelector('[data-scroll]'), t = s ? s.scrollTop : v.body.scrollTop, tb = v.body.querySelector('.a-tabs'), tx = tb ? tb.scrollLeft : 0; v.body.innerHTML = a.render(v); const q = v.body.querySelector('[data-scroll]'); if (!first) { (q || v.body).scrollTop = t; const n = v.body.querySelector('.a-tabs'); if (n) n.scrollLeft = tx; } if (a.after) a.after(v); }
  function refresh() { if (!on) return; for (const v of wins.values()) draw(v); tray(); }
  function focus(id) { const v = wins.get(id); if (!v) return; v.el.classList.remove('min'); v.el.style.zIndex = ++z; active = id; for (const q of wins.values()) q.el.classList.toggle('act', q === v); tray(); }
  function top() { let b = null; for (const v of wins.values()) if (!v.el.classList.contains('min') && (!b || +v.el.style.zIndex > +b.el.style.zIndex)) b = v; if (b) focus(b.id); else { active = null; tray(); } }
  function minimize(id) { wins.get(id).el.classList.add('min'); top(); }
  function maximize(v) { v.el.classList.toggle('full'); }
  function close(id, quiet) { const v = wins.get(id); if (!v) return; if (apps[id].close) apps[id].close(v); v.el.remove(); wins.delete(id); if (!quiet) top(); }
  function drag(v, h) {
    h.addEventListener('touchstart', (e) => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false }); // tarayıcı sürüklemeyi kaydırma sanıp sonraki dokunuşu yutmasın
    let p = null; h.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || v.el.classList.contains('full')) return; p = { id: e.pointerId, x: e.clientX - v.x, y: e.clientY - v.y }; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', (e) => { if (!p || e.pointerId !== p.id) return; v.x = clamp(e.clientX - p.x, 130 - v.w, area.clientWidth - 90); v.y = clamp(e.clientY - p.y, 0, area.clientHeight - 40); put(v); });
    const end = (e) => { if (p && e.pointerId === p.id) p = null; }; h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  /* ekran dönünce veya klavye açılınca pencereler masaüstünde kalır */
  const fit = () => { if (!area) return; const W = area.clientWidth, H = area.clientHeight; for (const v of wins.values()) { v.w = Math.min(v.w, W); v.h = Math.min(v.h, H); v.el.style.width = v.w + 'px'; v.el.style.height = v.h + 'px'; v.x = clamp(v.x, 130 - v.w, W - 90); v.y = clamp(v.y, 0, Math.max(0, H - 40)); put(v); } };
  addEventListener('resize', () => { if (on) fit(); });
  /* Esc ve Android geri tuşu: önce menü, sonra pencere, en son bilgisayardan kalkılır (oturum açık kalır) */
  function back() { if (!area) return env.quit(); if (!menu.classList.contains('hidden') || !center.classList.contains('hidden')) return show(null); if (active) return minimize(active); env.quit(); }
  return { start, stop, suspend, resume, snap, restore, back, get live() { return live; }, open, close, notify, refresh, wins, get on() { return on; }, get ready() { return !!area; } };
}
