/* Sokak Büfecisi: oyun mantığı, ekranlar, giriş */
(function () {
  'use strict';
  const SB = window.SB, A = SB.art, D = SB.data, AU = SB.audio;
  const W = 1280, H = 600, INK = A.INK, CREAM = A.CREAM;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const FH = '"Baloo 2","Nunito",system-ui,sans-serif', FB = '"Nunito","Baloo 2",system-ui,sans-serif';
  const KEY = 'sokak-bufecisi-v1';
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- kayıt ---------- */
  let S = loadSave();
  function loadSave() {
    const d = { day: 1, money: 0, owned: {}, sound: true };
    D.BASE_OWNED.forEach((k) => (d.owned[k] = true));
    try {
      const j = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (j && typeof j.day === 'number') {
        d.day = Math.max(1, j.day | 0); d.money = Math.max(0, j.money | 0); d.sound = j.sound !== false;
        (j.owned || []).forEach((k) => (d.owned[k] = true));
      }
    } catch (e) {}
    return d;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ day: S.day, money: S.money, owned: Object.keys(S.owned), sound: S.sound })); } catch (e) {}
  }
  const has = (id) => !!S.owned[id];
  const hasProgress = () => S.day > 1 || S.money > 0 || Object.keys(S.owned).length > D.BASE_OWNED.length;
  AU.on = S.sound;

  /* ---------- görünüm / ölçek ---------- */
  let dpr = 1, VW = 0, VH = 0, portrait = false, sc = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    VW = window.innerWidth; VH = window.innerHeight;
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    portrait = VH > VW;
    const ew = portrait ? VH : VW, eh = portrait ? VW : VH;
    sc = Math.min(ew / W, eh / H);
  }
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', resize); resize();
  function toLogical(px, py) {
    const dx = px - VW / 2, dy = py - VH / 2;
    const x = portrait ? dy : dx, y = portrait ? -dx : dy;
    return [x / sc + W / 2, y / sc + H / 2];
  }

  /* ---------- durum ---------- */
  let scene = 'menu', run = null, sum = null, marketFrom = 'menu', tab = 0;
  let hits = [], press = {}, msg = null, resetArm = 0, time = 0;
  let parts = [], flies = [];
  const cache = {};

  function showMsg(t) { msg = { t, life: 2.2 }; }
  function sfx(n, a) { if (n === 'ingredient') AU.ingredient(a); else AU.play(n); }

  /* ---------- çizim yardımcıları ---------- */
  function T(s, x, y, o) {
    o = o || {};
    ctx.font = `800 ${o.size || 20}px ${o.body ? FB : FH}`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    const yy = y + (o.body ? 0 : (o.size || 20) * 0.06);
    if (o.stroke) { ctx.lineWidth = o.sw || 5; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, yy); }
    ctx.fillStyle = o.color || INK; ctx.fillText(s, x, yy);
  }
  function wrap(s, maxW, size) {
    ctx.font = `800 ${size}px ${FB}`;
    const words = s.split(' '), lines = []; let cur = '';
    words.forEach((w) => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function hit(id, x, y, w, h, fn) { hits.push({ id, x, y, w, h, fn }); }
  function pressK(id) { const p = press[id]; return p ? 1 - 0.07 * Math.min(1, p / 0.12) : 1; }
  function pressed(id) { press[id] = 0.12; }
  // basılınca çöken nesne
  function touchable(id, x, y, w, h, fn, draw) {
    const k = pressK(id);
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
    draw(); ctx.restore();
    hit(id, x, y, w, h, () => { pressed(id); fn(); });
  }
  function button(id, x, y, w, h, label, o) {
    o = o || {};
    const dis = o.disabled, col = dis ? '#b9b3a6' : (o.color || A.GREEN);
    touchable(id, x, y, w, h, () => { AU.play(dis ? 'warn' : 'tap'); if (o.onTap) o.onTap(); }, () => {
      A.rr(ctx, x, y + 5, w, h, 16, INK, 0);
      A.rr(ctx, x, y, w, h, 16, A.lg(ctx, 0, y, 0, y + h, [dis ? '#cfc9bb' : shadeUp(col), col]), 4.5);
      ctx.save(); ctx.globalAlpha = .35; A.rr(ctx, x + 8, y + 5, w - 16, h * .26, 8, '#fff', 0); ctx.restore();
      T(label, x + w / 2, y + h / 2 - 1, { size: o.size || 26, color: dis ? '#7d776b' : '#fff', stroke: dis ? null : INK, sw: 6 });
    });
  }
  function shadeUp(c) {
    const m = c.match(/^#(..)(..)(..)$/); if (!m) return c;
    const f = (h) => Math.min(255, parseInt(h, 16) + 55); return `rgb(${f(m[1])},${f(m[2])},${f(m[3])})`;
  }
  function panel(x, y, w, h, fill) { A.rr(ctx, x, y + 6, w, h, 20, 'rgba(0,0,0,.28)', 0); A.rr(ctx, x, y, w, h, 20, fill || CREAM, 5); }
  function cached(key, fn) {
    let c = cache[key];
    if (!c) {
      const r = 2; c = document.createElement('canvas'); c.width = W * r; c.height = H * r;
      const g = c.getContext('2d'); g.scale(r, r);
      fn(g); cache[key] = c;
    }
    ctx.drawImage(c, 0, 0, W, H);
  }

  /* ---------- sabit arka plan ---------- */
  function decorKey() { return ['radyo', 'saksi', 'neon'].map((k) => (has(k) ? 1 : 0)).join(''); }
  function drawBack(c) {
    A.wall(c, W, 70, 300);
    A.shelf(c, 246, 166, 96, [[18, 40, '#ffd23d'], [18, 30, '#e9573f'], [20, 36, '#57b447', '#2f6b3a'], [14, 26, '#fff4da']]);
    A.shelf(c, 1176, 118, 96, [[20, 34, '#ee93a3'], [18, 40, '#ffc43d'], [16, 28, '#e53b2c'], [20, 36, '#fff4da', '#2f9c95']]);
    A.lamp(c, 236, 70, 22); A.lamp(c, 1150, 70, 22);
    if (has('neon')) A.neonSign(c, 1184, 160);
    A.awning(c, W, 74);
    if (has('radyo')) A.item(c, 'radyo', 286, 274, 64);
    if (has('saksi')) A.item(c, 'saksi', 1226, 262, 78);
  }
  function drawFront(c) { A.counter(c, W, 300); }
  function bgBack() { cached('back' + decorKey(), (g) => drawBack(g)); }
  function bgFront() { cached('front', (g) => drawFront(g)); }
  // cached içinde art fonksiyonları ctx yerine g kullanır: art zaten parametre alır.

  /* ================= OYUN MANTIĞI ================= */
  const machineCount = () => (has('tost3') ? 3 : 2);
  const cookTime = () => (has('turbo') ? D.COOK_TURBO : D.COOK);
  const MX = [425, 570, 715], MY = 334, MW = 135, MH = 116;
  const PX = [880, 1000, 1120], PY = 352, PW = 110, PH = 70;
  const CX = [480, 760, 1040];

  function startDay() {
    run = {
      t: D.DAY_TIME, earned: 0, happy: 0, lost: 0, tutorial: S.day === 1,
      board: null, boardPop: 0,
      machines: [0, 1, 2].map(() => ({ s: 'empty', t: 0, toast: null })),
      plates: [null, null, null], plateArm: [0, 0, 0],
      cust: [null, null, null], slotDelay: [0, 0, 0], spawnCd: 0.6,
      chef: { mood: 'normal', t: 0 }, ending: 0, anim: 0,
    };
    parts = []; flies = []; msg = null; scene = 'play';
  }

  function makeOrder() {
    const day = S.day;
    const breads = Object.keys(D.BREADS).filter(has), ings = Object.keys(D.INGS).filter(has), drinks = Object.keys(D.DRINKS).filter(has);
    const cap = day === 1 ? 1 : day <= 3 ? 2 : 3;
    const mkToast = () => {
      let n = 1; while (n < cap && n < ings.length && Math.random() < 0.5) n++;
      const pool = ings.slice(), sel = [];
      for (let i = 0; i < n; i++) sel.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      sel.sort();
      const bread = pick(breads);
      return { kind: 'toast', bread, ings: sel, done: false, price: D.BREADS[bread].price + sel.reduce((a, k) => a + D.INGS[k].price, 0) };
    };
    const lines = [mkToast()];
    if (day >= 3 && Math.random() < 0.3) lines.push(mkToast());
    if (lines.length === 1 && drinks.length && Math.random() < (day === 1 ? 0.4 : 0.65)) {
      const id = pick(drinks); lines.push({ kind: 'drink', id, done: false, price: D.DRINKS[id].price });
    }
    return lines;
  }

  function spawnCustomer(slot) {
    const type = pick(D.CUSTOMERS), base = Math.max(26, 48 - 2 * S.day);
    const patMax = base * (1 + (has('sabir') ? 0.3 : 0) + (has('radyo') ? 0.1 : 0));
    run.cust[slot] = { slot, type: type.id, say: pick(type.say), lines: makeOrder(), pat: patMax, patMax, leave: null, lt: 0, age: 0, bounce: 0 };
    sfx('custIn');
  }

  const sameToast = (a, line) => a.bread === line.bread && a.ings.join() === line.ings.join();
  function findCustomer(test) {
    let best = null;
    run.cust.forEach((c) => { if (c && !c.leave && c.lines.some((l) => !l.done && test(l))) { if (!best || c.pat < best.pat) best = c; } });
    return best;
  }
  function serve(c, line) {
    line.done = true; c.bounce = 0.4;
    if (c.lines.every((l) => l.done)) {
      c.leave = 'happy'; c.lt = 0;
      const sale = Math.round(c.lines.reduce((a, l) => a + l.price, 0) * (has('neon') ? 1.1 : 1));
      const tip = Math.round(sale * (has('saksi') ? 0.5 : 0.35) * Math.max(0, c.pat / c.patMax));
      run.earned += sale + tip; run.happy++; run.chef = { mood: 'happy', t: 1.6 };
      floater('+₺' + (sale + tip), CX[c.slot], 150, '#ffe66a'); burst(CX[c.slot], 250, 10);
      sfx('done');
    } else sfx('part');
  }
  function deliverToast(toast, fromX, fromY) {
    const c = findCustomer((l) => l.kind === 'toast' && sameToast(toast, l));
    if (!c) return false;
    const line = c.lines.find((l) => !l.done && l.kind === 'toast' && sameToast(toast, l));
    flies.push({ toast, x0: fromX, y0: fromY, x1: CX[c.slot], y1: 215, t: 0, dur: 0.3 });
    serve(c, line); return true;
  }

  function floater(text, x, y, col) { parts.push({ k: 'text', text, x, y, vy: -46, life: 1.3, max: 1.3, col }); }
  function burst(x, y, n) { for (let i = 0; i < n; i++) parts.push({ k: 'star', x, y, vx: rand(-120, 120), vy: rand(-170, -40), life: 0.8, max: 0.8, r: rand(5, 9) }); }
  function puff(x, y, col, r, vy) { parts.push({ k: 'puff', x, y, vx: rand(-8, 8), vy: vy || -30, life: 1, max: 1, r: r || 7, col }); }

  /* ---- dokunuş eylemleri ---- */
  function tapBread(id) {
    if (!has(id)) { showMsg(D.BREADS[id].short + ' markette satılıyor.'); AU.play('warn'); return; }
    if (run.board) { showMsg('Tahta dolu. Önce tostu makineye koy.'); AU.play('warn'); return; }
    run.board = { bread: id, ings: [] }; run.boardPop = 0.25; sfx('bread');
  }
  function tapIng(id) {
    if (!has(id)) { showMsg(D.INGS[id].name + ' markette satılıyor.'); AU.play('warn'); return; }
    if (!run.board) { showMsg('Önce bir ekmek seç.'); AU.play('warn'); return; }
    if (run.board.ings.includes(id)) { showMsg(D.INGS[id].name + ' zaten var.'); AU.play('warn'); return; }
    run.board.ings.push(id); run.board.ings.sort(); run.boardPop = 0.25; sfx('ingredient', run.board.ings.length);
  }
  function tapBoard() {
    const b = run.board; if (!b) return;
    if (!b.ings.length) { showMsg('Malzemesiz tost makineye girmez.'); AU.play('warn'); return; }
    const i = run.machines.findIndex((m, k) => k < machineCount() && m.s === 'empty');
    if (i < 0) { showMsg('Makinelerin hepsi dolu!'); AU.play('warn'); return; }
    run.machines[i] = { s: 'cooking', t: 0, toast: { bread: b.bread, ings: b.ings.slice() } };
    flies.push({ toast: { bread: b.bread, ings: b.ings.slice() }, x0: 335, y0: 395, x1: MX[i] + MW / 2, y1: MY + 60, t: 0, dur: 0.25 });
    run.board = null; sfx('place');
  }
  function tapCancel() { if (run.board) { run.board = null; AU.play('tap'); } }
  function tapMachine(i) {
    if (i >= machineCount()) { showMsg('3. tost makinesi markette satılıyor.'); AU.play('warn'); return; }
    const m = run.machines[i];
    if (m.s === 'ready') {
      const x = MX[i] + MW / 2, y = MY + 40;
      if (deliverToast(m.toast, x, y)) { run.machines[i] = { s: 'empty', t: 0, toast: null }; return; }
      const p = run.plates.findIndex((q) => !q);
      if (p < 0) { showMsg('Tabaklar dolu! İstenmeyen tostu çöpe at.'); AU.play('warn'); return; }
      run.plates[p] = m.toast; run.machines[i] = { s: 'empty', t: 0, toast: null };
      flies.push({ toast: m.toast, x0: x, y0: y, x1: PX[p] + PW / 2, y1: PY + 30, t: 0, dur: 0.3 }); sfx('place');
    } else if (m.s === 'burnt') {
      run.machines[i] = { s: 'empty', t: 0, toast: null }; run.chef = { mood: 'angry', t: 1.4 }; showMsg('Yanan tost çöpe gitti.'); sfx('burn');
    } else if (m.s === 'cooking') { showMsg('Tost daha pişmedi.'); AU.play('warn'); }
  }
  function tapPlate(i) {
    const t = run.plates[i]; if (!t) return;
    if (deliverToast(t, PX[i] + PW / 2, PY + 30)) { run.plates[i] = null; return; }
    if (run.plateArm[i] > 0) { run.plates[i] = null; run.plateArm[i] = 0; showMsg('Tost çöpe gitti.'); sfx('burn'); }
    else { run.plateArm[i] = 2.6; showMsg('İsteyen yok. Çöpe atmak için bir daha dokun.'); AU.play('warn'); }
  }
  function tapDrink(id) {
    if (!has(id)) { showMsg(D.DRINKS[id].name + ' markette satılıyor.'); AU.play('warn'); return; }
    const c = findCustomer((l) => l.kind === 'drink' && l.id === id);
    if (!c) { showMsg(D.DRINKS[id].name.split(' ')[0] + ' isteyen yok.'); AU.play('warn'); return; }
    const line = c.lines.find((l) => !l.done && l.kind === 'drink' && l.id === id);
    serve(c, line);
  }

  /* ---- güncelleme ---- */
  function update(dt) {
    run.anim += dt;
    if (run.chef.t > 0) { run.chef.t -= dt; if (run.chef.t <= 0) run.chef.mood = 'normal'; }
    if (run.boardPop > 0) run.boardPop -= dt;
    for (let i = 0; i < 3; i++) if (run.plateArm[i] > 0) run.plateArm[i] -= dt;
    if (run.t > 0) run.t = Math.max(0, run.t - dt);

    // makineler
    run.machines.forEach((m, i) => {
      const x = MX[i] + MW / 2;
      if (m.s === 'cooking') {
        m.t += dt; if (Math.random() < dt * 9) puff(x + rand(-30, 30), MY + 30, 'rgba(255,255,255,.8)', rand(4, 8), -42);
        if (m.t >= cookTime()) { m.s = 'ready'; m.t = 0; sfx('ready'); }
      } else if (m.s === 'ready') {
        m.t += dt; if (Math.random() < dt * 5) parts.push({ k: 'star', x: x + rand(-40, 40), y: MY + rand(10, 50), vx: 0, vy: -30, life: .5, max: .5, r: 4 });
        if (m.t >= D.BURN) { m.s = 'burnt'; m.t = 0; sfx('burn'); showMsg('YANDI!'); run.chef = { mood: 'angry', t: 1.2 }; }
      } else if (m.s === 'burnt') {
        if (Math.random() < dt * 10) puff(x + rand(-30, 30), MY + 20, 'rgba(40,30,28,.8)', rand(7, 12), -50);
      }
    });

    // müşteriler
    const rate = S.day === 1 ? 0.6 : 1;
    run.cust.forEach((c, i) => {
      if (!c) { run.slotDelay[i] -= dt; return; }
      c.age += dt; if (c.bounce > 0) c.bounce -= dt;
      if (c.leave) { c.lt += dt; if (c.lt > 1.5) { run.cust[i] = null; run.slotDelay[i] = rand(1.5, 4); } return; }
      c.pat -= dt * rate;
      if (c.pat <= 0) { c.pat = 0; c.leave = 'angry'; c.lt = 0; run.lost++; run.chef = { mood: 'angry', t: 1.4 }; sfx('angry'); }
    });
    if (run.t > 0) {
      run.spawnCd -= dt;
      if (run.spawnCd <= 0) {
        const free = [0, 1, 2].filter((i) => !run.cust[i] && run.slotDelay[i] <= 0);
        if (free.length) { spawnCustomer(pick(free)); run.spawnCd = S.day === 1 ? 7 : 3.5; }
      }
    } else if (run.cust.every((c) => !c)) {
      run.ending += dt; if (run.ending > 0.8) finishDay();
    }
  }

  function finishDay() {
    const goal = D.goal(S.day), e = run.earned;
    const stars = e >= goal * 1.8 ? 3 : e >= goal * 1.4 ? 2 : e >= goal ? 1 : 0;
    sum = { day: S.day, goal, earned: e, happy: run.happy, lost: run.lost, stars, win: e >= goal, t: 0 };
    S.money += e; if (sum.win) S.day++; save();
    scene = 'summary'; sfx(sum.win ? 'dayWin' : 'dayLose');
  }

  /* ================= ÇİZİM: OYUN ================= */
  function tutorialTarget() {
    if (!run.tutorial) return null;
    const c = run.cust.filter((x) => x && !x.leave).sort((a, b) => a.pat - b.pat)[0];
    const rm = run.machines.findIndex((m, i) => i < machineCount() && m.s === 'ready');
    if (rm >= 0) return { r: [MX[rm], MY - 6, MW, MH + 12], txt: 'Hazır! Makineye dokun, tost servise gitsin' };
    if (!c) return { r: null, txt: 'Müşteri bekleniyor…' };
    const line = c.lines.find((l) => !l.done);
    if (!line) return { r: null, txt: '' };
    if (line.kind === 'drink') return { r: [770, 484, 150, 110], txt: 'İçecek kutusuna dokun' };
    const b = run.board;
    const cooking = run.machines.some((m) => m.s === 'cooking' && sameToast(m.toast, line));
    if (cooking) return { r: null, txt: 'Tost pişiyor… hazır olunca makine yeşil yanar' };
    if (!b) return { r: [line.bread === 'ayvalik' ? 145 : 30, 340, 100, 110], txt: 'Önce balondaki ekmeği seç' };
    if (b.bread !== line.bread || b.ings.some((x) => !line.ings.includes(x))) return { r: [270, 452, 130, 34], txt: 'Yanlış oldu. “vazgeç” ile ekmeği geri at' };
    const need = line.ings.find((x) => !b.ings.includes(x));
    if (need) { const idx = Object.keys(D.INGS).indexOf(need); return { r: [30 + idx * 135, 490, 125, 100], txt: 'Şimdi malzemeyi ekle' }; }
    return { r: [270, 345, 130, 106], txt: 'Tahtaya dokun: tost makineye girsin' };
  }

  function drawPlay() {
    bgBack();
    // duvar eşyaları
    A.menuBoard(ctx, 24, 84, 200, 56);
    // usta
    A.chef(ctx, 128, 232, run ? run.chef.mood : 'normal', time, 330);
    // müşteriler
    if (run) run.cust.forEach((c) => { if (c) drawCustomer(c); });
    bgFront();
    drawEquipment();
    drawFx();
    drawHUD();
    if (msg) {
      const a = Math.min(1, msg.life * 3);
      ctx.save(); ctx.globalAlpha = a; ctx.font = `800 20px ${FB}`;
      const w = ctx.measureText(msg.t).width + 36;
      A.rr(ctx, 640 - w / 2, 470, w, 30, 15, 'rgba(42,22,10,.92)', 0); T(msg.t, 640, 486, { size: 20, body: true, color: '#fff4da' }); ctx.restore();
    }
    if (run && run.tutorial) {
      const tg = tutorialTarget();
      if (tg) {
        if (tg.r) {
          const p = 0.5 + 0.5 * Math.sin(time * 7), [x, y, w, h] = tg.r;
          ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 12 + 10 * p;
          ctx.setLineDash([16, 10]); ctx.lineDashOffset = -time * 40; ctx.beginPath(); ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 18); ctx.stroke(); ctx.restore();
        }
        if (tg.txt) T(tg.txt, 640, 316, { size: 24, color: '#fff', stroke: '#c0392b', sw: 8 });
      }
    }
    if (run && run.t <= 0 && run.cust.some((c) => c)) T('Süre bitti! Son siparişler…', 640, 118, { size: 26, color: '#ffe66a', stroke: INK, sw: 7 });
  }

  function drawCustomer(c) {
    const cx = CX[c.slot];
    const enter = Math.min(1, c.age / 0.35), ease = 1 - Math.pow(1 - enter, 3);
    let dy = (1 - ease) * 110;
    if (c.leave) { const k = Math.min(1, Math.max(0, (c.lt - 0.9) / 0.5)); dy += k * 120; }
    let bounce = 0; if (c.bounce > 0 || c.leave === 'happy') bounce = -Math.abs(Math.sin(time * 14)) * 7 * (c.leave === 'happy' ? Math.max(0, 1 - c.lt / 0.9) : 1);
    let shake = c.leave === 'angry' ? Math.sin(time * 40) * 3 * Math.max(0, 1 - c.lt / .9) : 0;
    const frac = c.pat / c.patMax;
    const mood = c.leave === 'angry' ? 'angry' : c.leave === 'happy' ? 'happy' : frac > 0.55 ? 'happy' : frac > 0.25 ? 'normal' : 'angry';
    ctx.save(); ctx.translate(shake, dy + bounce);
    A.customer(ctx, c.type, cx, 252, mood, time + c.slot * 1.7, 340 - dy - bounce);
    ctx.restore();
    // balon
    const bw = 236, bx = cx - bw / 2;
    ctx.save(); ctx.translate(0, Math.min(0, -((1 - ease) * 20)) + (c.leave && c.lt > .9 ? -Math.min(1, (c.lt - .9) / .5) * 14 : 0));
    ctx.globalAlpha = c.leave && c.lt > 0.9 ? 1 - Math.min(1, (c.lt - .9) / .5) : ease;
    if (c.leave) {
      const txt = c.leave === 'happy' ? 'Eline sağlık usta!' : 'Bekleyemem, gidiyorum!';
      A.balloon(ctx, bx + 6, 160, bw - 12, 44, cx); T(txt, cx, 182, { size: 17, body: true });
    } else {
      const rows = c.lines.length, bh = 12 + 20 + rows * 34 + 20;
      const by = 208 - bh;
      A.balloon(ctx, bx, by, bw, bh, cx);
      T(c.say, cx, by + 19, { size: 15, body: true });
      c.lines.forEach((l, i) => {
        const ry = by + 32 + i * 34;
        A.rr(ctx, bx + 10, ry, bw - 20, 30, 10, l.done ? '#b9e6a8' : CREAM, 2.5);
        if (l.kind === 'toast') {
          let ix = bx + 30; A.item(ctx, l.bread, ix, ry + 15, 26);
          l.ings.forEach((g) => { ix += 30; A.item(ctx, g, ix, ry + 15, 26); });
        } else A.item(ctx, l.id, bx + 30, ry + 15, 26);
        if (l.done) { A.circ(ctx, bx + bw - 30, ry + 15, 11, A.GREEN, 2.5); A.check(ctx, bx + bw - 30, ry + 15, 10, '#fff', 3.5); }
      });
      const bar = by + bh - 16, pw = bw - 40;
      A.rr(ctx, bx + 20, bar, pw, 10, 5, '#e4ddd0', 2.5);
      const col = frac > 0.5 ? '#57b447' : frac > 0.25 ? '#ffc43d' : '#e53b2c';
      if (frac > 0.02) A.rr(ctx, bx + 20, bar, Math.max(8, pw * frac), 10, 5, col, 2.5);
    }
    ctx.restore();
  }

  function drawEquipment() {
    const r = run;
    // ekmek sepetleri
    [['beyaz', 30], ['ayvalik', 145]].forEach(([id, x]) => touchable('bread:' + id, x, 340, 100, 110, () => tapBread(id), () => {
      A.basket(ctx, x, 346, 100, 100, id, !has(id));
    }));
    T('Beyaz', 80, 462, { size: 16, body: true, stroke: 'rgba(255,255,255,.7)', sw: 4 }); T('Ayvalık', 195, 462, { size: 16, body: true, stroke: 'rgba(255,255,255,.7)', sw: 4 });
    // tahta
    const pop = r.boardPop > 0 ? 1 + r.boardPop * 0.5 : 1;
    touchable('board', 270, 345, 130, 106, tapBoard, () => {
      A.board(ctx, 270, 345, 130, 106);
      if (r.board) {
        ctx.save(); ctx.translate(335, 398); ctx.scale(pop, pop);
        A.item(ctx, r.board.bread, 0, 0, 78);
        r.board.ings.forEach((g, i) => A.item(ctx, g, (i - (r.board.ings.length - 1) / 2) * 30, -4 + (i % 2 ? 8 : 0), 40));
        ctx.restore();
      } else T('tahta', 335, 398, { size: 17, body: true, color: 'rgba(58,32,18,.4)' });
    });
    if (r.board) button('cancel', 270, 454, 130, 32, 'vazgeç', { color: '#c0392b', size: 18, onTap: tapCancel });
    if (r.board) A.cross(ctx, 290, 470, 5, '#fff', 3);
    // makineler
    for (let i = 0; i < 3; i++) {
      const m = r.machines[i], locked = i >= machineCount();
      touchable('m' + i, MX[i], MY - 4, MW, MH + 28, () => tapMachine(i), () => {
        A.machine(ctx, MX[i], MY, MW, MH, locked ? 'empty' : m.s, time, locked);
        if (!locked && (m.s === 'cooking' || m.s === 'ready' || m.s === 'burnt')) {
          const frac = m.s === 'cooking' ? m.t / cookTime() : 1;
          A.rr(ctx, MX[i] + 10, MY + MH + 8, MW - 20, 12, 6, '#e4ddd0', 3);
          A.rr(ctx, MX[i] + 10, MY + MH + 8, Math.max(10, (MW - 20) * frac), 12, 6, m.s === 'cooking' ? A.GOLD : m.s === 'ready' ? A.GREEN : '#e53b2c', 3);
        }
      });
      if (!locked && m.s === 'ready') { const p = Math.sin(time * 9) * 0.04 + 1; ctx.save(); ctx.translate(MX[i] + MW / 2, MY - 14); ctx.scale(p, p); A.rr(ctx, -52, -14, 104, 28, 14, A.GREEN, 3.5); T('HAZIR! Al', 0, 0, { size: 17, color: '#fff' }); ctx.restore(); }
      if (!locked && m.s === 'burnt') { A.rr(ctx, MX[i] + MW / 2 - 42, MY - 28, 84, 28, 14, '#333', 3.5); T('YANDI', MX[i] + MW / 2, MY - 14, { size: 17, color: '#ff6a5a' }); }
    }
    // tabaklar
    for (let i = 0; i < 3; i++) {
      const t = r.plates[i];
      touchable('p' + i, PX[i] - 6, PY - 12, PW + 12, PH + 40, () => tapPlate(i), () => {
        A.plate(ctx, PX[i], PY + 14, PW, PH - 8);
        if (t) A.toast(ctx, PX[i] + PW / 2, PY + 38, 66, 'cooked', t.bread, t.ings);
      });
      if (r.plateArm[i] > 0) T('çöpe at?', PX[i] + PW / 2, PY + 98, { size: 16, body: true, color: '#c0392b', stroke: '#fff', sw: 4 });
    }
    T('tabaklar', 1060, 462, { size: 16, body: true, stroke: 'rgba(255,255,255,.7)', sw: 4 });
    // küvetler
    Object.keys(D.INGS).forEach((id, i) => {
      const x = 30 + i * 135, lk = !has(id);
      touchable('ing:' + id, x, 490, 125, 100, () => tapIng(id), () => A.tub(ctx, x, 490, 125, 100, id, lk, D.INGS[id].name));
    });
    // içecek dolabı
    A.drinkCabinet(ctx, 745, 484, 495, 110);
    Object.keys(D.DRINKS).forEach((id, i) => {
      const x = 760 + i * 158, lk = !has(id);
      touchable('drink:' + id, x, 490, 150, 100, () => tapDrink(id), () => {
        for (let k = 0; k < 3; k++) A.item(ctx, id, x + 30 + k * 40, 540, 60);
        T(D.DRINKS[id].name, x + 75, 576, { size: 15, body: true });
        if (lk) { ctx.fillStyle = 'rgba(70,80,85,.66)'; ctx.beginPath(); ctx.roundRect(x, 490, 150, 98, 10); ctx.fill(); A.lock(ctx, x + 75, 535, 52); }
      });
    });
  }

  function drawFx() {
    flies.forEach((f) => {
      const k = Math.min(1, f.t / f.dur), e = k * k * (3 - 2 * k);
      const x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * 50;
      ctx.save(); ctx.globalAlpha = k > .85 ? (1 - k) / .15 : 1; A.toast(ctx, x, y, 50, 'cooked', f.toast.bread, f.toast.ings); ctx.restore();
    });
    parts.forEach((p) => {
      const a = Math.max(0, p.life / p.max);
      if (p.k === 'text') { ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); T(p.text, p.x, p.y, { size: 34, color: p.col, stroke: INK, sw: 8 }); ctx.restore(); }
      else if (p.k === 'puff') { ctx.save(); ctx.globalAlpha = a * .8; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - a * .6), 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.k === 'star') { ctx.save(); ctx.globalAlpha = a; A.star(ctx, p.x, p.y, p.r, '#ffe66a', 2.5); ctx.restore(); }
    });
  }

  function hudBox(x, y, w, label, value) {
    A.rr(ctx, x, y, w, 50, 12, CREAM, 4);
    T(label, x + 10, y + 13, { size: 12, body: true, align: 'left', color: '#8a6a48' });
    T(value, x + w / 2 + 4, y + 33, { size: 26, color: INK });
  }
  function drawHUD() {
    const r = run, goal = D.goal(S.day);
    hudBox(20, 8, 120, 'GÜN', String(S.day));
    hudBox(154, 8, 130, 'SÜRE', String(Math.ceil(r.t)) + ' sn');
    // tabela
    A.rr(ctx, 400, 4, 460, 58, 14, A.RED, 4.5); A.rr(ctx, 408, 10, 444, 46, 10, 'rgba(0,0,0,0)', 0);
    ctx.beginPath(); ctx.roundRect(408, 10, 444, 46, 10); ctx.strokeStyle = A.GOLD; ctx.lineWidth = 3; ctx.stroke();
    T('SOKAK BÜFECİSİ', 630, 34, { size: 36, color: CREAM, stroke: INK, sw: 8 });
    // para
    const money = S.money + r.earned;
    A.rr(ctx, 880, 8, 190, 50, 12, CREAM, 4);
    T('KASA', 892, 21, { size: 12, body: true, align: 'left', color: '#8a6a48' });
    T('₺' + money, 975, 38, { size: 26, color: INK });
    const pg = Math.min(1, r.earned / goal);
    A.rr(ctx, 880, 62, 190, 12, 6, '#fff', 3); if (pg > 0) A.rr(ctx, 880, 62, Math.max(12, 190 * pg), 12, 6, pg >= 1 ? A.GREEN : A.GOLD, 3);
    T(`hedef ₺${r.earned}/${goal}`, 975, 68, { size: 11, body: true, color: pg > .5 ? '#fff' : INK });
    // ses ve mola
    touchable('snd', 1088, 10, 78, 52, toggleSound, () => { A.rr(ctx, 1088, 10, 78, 52, 14, A.TEAL, 4); A.speaker(ctx, 1127, 36, 28, S.sound); });
    touchable('pause', 1180, 10, 78, 52, () => { scene = 'pause'; AU.play('tap'); }, () => { A.rr(ctx, 1180, 10, 78, 52, 14, A.TEAL, 4); A.pauseIcon(ctx, 1219, 36, 28); });
  }
  function toggleSound() { S.sound = !S.sound; AU.on = S.sound; save(); if (S.sound) AU.play('tap'); }

  /* ================= ÇİZİM: MENÜ ================= */
  function drawMenu() {
    bgBack();
    // başlık tabelası
    const bob = Math.sin(time * 1.6) * 3;
    ctx.save(); ctx.translate(0, bob);
    A.line(ctx, 420, 76, 420, 100, INK, 5); A.line(ctx, 860, 76, 860, 100, INK, 5);
    A.rr(ctx, 270, 96, 740, 96, 22, A.RED, 5.5);
    ctx.beginPath(); ctx.roundRect(280, 106, 720, 76, 14); ctx.strokeStyle = A.GOLD; ctx.lineWidth = 4; ctx.stroke();
    T('SOKAK BÜFECİSİ', 640, 146, { size: 66, color: CREAM, stroke: INK, sw: 12 });
    ctx.restore();
    T('Siparişi oku, tostu yap, yakmadan ver.', 640, 212, { size: 26, body: true, color: '#fff4da', stroke: INK, sw: 7 });
    A.chef(ctx, 140, 262, 'happy', time, 340);
    [['teyze', 380], ['ogrenci', 540], ['taksici', 700], ['dede', 860]].forEach(([k, x], i) => A.customer(ctx, k, x + 80, 270, i % 2 ? 'normal' : 'happy', time + i, 340));
    bgFront();
    // menü düğmeleri
    const prog = hasProgress();
    button('start', 300, 372, 680, 84, prog ? `Devam et: Gün ${S.day}` : 'Dükkânı aç', { size: 42, onTap: () => { AU.unlock(); startDay(); } });
    button('market', 300, 480, 330, 70, 'Market', { color: A.TEAL, size: 32, onTap: () => { marketFrom = 'menu'; scene = 'market'; } });
    button('reset', 650, 480, 330, 70, resetArm > 0 ? 'Emin misin? Tekrar dokun' : 'Baştan başla', { color: resetArm > 0 ? '#c0392b' : '#8a7566', size: resetArm > 0 ? 22 : 28, onTap: () => {
      if (resetArm > 0) { S = freshSave(); save(); AU.on = S.sound; resetArm = 0; showMsg('Yeni oyun başladı.'); } else resetArm = 3;
    } });
    if (prog) T(`Kasa ₺${S.money}`, 1160, 400, { size: 26, color: '#fff', stroke: INK, sw: 7 });
    touchable('snd', 1180, 100, 78, 52, toggleSound, () => { A.rr(ctx, 1180, 100, 78, 52, 14, A.TEAL, 4); A.speaker(ctx, 1219, 126, 28, S.sound); });
    T('v1.0', 1250, 586, { size: 12, body: true, align: 'right', color: 'rgba(58,32,18,.5)' });
    drawFx();
    if (msg) { T(msg.t, 640, 566, { size: 22, body: true, color: '#fff', stroke: INK, sw: 6 }); }
  }
  function freshSave() { const d = { day: 1, money: 0, owned: {}, sound: S.sound }; D.BASE_OWNED.forEach((k) => (d.owned[k] = true)); return d; }

  /* ================= ÇİZİM: MOLA / ÖZET / MARKET ================= */
  function drawPause() {
    drawPlay(); ctx.fillStyle = 'rgba(30,15,6,.6)'; ctx.fillRect(0, 0, W, H);
    panel(380, 130, 520, 340);
    T('Mola', 640, 190, { size: 52, color: A.RED });
    T('Çayını iç, dükkân bekler.', 640, 248, { size: 26, body: true });
    button('resume', 440, 290, 400, 76, 'Devam', { size: 38, onTap: () => { scene = 'play'; } });
    button('tomenu', 440, 380, 400, 60, 'Ana menü', { color: '#8a7566', size: 26, onTap: () => { run = null; scene = 'menu'; } });
  }

  function drawSummary() {
    drawPlay(); ctx.fillStyle = 'rgba(30,15,6,.62)'; ctx.fillRect(0, 0, W, H);
    panel(300, 40, 680, 530);
    T(sum.win ? `Gün ${sum.day} tamam!` : 'Hedefe az kaldı', 640, 96, { size: 54, color: sum.win ? A.GREEN : A.RED });
    for (let i = 0; i < 3; i++) {
      const k = Math.max(0, Math.min(1, sum.t * 2.2 - i * 0.5)), got = i < sum.stars;
      const s = got ? 1 + (1 - k) * 1.6 : 1;
      ctx.save(); ctx.globalAlpha = got ? k : 1; ctx.translate(640 + (i - 1) * 84, 170 - (i === 1 ? 10 : 0)); ctx.scale(s, s);
      A.star(ctx, 0, 0, 38, got ? A.GOLD : '#d9d0bd', 5); ctx.restore();
    }
    const boxes = [['Kazanç / hedef', `₺${sum.earned} / ₺${sum.goal}`], ['Mutlu müşteri', String(sum.happy)], ['Kaçan müşteri', String(sum.lost)], ['Kasa', `₺${S.money}`]];
    boxes.forEach(([a, b], i) => {
      const x = 340 + (i % 2) * 300, y = 240 + Math.floor(i / 2) * 100;
      A.rr(ctx, x, y, 280, 86, 16, '#fff', 4); T(a, x + 140, y + 24, { size: 17, body: true, color: '#8a6a48' }); T(b, x + 140, y + 56, { size: 36, color: INK });
    });
    button('tomarket', 340, 456, 280, 70, 'Markete git', { color: A.TEAL, size: 28, onTap: () => { marketFrom = 'summary'; scene = 'market'; } });
    button('nextday', 640, 456, 300, 70, sum.win ? 'Sonraki gün' : 'Tekrar dene', { size: 30, onTap: () => startDay() });
  }

  function drawMarket() {
    ctx.fillStyle = lgBg(); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .08; for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#fff' : A.RED; ctx.fillRect(i * 64, 80, 64, 520); } ctx.restore();
    A.awning(ctx, W, 66);
    button('back', 18, 12, 130, 48, 'Geri', { color: '#8a7566', size: 24, onTap: () => { scene = marketFrom; } });
    A.rr(ctx, 400, 4, 480, 58, 14, A.RED, 4.5); T('TOPTANCI PAZARI', 640, 34, { size: 34, color: CREAM, stroke: INK, sw: 8 });
    A.rr(ctx, 1040, 10, 220, 48, 12, CREAM, 4); T('KASA', 1054, 24, { size: 12, body: true, align: 'left', color: '#8a6a48' }); T('₺' + S.money, 1170, 36, { size: 26 });
    // sekmeler
    D.TABS.forEach((n, i) => {
      const x = 200 + i * 220, on = tab === i;
      touchable('tab' + i, x, 90, 205, 50, () => { tab = i; AU.play('tap'); }, () => {
        A.rr(ctx, x, 90, 205, 54, 14, on ? A.GOLD : CREAM, 4.5); T(n, x + 102, 116, { size: 26, color: on ? INK : '#8a6a48' });
      });
    });
    const items = D.SHOP.filter((s) => s.tab === tab), cw = 224, gap = 14, tw = items.length * cw + (items.length - 1) * gap, x0 = (W - tw) / 2;
    items.forEach((it, i) => {
      const x = x0 + i * (cw + gap), y = 164, h = 400, own = has(it.id), can = S.money >= it.price;
      A.rr(ctx, x, y + 6, cw, h, 20, 'rgba(0,0,0,.18)', 0);
      A.rr(ctx, x, y, cw, h, 20, own ? '#d4f0c0' : CREAM, 5);
      A.circ(ctx, x + cw / 2, y + 96, 70, '#fff', 4.5);
      A.item(ctx, it.id, x + cw / 2, y + 96, 96);
      T(it.name, x + cw / 2, y + 206, { size: it.name.length > 14 ? 21 : 25 });
      wrap(it.desc, cw - 32, 17).forEach((ln, k) => T(ln, x + cw / 2, y + 242 + k * 22, { size: 17, body: true, color: '#6b4a30' }));
      const by = y + h - 76;
      if (own) {
        A.rr(ctx, x + 16, by, cw - 32, 56, 14, '#8fcf6b', 4); T('Dükkânda', x + cw / 2 - 12, by + 28, { size: 22, color: '#fff', stroke: INK, sw: 5 }); A.check(ctx, x + cw - 40, by + 28, 12, '#fff', 5);
      } else button('buy:' + it.id, x + 16, by, cw - 32, 56, '₺' + it.price, { disabled: !can, size: 28, onTap: () => {
        if (!can) { showMsg('Paran yetmiyor. Biraz daha kazan!'); return; }
        S.money -= it.price; S.owned[it.id] = true; save(); sfx('buy'); burst(x + cw / 2, y + 96, 12);
      } });
    });
    drawFx();
    if (msg) { A.rr(ctx, 440, 568, 400, 28, 14, 'rgba(42,22,10,.92)', 0); T(msg.t, 640, 582, { size: 18, body: true, color: '#fff4da' }); }
  }
  function lgBg() { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, '#f6cf8a'); return g; }

  /* ================= DÖNGÜ ================= */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    for (const k in press) { press[k] -= dt; if (press[k] <= 0) delete press[k]; }
    if (msg) { msg.life -= dt; if (msg.life <= 0) msg = null; }
    if (resetArm > 0) resetArm -= dt;
    parts = parts.filter((p) => { p.life -= dt; if (p.x != null) { p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.k === 'star') p.vy += 300 * dt; } return p.life > 0; });
    flies = flies.filter((f) => { f.t += dt; return f.t < f.dur; });
    if (scene === 'play' && run) update(dt);
    if (scene === 'summary' && sum) sum.t += dt;

    hits = [];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#2a160a'; ctx.fillRect(0, 0, VW, VH);
    ctx.translate(VW / 2, VH / 2); if (portrait) ctx.rotate(Math.PI / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
    // sahne dışına taşan arka plan için kırp
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (scene === 'menu') drawMenu();
    else if (scene === 'play') drawPlay();
    else if (scene === 'pause') drawPause();
    else if (scene === 'summary') drawSummary();
    else if (scene === 'market') drawMarket();
    ctx.restore();
    requestAnimationFrame(frame);
  }

  /* ---------- giriş ---------- */
  function onTap(e) {
    e.preventDefault(); AU.unlock();
    const [x, y] = toLogical(e.clientX, e.clientY);
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(); return; }
    }
  }
  cv.addEventListener('pointerdown', onTap);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden && scene === 'play') scene = 'pause'; });

  // test/hata ayıklama için
  window.__SB = { get run() { return run; }, get S() { return S; }, get scene() { return scene; }, set scene(v) { scene = v; }, startDay, finishDay, tapBread, tapIng, tapBoard, tapMachine, tapPlate, tapDrink, update, S_set(v) { S = v; } };

  /* ---------- başlat ---------- */
  function boot() {
    const b = document.getElementById('boot'); if (b) { b.classList.add('hide'); setTimeout(() => b.remove(), 400); }
    requestAnimationFrame((t) => { last = t; frame(t); });
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('../sw.js').catch(() => {});
  }
  const fontsReady = Promise.all([
    document.fonts.load('800 24px "Baloo 2"', 'ĞşİıÖç₺'), document.fonts.load('800 24px "Nunito"', 'ĞşİıÖç₺'),
  ]).catch(() => {});
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(boot);
})();
