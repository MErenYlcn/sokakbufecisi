/* Sokak Büfecisi: tüm çizimler kodla yapılır (resim dosyası yok) */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const INK = '#3a2012', CREAM = '#fff4da', RED = '#d8432f', GOLD = '#ffc43d',
        TEAL = '#2f9c95', GREEN = '#57b447', WOOD = '#b06c2e', STEEL = '#c3ced4';
  const TAU = Math.PI * 2;

  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, w / 2, h / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
    };
  }

  /* ---------- yardımcılar ---------- */
  function lg(c, x0, y0, x1, y1, cols) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    return g;
  }
  function stroke(c, lw) { c.lineWidth = lw == null ? 4 : lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function fs(c, fill, lw) { c.fillStyle = fill; c.fill(); if (lw !== 0) stroke(c, lw); }
  function circ(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); fs(c, fill, lw); }
  function ell(c, x, y, rx, ry, fill, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fs(c, fill, lw); }
  function rr(c, x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); fs(c, fill, lw); }
  function line(c, x0, y0, x1, y1, col, lw) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }

  const A = {};
  A.INK = INK; A.CREAM = CREAM; A.RED = RED; A.GOLD = GOLD; A.TEAL = TEAL; A.GREEN = GREEN; A.WOOD = WOOD; A.STEEL = STEEL;
  A.rr = rr; A.circ = circ; A.ell = ell; A.fs = fs; A.lg = lg; A.stroke = stroke; A.line = line;

  A.check = function (c, x, y, s, col, lw) {
    c.beginPath(); c.moveTo(x - s * .5, y); c.lineTo(x - s * .12, y + s * .38); c.lineTo(x + s * .52, y - s * .38);
    c.strokeStyle = col || '#fff'; c.lineWidth = lw || s * .28; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  };
  A.cross = function (c, x, y, s, col, lw) {
    c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s);
    c.strokeStyle = col || '#fff'; c.lineWidth = lw || s * .6; c.lineCap = 'round'; c.stroke();
  };
  A.star = function (c, x, y, r, fill, lw) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .48 : r;
      c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    c.closePath(); fs(c, fill, lw == null ? Math.max(3, r * .16) : lw);
  };
  A.lock = function (c, x, y, s) {
    c.beginPath(); c.arc(x, y - s * .12, s * .26, Math.PI, 0); c.lineWidth = s * .13; c.strokeStyle = INK; c.lineCap = 'butt'; c.stroke();
    c.lineWidth = s * .07; c.strokeStyle = '#d8dde0'; c.stroke();
    rr(c, x - s * .34, y - s * .12, s * .68, s * .5, s * .1, '#8b969c', Math.max(2, s * .08));
    circ(c, x, y + s * .12, s * .07, INK, 0);
  };
  A.speaker = function (c, x, y, s, on, col) {
    c.beginPath(); c.moveTo(x - s * .5, y - s * .22); c.lineTo(x - s * .2, y - s * .22); c.lineTo(x + s * .1, y - s * .5);
    c.lineTo(x + s * .1, y + s * .5); c.lineTo(x - s * .2, y + s * .22); c.lineTo(x - s * .5, y + s * .22); c.closePath();
    fs(c, col || '#fff', Math.max(2, s * .12));
    if (on) {
      c.strokeStyle = INK; c.lineWidth = s * .13; c.lineCap = 'round';
      c.beginPath(); c.arc(x + s * .1, y, s * .3, -.9, .9); c.stroke();
      c.beginPath(); c.arc(x + s * .1, y, s * .52, -.8, .8); c.stroke();
    } else A.cross(c, x + s * .42, y, s * .22, INK, s * .13);
  };
  A.pauseIcon = function (c, x, y, s) {
    rr(c, x - s * .34, y - s * .4, s * .26, s * .8, s * .06, '#fff', Math.max(2, s * .1));
    rr(c, x + s * .08, y - s * .4, s * .26, s * .8, s * .06, '#fff', Math.max(2, s * .1));
  };

  /* ---------- malzeme / içecek simgeleri (merkez x,y, boyut s) ---------- */
  function slicePath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x - .36 * s, y + .42 * s); c.lineTo(x - .36 * s, y - .02 * s);
    c.bezierCurveTo(x - .54 * s, y - .08 * s, x - .50 * s, y - .46 * s, x - .16 * s, y - .44 * s);
    c.quadraticCurveTo(x, y - .36 * s, x + .16 * s, y - .44 * s);
    c.bezierCurveTo(x + .50 * s, y - .46 * s, x + .54 * s, y - .08 * s, x + .36 * s, y - .02 * s);
    c.lineTo(x + .36 * s, y + .42 * s); c.closePath();
  }
  const lw = (s) => Math.max(2, s * .07);
  const I = {};
  I.beyaz = (c, x, y, s) => {
    slicePath(c, x, y, s); fs(c, lg(c, x, y - .4 * s, x, y + .4 * s, ['#dca25c', '#b97a32']), lw(s));
    slicePath(c, x, y + .03 * s, s * .76); fs(c, '#fff0c9', Math.max(1.2, s * .025));
  };
  I.ayvalik = (c, x, y, s) => {
    ell(c, x, y + .02 * s, .46 * s, .38 * s, lg(c, x, y - .36 * s, x, y + .4 * s, ['#f1c06a', '#c98a3a']), lw(s));
    c.beginPath(); c.moveTo(x - .38 * s, y + .04 * s); c.quadraticCurveTo(x, y + .13 * s, x + .38 * s, y + .04 * s);
    c.strokeStyle = '#a86a26'; c.lineWidth = Math.max(1.5, s * .035); c.lineCap = 'round'; c.stroke();
    [[-.2, -.14], [.04, -.2], [.24, -.08], [-.06, -.04], [-.28, .0], [.2, .16], [-.18, .2], [.02, .26]].forEach(([a, b]) => ell(c, x + a * s, y + b * s, .04 * s, .025 * s, '#fffbe8', 0, a * 3));
  };
  I.kasar = (c, x, y, s) => {
    c.beginPath(); c.moveTo(x - .46 * s, y + .32 * s); c.lineTo(x + .46 * s, y + .32 * s); c.lineTo(x + .46 * s, y - .26 * s); c.closePath();
    fs(c, lg(c, x, y - .26 * s, x, y + .32 * s, ['#ffe26a', '#ffc72c']), lw(s));
    [[.25, .12, .06], [.1, .22, .045], [.33, -.02, .045], [-.1, .24, .035]].forEach(([a, b, r]) => circ(c, x + a * s, y + b * s, r * s, '#e8a915', Math.max(1, s * .02)));
  };
  I.sucuk = (c, x, y, s) => {
    circ(c, x, y, .4 * s, lg(c, x, y - .4 * s, x, y + .4 * s, ['#b8483a', '#8a281c']), lw(s));
    circ(c, x, y, .3 * s, '#a53a2c', 0);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (.06 + (i % 3) * .08) * s; circ(c, x + Math.cos(a) * r * 2.2, y + Math.sin(a) * r * 2.2, .035 * s, '#f3d9b0', 0); }
  };
  I.salam = (c, x, y, s) => {
    circ(c, x, y, .4 * s, lg(c, x, y - .4 * s, x, y + .4 * s, ['#f5a6b4', '#e4828f']), lw(s));
    for (let i = 0; i < 10; i++) { const a = i * 2.1, r = (.05 + (i % 4) * .07) * s; circ(c, x + Math.cos(a) * r * 2, y + Math.sin(a) * r * 2, (i % 2 ? .045 : .03) * s, i % 2 ? '#fbd8de' : '#d9667b', 0); }
  };
  I.domates = (c, x, y, s) => {
    circ(c, x, y, .42 * s, lg(c, x, y - .4 * s, x, y + .4 * s, ['#ff5a45', '#d92e22']), lw(s));
    circ(c, x, y, .32 * s, '#ff8e78', 0);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      ell(c, x + Math.cos(a) * .15 * s, y + Math.sin(a) * .15 * s, .1 * s, .075 * s, '#ffd3c4', 0, a);
      circ(c, x + Math.cos(a) * .17 * s, y + Math.sin(a) * .17 * s, .022 * s, '#f6c93c', 0);
    }
    c.beginPath(); c.arc(x, y, .36 * s, 3.6, 4.5); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = s * .04; c.lineCap = 'round'; c.stroke();
  };
  I.biber = (c, x, y, s) => {
    c.beginPath(); c.arc(x, y, .42 * s, 0, TAU); c.moveTo(x + .22 * s, y); c.arc(x, y, .22 * s, 0, TAU, true);
    c.fillStyle = lg(c, x, y - .4 * s, x, y + .4 * s, ['#7fd36a', '#3f9a33']); c.fill('evenodd'); stroke(c, lw(s));
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; circ(c, x + Math.cos(a) * .32 * s, y + Math.sin(a) * .32 * s, .025 * s, '#e8f5c8', 0); }
  };
  I.ayran = (c, x, y, s) => {
    const cup = () => { c.beginPath(); c.moveTo(x - .28 * s, y - .34 * s); c.lineTo(x + .28 * s, y - .34 * s); c.lineTo(x + .2 * s, y + .42 * s); c.quadraticCurveTo(x, y + .46 * s, x - .2 * s, y + .42 * s); c.closePath(); };
    cup(); fs(c, '#fffdf6', 0);
    c.save(); cup(); c.clip(); c.fillStyle = '#4a90d9'; c.fillRect(x - .3 * s, y - .02 * s, .6 * s, .22 * s);
    c.fillStyle = '#7bb3ea'; c.fillRect(x - .3 * s, y - .02 * s, .6 * s, .06 * s); c.restore();
    cup(); stroke(c, lw(s));
    ell(c, x, y - .34 * s, .28 * s, .07 * s, '#fff', Math.max(1.5, s * .05));
    circ(c, x - .1 * s, y - .39 * s, .06 * s, '#fff', Math.max(1.5, s * .04)); circ(c, x + .1 * s, y - .4 * s, .07 * s, '#fff', Math.max(1.5, s * .04));
  };
  I.kola = (c, x, y, s) => {
    const b = () => {
      c.beginPath(); c.moveTo(x - .09 * s, y - .46 * s); c.lineTo(x + .09 * s, y - .46 * s); c.lineTo(x + .09 * s, y - .26 * s);
      c.bezierCurveTo(x + .09 * s, y - .12 * s, x + .22 * s, y - .12 * s, x + .22 * s, y + .02 * s); c.lineTo(x + .22 * s, y + .38 * s);
      c.quadraticCurveTo(x + .22 * s, y + .46 * s, x + .14 * s, y + .46 * s); c.lineTo(x - .14 * s, y + .46 * s);
      c.quadraticCurveTo(x - .22 * s, y + .46 * s, x - .22 * s, y + .38 * s); c.lineTo(x - .22 * s, y + .02 * s);
      c.bezierCurveTo(x - .22 * s, y - .12 * s, x - .09 * s, y - .12 * s, x - .09 * s, y - .26 * s); c.closePath();
    };
    b(); fs(c, '#4a2418', 0);
    c.save(); b(); c.clip(); c.fillStyle = '#e53b2c'; c.fillRect(x - .3 * s, y + .06 * s, .6 * s, .26 * s);
    c.beginPath(); c.moveTo(x - .24 * s, y + .2 * s); c.bezierCurveTo(x - .1 * s, y + .08 * s, x, y + .32 * s, x + .24 * s, y + .16 * s);
    c.strokeStyle = '#fff'; c.lineWidth = s * .06; c.lineCap = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - .17 * s, y - .1 * s, .05 * s, .5 * s); c.restore();
    b(); stroke(c, lw(s));
    rr(c, x - .11 * s, y - .52 * s, .22 * s, .1 * s, s * .03, '#e53b2c', Math.max(1.5, s * .05));
  };
  I.portakal = (c, x, y, s) => {
    const g = () => { c.beginPath(); c.moveTo(x - .27 * s, y - .34 * s); c.lineTo(x + .27 * s, y - .34 * s); c.lineTo(x + .2 * s, y + .42 * s); c.quadraticCurveTo(x, y + .46 * s, x - .2 * s, y + .42 * s); c.closePath(); };
    g(); fs(c, 'rgba(225,242,255,.85)', 0);
    c.save(); g(); c.clip(); c.fillStyle = lg(c, x, y - .15 * s, x, y + .45 * s, ['#ffb42e', '#ff8a1c']); c.fillRect(x - .3 * s, y - .15 * s, .6 * s, .65 * s); c.restore();
    line(c, x + .04 * s, y + .22 * s, x - .12 * s, y - .56 * s, INK, s * .12); line(c, x + .04 * s, y + .22 * s, x - .12 * s, y - .56 * s, '#e53b2c', s * .06);
    g(); stroke(c, lw(s));
    circ(c, x + .24 * s, y - .32 * s, .15 * s, '#ff9a1f', Math.max(1.5, s * .05)); circ(c, x + .24 * s, y - .32 * s, .1 * s, '#ffd36a', 0);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; line(c, x + .24 * s + Math.cos(a) * .1 * s, y - .32 * s + Math.sin(a) * .1 * s, x + .24 * s - Math.cos(a) * .1 * s, y - .32 * s - Math.sin(a) * .1 * s, '#ff9a1f', s * .02); }
  };
  I.sabir = (c, x, y, s) => {
    ell(c, x, y + .38 * s, .4 * s, .1 * s, '#fff', lw(s)); ell(c, x, y + .38 * s, .24 * s, .05 * s, '#9cc7ee', 0);
    c.beginPath(); c.moveTo(x - .24 * s, y - .3 * s); c.bezierCurveTo(x - .3 * s, y + .1 * s, x - .15 * s, y + .36 * s, x, y + .36 * s);
    c.bezierCurveTo(x + .15 * s, y + .36 * s, x + .3 * s, y + .1 * s, x + .24 * s, y - .3 * s); c.closePath();
    fs(c, 'rgba(225,242,255,.9)', 0);
    c.save(); c.clip(); c.fillStyle = lg(c, x, y - .2 * s, x, y + .4 * s, ['#c8442a', '#8e2314']); c.fillRect(x - .3 * s, y - .2 * s, .6 * s, .6 * s); c.restore();
    c.beginPath(); c.moveTo(x - .24 * s, y - .3 * s); c.bezierCurveTo(x - .3 * s, y + .1 * s, x - .15 * s, y + .36 * s, x, y + .36 * s);
    c.bezierCurveTo(x + .15 * s, y + .36 * s, x + .3 * s, y + .1 * s, x + .24 * s, y - .3 * s); c.closePath(); stroke(c, lw(s));
    c.beginPath(); c.moveTo(x - .2 * s, y - .1 * s); c.quadraticCurveTo(x - .22 * s, y + .12 * s, x - .1 * s, y + .26 * s); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = s * .04; c.stroke();
    c.beginPath(); c.moveTo(x - .06 * s, y - .46 * s); c.quadraticCurveTo(x - .14 * s, y - .56 * s, x - .02 * s, y - .62 * s); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = s * .04; c.stroke();
  };
  I.radyo = (c, x, y, s) => {
    line(c, x + .2 * s, y - .22 * s, x + .38 * s, y - .5 * s, INK, s * .05);
    rr(c, x - .46 * s, y - .24 * s, .92 * s, .66 * s, s * .1, lg(c, x, y - .24 * s, x, y + .42 * s, ['#c98240', '#9a5a22']), lw(s));
    circ(c, x - .2 * s, y + .1 * s, .17 * s, '#f0d9a8', Math.max(1.5, s * .05));
    for (let i = -1; i <= 1; i++) line(c, x - .32 * s, y + .1 * s + i * .07 * s, x - .08 * s, y + .1 * s + i * .07 * s, INK, s * .02);
    rr(c, x + .06 * s, y - .12 * s, .3 * s, .12 * s, s * .03, '#fff4da', Math.max(1.5, s * .04));
    line(c, x + .12 * s, y - .06 * s, x + .12 * s, y - .06 * s, RED, s * .05);
    circ(c, x + .16 * s, y + .17 * s, .06 * s, GOLD, Math.max(1.5, s * .04)); circ(c, x + .32 * s, y + .17 * s, .06 * s, GOLD, Math.max(1.5, s * .04));
  };
  I.saksi = (c, x, y, s) => {
    line(c, x, y + .1 * s, x, y - .22 * s, '#3f9a33', s * .06);
    ell(c, x - .2 * s, y - .02 * s, .17 * s, .08 * s, '#57b447', Math.max(1.5, s * .045), -.5);
    ell(c, x + .2 * s, y - .08 * s, .17 * s, .08 * s, '#57b447', Math.max(1.5, s * .045), .5);
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7; ell(c, x + Math.cos(a) * .13 * s, y - .3 * s + Math.sin(a) * .13 * s, .09 * s, .06 * s, '#ff9ec0', Math.max(1.5, s * .04), a); }
    circ(c, x, y - .3 * s, .08 * s, GOLD, Math.max(1.5, s * .045));
    c.beginPath(); c.moveTo(x - .3 * s, y + .06 * s); c.lineTo(x + .3 * s, y + .06 * s); c.lineTo(x + .22 * s, y + .46 * s); c.lineTo(x - .22 * s, y + .46 * s); c.closePath();
    fs(c, lg(c, x - .3 * s, y, x + .3 * s, y, ['#e58a5a', '#c4623a']), lw(s));
    rr(c, x - .34 * s, y + .02 * s, .68 * s, .12 * s, s * .04, '#e58a5a', Math.max(2, s * .06));
  };
  I.neon = (c, x, y, s) => {
    rr(c, x - .48 * s, y - .3 * s, .96 * s, .6 * s, s * .1, '#2b1b2f', lw(s));
    c.save(); c.shadowColor = '#ff4fa0'; c.shadowBlur = s * .25;
    c.font = `800 ${s * .38}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ff8cc4'; c.fillText('TOST', x, y + s * .02); c.restore();
    rr(c, x - .4 * s, y - .22 * s, .8 * s, .44 * s, s * .06, 'rgba(0,0,0,0)', 0);
    c.beginPath(); c.roundRect(x - .4 * s, y - .22 * s, .8 * s, .44 * s, s * .06); c.strokeStyle = '#ffe66a'; c.lineWidth = s * .03; c.stroke();
  };
  I.tost3 = (c, x, y, s) => { A.machine(c, x - .45 * s, y - .38 * s, .9 * s, .76 * s, 'empty', 0); circ(c, x + .36 * s, y - .3 * s, .2 * s, GREEN, Math.max(2, s * .06)); c.font = `800 ${s * .28}px "Baloo 2",sans-serif`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+1', x + .36 * s, y - .28 * s); };
  I.turbo = (c, x, y, s) => {
    A.machine(c, x - .45 * s, y - .38 * s, .9 * s, .76 * s, 'cooking', 0);
    c.beginPath(); c.moveTo(x + .3 * s, y - .5 * s); c.lineTo(x + .08 * s, y - .12 * s); c.lineTo(x + .22 * s, y - .12 * s); c.lineTo(x + .1 * s, y + .2 * s); c.lineTo(x + .46 * s, y - .2 * s); c.lineTo(x + .3 * s, y - .2 * s); c.lineTo(x + .42 * s, y - .5 * s); c.closePath();
    fs(c, GOLD, Math.max(2, s * .05));
  };
  A.item = function (c, id, x, y, s) { const f = I[id]; if (f) f(c, x, y, s); };

  /* ---------- tost (üstten görünüş) ---------- */
  A.toast = function (c, x, y, s, state, bread, ings) {
    const raw = state === 'raw', burnt = state === 'burnt';
    const crust = burnt ? '#1c1411' : raw ? '#e7bf7c' : '#a8651f';
    const inner = burnt ? '#2e211b' : raw ? '#fbe8bd' : '#dc9a4a';
    const round = bread === 'ayvalik';
    const shape = (sc, dy) => {
      if (round) { c.beginPath(); c.ellipse(x, y + (dy || 0), .46 * s * sc, .38 * s * sc, 0, 0, TAU); }
      else slicePath(c, x, y + (dy || 0), s * sc);
    };
    // sızan malzemeler
    if (ings && ings.length) {
      ings.forEach((id, i) => {
        const col = SB.data.INGS[id].col, n = ings.length;
        const px = x + (i - (n - 1) / 2) * .26 * s, py = y + (round ? .33 : .4) * s;
        circ(c, px, py, .11 * s, burnt ? '#2a2420' : col, Math.max(1.5, s * .04));
        circ(c, px + .17 * s * (i % 2 ? 1 : -1), py - .08 * s, .08 * s, burnt ? '#2a2420' : col, Math.max(1.5, s * .035));
      });
    }
    shape(1); fs(c, crust, Math.max(2.5, s * .07));
    shape(.8, .02 * s); c.fillStyle = inner; c.fill();
    c.save(); shape(.8, .02 * s); c.clip();
    c.strokeStyle = burnt ? 'rgba(0,0,0,.55)' : raw ? 'rgba(160,110,50,.25)' : 'rgba(80,36,10,.55)'; c.lineWidth = Math.max(1.5, s * .055); c.lineCap = 'round';
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x - .5 * s, y + k * .15 * s - .15 * s); c.lineTo(x + .5 * s, y + k * .15 * s + .25 * s); c.stroke(); }
    c.restore();
  };

  /* ---------- ekipman ---------- */
  A.machine = function (c, x, y, w, h, state, t, locked) {
    const bodyTop = y + h * .46, cx = x + w / 2;
    const gap = state === 'ready' || state === 'burnt' ? h * .14 : state === 'cooking' ? h * .05 : 0;
    if (state === 'ready') {
      c.save(); c.globalAlpha = .45 + .2 * Math.sin(t * 9);
      const g = c.createRadialGradient(cx, y + h * .5, 5, cx, y + h * .5, w * .85);
      g.addColorStop(0, 'rgba(120,255,110,.95)'); g.addColorStop(1, 'rgba(120,255,110,0)');
      c.fillStyle = g; c.fillRect(x - w * .4, y - h * .4, w * 1.8, h * 1.8); c.restore();
    }
    // gövde
    rr(c, x + 3, bodyTop, w - 6, y + h - bodyTop, 14, lg(c, x, bodyTop, x, y + h, ['#e9573f', '#b8321f']), 4);
    rr(c, x + 12, bodyTop + 6, w - 24, 7, 3, 'rgba(255,255,255,.35)', 0);
    // ızgara plakası
    rr(c, x + 10, bodyTop - 3, w - 20, 12, 5, '#4a3a33', 3);
    // tost bandı
    if (gap > 0) {
      const col = state === 'burnt' ? '#1c1411' : state === 'ready' ? '#c98238' : '#e9c98a';
      rr(c, x + 16, bodyTop - gap - 2, w - 32, gap + 6, 5, col, 3);
      if (state !== 'cooking') for (let i = 0; i < 4; i++) line(c, x + 30 + i * (w - 60) / 3, bodyTop - gap + 1, x + 30 + i * (w - 60) / 3 + 5, bodyTop + 2, state === 'burnt' ? '#000' : '#6b3a14', 3);
    }
    // kapak
    const lidH = h * .26, lidY = bodyTop - gap - lidH + 4;
    rr(c, x + 6, lidY, w - 12, lidH, 12, lg(c, x, lidY, x, lidY + lidH, ['#e9eff2', '#a9b7be']), 4);
    rr(c, x + 16, lidY + 5, w - 32, 5, 2, 'rgba(255,255,255,.7)', 0);
    rr(c, cx - 18, lidY - 9, 36, 12, 6, '#4a3a33', 3);
    // düğme ve ışık
    circ(c, x + 24, bodyTop + (y + h - bodyTop) * .52, 11, '#f4e8c8', 3.5); line(c, x + 24, bodyTop + (y + h - bodyTop) * .52, x + 24 + 5, bodyTop + (y + h - bodyTop) * .52 - 6, INK, 3);
    const lc = state === 'cooking' ? '#ff9a1f' : state === 'ready' ? '#44e04a' : state === 'burnt' ? '#ff2a2a' : '#6b4a40';
    c.save(); if (state !== 'empty') { c.shadowColor = lc; c.shadowBlur = 14; }
    circ(c, x + w - 26, bodyTop + (y + h - bodyTop) * .52, 10, lc, 3.5); c.restore();
    // ayaklar
    rr(c, x + 14, y + h - 4, 18, 8, 3, INK, 0); rr(c, x + w - 32, y + h - 4, 18, 8, 3, INK, 0);
    if (locked) {
      c.fillStyle = 'rgba(60,70,75,.62)'; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
      A.lock(c, cx, y + h * .46, Math.min(w, h) * .6);
    }
  };

  A.plate = function (c, x, y, w, h) {
    ell(c, x + w / 2, y + h / 2 + 4, w / 2, h / 2, 'rgba(0,0,0,.18)', 0);
    ell(c, x + w / 2, y + h / 2, w / 2, h / 2, lg(c, x, y, x, y + h, ['#ffffff', '#dfe8f0']), 4);
    ell(c, x + w / 2, y + h / 2, w / 2 - 9, h / 2 - 7, '#fff', 0);
    c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 12, h / 2 - 9, 0, 0, TAU); c.strokeStyle = '#4a90d9'; c.lineWidth = 4; c.stroke();
  };

  A.basket = function (c, x, y, w, h, bread, locked, name) {
    const bTop = y + h * .45;
    // ekmekler
    const sz = w * .52;
    A.item(c, bread, x + w * .3, bTop - 2, sz); A.item(c, bread, x + w * .7, bTop - 2, sz); A.item(c, bread, x + w * .5, bTop - sz * .26, sz);
    c.beginPath(); c.moveTo(x + 2, bTop); c.lineTo(x + w - 2, bTop); c.lineTo(x + w - 10, y + h); c.lineTo(x + 10, y + h); c.closePath();
    fs(c, lg(c, x, bTop, x, y + h, ['#c98240', '#98591f']), 4);
    c.save(); c.clip(); c.strokeStyle = 'rgba(58,32,18,.35)'; c.lineWidth = 3;
    for (let i = 1; i < 4; i++) { const yy = bTop + i * (y + h - bTop) / 4; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    for (let i = 0; i <= 8; i++) { const xx = x + i * w / 8; c.beginPath(); c.moveTo(xx, bTop); c.lineTo(xx + (i % 2 ? 5 : -5), y + h); c.stroke(); }
    c.restore();
    rr(c, x - 2, bTop - 6, w + 4, 12, 6, '#d99a52', 4);
    if (locked) { c.fillStyle = 'rgba(70,80,85,.62)'; c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, h + 8, 12); c.fill(); A.lock(c, x + w / 2, y + h * .4, w * .5); }
  };

  A.board = function (c, x, y, w, h) {
    ell(c, x + w / 2, y + h - 4, w / 2 - 4, 6, 'rgba(0,0,0,.2)', 0);
    rr(c, x, y, w, h - 8, 14, lg(c, x, y, x, y + h, ['#c98240', '#a56a2a']), 4);
    rr(c, x + 8, y + 8, w - 16, h - 24, 8, 'rgba(255,230,180,.22)', 0);
    ell(c, x + w - 16, y + 18, 6, 6, INK, 0);
  };

  A.tub = function (c, x, y, w, h, id, locked, name) {
    const rimY = y + h * .34;
    ell(c, x + w / 2, rimY, w / 2 - 2, 14, '#5d6b72', 4);
    const s = w * .4;
    const pos = [[.28, .18], [.72, .18], [.5, .12], [.38, .28], [.62, .3], [.5, .34]];
    pos.forEach(([a, b]) => A.item(c, id, x + w * a, y + h * b, s));
    c.beginPath(); c.moveTo(x + 2, rimY); c.quadraticCurveTo(x + w / 2, rimY + 26, x + w - 2, rimY); c.lineTo(x + w - 10, y + h - 4); c.quadraticCurveTo(x + w / 2, y + h + 6, x + 10, y + h - 4); c.closePath();
    fs(c, lg(c, x, y, x + w, y, ['#aebbc2', '#eef3f5', '#aebbc2']), 4);
    rr(c, x + 14, y + h * .64, w - 28, 24, 8, CREAM, 3);
    c.font = '800 16px "Nunito",sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x + w / 2, y + h * .64 + 13);
    if (locked) {
      c.fillStyle = 'rgba(70,80,85,.66)'; c.beginPath(); c.roundRect(x - 3, y - 6, w + 6, h + 12, 14); c.fill();
      A.lock(c, x + w / 2, y + h * .36, w * .42);
    }
  };

  A.drinkCabinet = function (c, x, y, w, h) {
    rr(c, x, y, w, h, 14, lg(c, x, y, x, y + h, ['#5aa9f0', '#2f78c4']), 5);
    rr(c, x + 10, y + 10, w - 20, h - 20, 8, lg(c, x, y, x, y + h, ['#e9f6ff', '#c3e0f5']), 3);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 24, y + 22); c.lineTo(x + 52, y + 22); c.stroke();
  };

  /* ---------- karakterler ---------- */
  function face(c, cx, cy, mood, blink, look) {
    const eh = blink ? 1.5 : 10;
    [-1, 1].forEach((d) => {
      ell(c, cx + d * 12, cy - 4, 9, eh, '#fff', 3);
      if (!blink) circ(c, cx + d * 12 + (look || 0), cy - 3, 4.6, INK, 0);
      if (!blink) circ(c, cx + d * 12 + (look || 0) - 1.5, cy - 5.5, 1.6, '#fff', 0);
    });
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 3.4;
    if (mood === 'angry') {
      c.beginPath(); c.moveTo(cx - 21, cy - 19); c.lineTo(cx - 5, cy - 13); c.moveTo(cx + 21, cy - 19); c.lineTo(cx + 5, cy - 13); c.stroke();
      c.beginPath(); c.arc(cx, cy + 20, 9, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    } else if (mood === 'happy') {
      c.beginPath(); c.moveTo(cx - 20, cy - 19); c.quadraticCurveTo(cx - 12, cy - 24, cx - 4, cy - 19); c.moveTo(cx + 20, cy - 19); c.quadraticCurveTo(cx + 12, cy - 24, cx + 4, cy - 19); c.stroke();
      c.beginPath(); c.moveTo(cx - 11, cy + 9); c.quadraticCurveTo(cx, cy + 26, cx + 11, cy + 9); c.closePath(); c.fillStyle = '#8a1f1f'; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(cx, cy + 17, 5, 3, 0, 0, TAU); c.fillStyle = '#ff7a7a'; c.fill();
    } else {
      c.beginPath(); c.moveTo(cx - 20, cy - 18); c.lineTo(cx - 4, cy - 18); c.moveTo(cx + 20, cy - 18); c.lineTo(cx + 4, cy - 18); c.stroke();
      c.beginPath(); c.moveTo(cx - 8, cy + 15); c.lineTo(cx + 8, cy + 15); c.stroke();
    }
    ell(c, cx - 25, cy + 9, 6, 4, 'rgba(255,110,110,.35)', 0); ell(c, cx + 25, cy + 9, 6, 4, 'rgba(255,110,110,.35)', 0);
  }

  const LOOK = {
    teyze:   { top: '#9b59c9', skin: '#f0c39a' },
    ogrenci: { top: '#3d7fd9', skin: '#f2c8a2' },
    taksici: { top: '#ffd23d', skin: '#e8b48a' },
    esnaf:   { top: '#6f8796', skin: '#eab58c' },
    abla:    { top: '#e04a3a', skin: '#f5cfa8' },
    dede:    { top: '#4eae48', skin: '#f0c9a4' },
  };

  // cx, cy = kafa merkezi; bot = gövde alt çizgisi
  A.customer = function (c, kind, cx, cy, mood, t, bot) {
    const L = LOOK[kind], bob = Math.sin(t * 2.2) * 1.6;
    cy += bob;
    const blink = (t * 1000 + cx * 7) % 3400 < 130;
    // gövde
    c.beginPath(); c.moveTo(cx - 66, bot); c.lineTo(cx - 66, cy + 66); c.quadraticCurveTo(cx - 66, cy + 38, cx - 30, cy + 34);
    c.lineTo(cx + 30, cy + 34); c.quadraticCurveTo(cx + 66, cy + 38, cx + 66, cy + 66); c.lineTo(cx + 66, bot); c.closePath();
    fs(c, lg(c, 0, cy + 34, 0, bot, [L.top, shade(L.top, -.18)]), 4.5);
    if (kind === 'ogrenci') { [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(cx + d * 40, cy + 36); c.lineTo(cx + d * 48, bot); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#e04a3a'; c.lineWidth = 10; c.stroke(); }); }
    if (kind === 'esnaf') { c.beginPath(); c.moveTo(cx - 14, cy + 34); c.lineTo(cx, cy + 56); c.lineTo(cx + 14, cy + 34); c.closePath(); fs(c, '#fff', 3); }
    if (kind === 'abla') { c.beginPath(); c.arc(cx, cy + 36, 18, 0, Math.PI); c.closePath(); fs(c, '#ffd23d', 0); c.beginPath(); c.arc(cx, cy + 36, 18, 0, Math.PI); stroke(c, 3); }
    // boyun
    rr(c, cx - 10, cy + 22, 20, 18, 5, L.skin, 3.5);
    // arka saç
    if (kind === 'abla') circ(c, cx, cy - 40, 17, '#7a3b1d', 4);
    if (kind === 'dede') { circ(c, cx - 30, cy + 2, 11, '#f4f4f4', 3.5); circ(c, cx + 30, cy + 2, 11, '#f4f4f4', 3.5); }
    // kulaklar
    circ(c, cx - 34, cy + 2, 7, L.skin, 3.5); circ(c, cx + 34, cy + 2, 7, L.skin, 3.5);
    // kafa
    circ(c, cx, cy, 34, lg(c, 0, cy - 34, 0, cy + 34, [shade(L.skin, .08), L.skin]), 4.5);
    // saç/şapka
    if (kind === 'teyze') {
      c.beginPath(); c.arc(cx, cy - 2, 40, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(cx + 36, cy + 16); c.quadraticCurveTo(cx + 30, cy - 18, cx, cy - 20); c.quadraticCurveTo(cx - 30, cy - 18, cx - 36, cy + 16); c.closePath();
      fs(c, '#ff9ec0', 4.5);
      c.save(); c.clip(); [[-24, -24], [-8, -34], [10, -30], [26, -22], [-30, -8], [30, -6], [0, -22], [-16, -14], [18, -14]].forEach(([a, b]) => circ(c, cx + a, cy + b, 3.2, '#fff', 0)); c.restore();
    } else if (kind === 'ogrenci') {
      c.beginPath(); c.moveTo(cx - 35, cy - 4); c.quadraticCurveTo(cx - 38, cy - 40, cx - 6, cy - 38); c.quadraticCurveTo(cx + 8, cy - 46, cx + 20, cy - 36); c.quadraticCurveTo(cx + 40, cy - 28, cx + 35, cy - 4);
      c.quadraticCurveTo(cx + 26, cy - 22, cx + 8, cy - 26); c.quadraticCurveTo(cx - 8, cy - 18, cx - 20, cy - 28); c.quadraticCurveTo(cx - 32, cy - 20, cx - 35, cy - 4); c.closePath(); fs(c, '#2a1c17', 4);
    } else if (kind === 'taksici') {
      c.beginPath(); c.arc(cx, cy - 8, 36, Math.PI, 0); c.closePath(); fs(c, '#ffd23d', 4.5);
      rr(c, cx - 4, cy - 14, 46, 10, 5, '#e3aa14', 4); rr(c, cx - 14, cy - 36, 28, 8, 4, '#222', 3);
    } else if (kind === 'esnaf') {
      c.beginPath(); c.moveTo(cx - 35, cy - 2); c.quadraticCurveTo(cx - 38, cy - 38, cx, cy - 38); c.quadraticCurveTo(cx + 38, cy - 38, cx + 35, cy - 2);
      c.quadraticCurveTo(cx + 28, cy - 22, cx, cy - 22); c.quadraticCurveTo(cx - 28, cy - 22, cx - 35, cy - 2); c.closePath(); fs(c, '#a9a9ae', 4);
    } else if (kind === 'abla') {
      c.beginPath(); c.moveTo(cx - 35, cy - 2); c.quadraticCurveTo(cx - 38, cy - 38, cx, cy - 38); c.quadraticCurveTo(cx + 38, cy - 38, cx + 35, cy - 2);
      c.quadraticCurveTo(cx + 24, cy - 22, cx + 6, cy - 24); c.quadraticCurveTo(cx - 6, cy - 14, cx - 20, cy - 20); c.quadraticCurveTo(cx - 30, cy - 18, cx - 35, cy - 2); c.closePath(); fs(c, '#7a3b1d', 4);
    } else if (kind === 'dede') {
      c.beginPath(); c.moveTo(cx - 33, cy - 8); c.quadraticCurveTo(cx - 20, cy - 26, cx, cy - 18); c.quadraticCurveTo(cx + 20, cy - 26, cx + 33, cy - 8); c.quadraticCurveTo(cx + 30, cy - 34, cx, cy - 34); c.quadraticCurveTo(cx - 30, cy - 34, cx - 33, cy - 8); c.closePath(); fs(c, '#f4f4f4', 3.5);
    }
    face(c, cx, cy, mood, blink, 0);
    // yüz aksesuarları
    if (kind === 'taksici') { rr(c, cx - 13, cy + 8, 26, 8, 4, '#2a1c17', 3); face(c, cx, cy, mood, blink, 0); }
    if (kind === 'esnaf') { c.beginPath(); c.moveTo(cx - 20, cy + 8); c.quadraticCurveTo(cx - 8, cy + 2, cx, cy + 8); c.quadraticCurveTo(cx + 8, cy + 2, cx + 20, cy + 8); c.quadraticCurveTo(cx + 8, cy + 18, cx, cy + 12); c.quadraticCurveTo(cx - 8, cy + 18, cx - 20, cy + 8); c.closePath(); fs(c, '#a9a9ae', 3.5); }
    if (kind === 'dede') { [-1, 1].forEach((d) => { c.beginPath(); c.arc(cx + d * 12, cy - 4, 12, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); }); line(c, cx - 2, cy - 5, cx + 2, cy - 5, INK, 3.4); }
    if (kind === 'abla') { c.beginPath(); c.ellipse(cx, cy + 17, 8, 3, 0, 0, TAU); c.fillStyle = mood === 'happy' ? 'rgba(255,255,255,0)' : '#ff6f91'; c.fill(); }
  };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  A.chef = function (c, cx, cy, mood, t, bot) {
    cy += Math.sin(t * 2) * 1.4;
    // gövde
    c.beginPath(); c.moveTo(cx - 78, bot); c.lineTo(cx - 78, cy + 74); c.quadraticCurveTo(cx - 78, cy + 44, cx - 36, cy + 40); c.lineTo(cx + 36, cy + 40); c.quadraticCurveTo(cx + 78, cy + 44, cx + 78, cy + 74); c.lineTo(cx + 78, bot); c.closePath();
    fs(c, '#fffaf0', 4.5);
    // yelek
    [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(cx + d * 26, cy + 41); c.lineTo(cx + d * 78, cy + 48); c.lineTo(cx + d * 78, bot); c.lineTo(cx + d * 22, bot); c.closePath(); fs(c, lg(c, 0, cy + 40, 0, bot, ['#e9573f', '#b8321f']), 4.5); });
    for (let i = 0; i < 3; i++) circ(c, cx + 8, cy + 66 + i * 20, 3.2, GOLD, 0);
    // havlu
    c.save(); c.translate(cx - 58, cy + 52); c.rotate(-.35); rr(c, -14, -6, 30, 78, 6, '#fff', 4);
    c.save(); c.beginPath(); c.roundRect(-14, -6, 30, 78, 6); c.clip(); c.fillStyle = '#4a90d9'; for (let k = 0; k < 6; k++) c.fillRect(-14, k * 14, 30, 6); c.restore(); rr(c, -14, -6, 30, 78, 6, 'rgba(0,0,0,0)', 4); c.restore();
    rr(c, cx - 11, cy + 28, 22, 16, 5, '#f0c39a', 3.5);
    circ(c, cx - 40, cy + 2, 8, '#f0c39a', 3.5); circ(c, cx + 40, cy + 2, 8, '#f0c39a', 3.5);
    circ(c, cx, cy, 40, lg(c, 0, cy - 40, 0, cy + 40, ['#f7d4b0', '#f0c39a']), 4.5);
    // şapka
    circ(c, cx - 26, cy - 54, 22, '#fff', 4.5); circ(c, cx + 26, cy - 54, 22, '#fff', 4.5); circ(c, cx, cy - 68, 26, '#fff', 4.5);
    rr(c, cx - 38, cy - 54, 76, 22, 6, '#fff', 4.5);
    line(c, cx - 30, cy - 43, cx + 30, cy - 43, '#d8dde0', 3);
    face(c, cx, cy + 2, mood, ((t * 1000) % 4100) < 130, 0);
    // pala bıyık
    c.fillStyle = '#1e1410'; c.strokeStyle = INK; c.lineWidth = 3.5;
    [-1, 1].forEach((d) => { c.beginPath(); c.moveTo(cx, cy + 12); c.quadraticCurveTo(cx + d * 16, cy + 2, cx + d * 36, cy + 12); c.quadraticCurveTo(cx + d * 46, cy + 18, cx + d * 40, cy + 6); c.quadraticCurveTo(cx + d * 22, cy + 22, cx, cy + 20); c.closePath(); c.fill(); c.stroke(); });
  };

  A.balloon = function (c, x, y, w, h, tx) {
    c.beginPath(); c.roundRect(x, y, w, h, 16);
    c.moveTo(tx - 12, y + h - 1); c.lineTo(tx, y + h + 14); c.lineTo(tx + 12, y + h - 1);
    c.fillStyle = '#fff'; c.fill(); stroke(c, 4.5);
    c.beginPath(); c.moveTo(tx - 9, y + h - 2); c.lineTo(tx + 9, y + h - 2); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
  };

  /* ---------- arka plan parçaları ---------- */
  A.awning = function (c, w, y1) {
    const sw = 64;
    for (let i = 0; i * sw < w + sw; i++) {
      c.fillStyle = i % 2 ? '#fff' : RED; c.fillRect(i * sw, 0, sw, y1);
      c.beginPath(); c.arc(i * sw + sw / 2, y1, sw / 2, 0, Math.PI); c.fillStyle = i % 2 ? '#fff' : RED; c.fill();
    }
    c.beginPath(); c.moveTo(0, y1 + 0);
    for (let i = 0; i * sw < w + sw; i++) c.arc(i * sw + sw / 2, y1, sw / 2, Math.PI, 0, true);
    c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, y1 - 14, w, 14);
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(0, 0, w, 10);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  };

  A.wall = function (c, w, y0, y1) {
    c.fillStyle = lg(c, 0, y0, 0, y1, ['#38aca4', '#2a8c85']); c.fillRect(0, y0, w, y1 - y0);
    const tw = 64, th = 42;
    c.strokeStyle = 'rgba(14,70,66,.45)'; c.lineWidth = 3;
    for (let yy = y0 + th; yy < y1; yy += th) { c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy); c.stroke(); }
    let r = 0;
    for (let yy = y0; yy < y1; yy += th, r++) for (let xx = (r % 2 ? -tw / 2 : 0); xx < w; xx += tw) { c.beginPath(); c.moveTo(xx + tw, yy); c.lineTo(xx + tw, yy + th); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.07)';
    r = 0; for (let yy = y0; yy < y1; yy += th, r++) for (let xx = (r % 2 ? -tw / 2 : 0); xx < w; xx += tw) c.fillRect(xx + 5, yy + 5, tw - 10, 7);
    // üst ve alt şerit
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y0, w, 12);
    c.fillStyle = lg(c, 0, y1 - 20, 0, y1, ['rgba(0,0,0,0)', 'rgba(0,0,0,.25)']); c.fillRect(0, y1 - 20, w, 20);
  };

  A.jar = function (c, x, y, w, h, col, lid) {
    rr(c, x, y, w, h, 8, 'rgba(235,248,252,.8)', 3.5);
    rr(c, x + 4, y + h * .35, w - 8, h * .6, 5, col, 0);
    rr(c, x - 2, y - 7, w + 4, 10, 4, lid || '#e9573f', 3.5);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 5, y + 8, 4, h * .5);
  };

  A.shelf = function (c, x, y, w, jars) {
    let jx = x + 6;
    jars.forEach(([jw, jh, col, lid]) => { A.jar(c, jx, y - jh, jw, jh, col, lid); jx += jw + 8; });
    rr(c, x - 4, y, w + 8, 12, 4, '#b06c2e', 4);
    c.beginPath(); c.moveTo(x + 6, y + 12); c.lineTo(x + 6, y + 30); c.moveTo(x + w - 6, y + 12); c.lineTo(x + w - 6, y + 30); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  };

  A.lamp = function (c, x, y, len) {
    line(c, x, y, x, y + len, INK, 4);
    c.beginPath(); c.moveTo(x - 8, y + len); c.lineTo(x + 8, y + len); c.lineTo(x + 30, y + len + 28); c.lineTo(x - 30, y + len + 28); c.closePath(); fs(c, lg(c, x - 30, 0, x + 30, 0, ['#f0654c', '#b8321f']), 4);
    ell(c, x, y + len + 30, 22, 6, '#ffe9a0', 3);
    c.save(); const g = c.createRadialGradient(x, y + len + 30, 4, x, y + len + 30, 70); g.addColorStop(0, 'rgba(255,235,150,.45)'); g.addColorStop(1, 'rgba(255,235,150,0)'); c.fillStyle = g; c.fillRect(x - 70, y + len, 140, 120); c.restore();
  };

  A.menuBoard = function (c, x, y, w, h) {
    rr(c, x, y, w, h, 8, '#2f6b3a', 0); rr(c, x, y, w, h, 8, 'rgba(0,0,0,0)', 5);
    c.beginPath(); c.roundRect(x, y, w, h, 8); c.strokeStyle = '#b06c2e'; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.roundRect(x - 3.5, y - 3.5, w + 7, h + 7, 10); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.font = '800 13px "Nunito",sans-serif'; c.fillStyle = '#fff4da'; c.textBaseline = 'middle';
    const rows = [['Kaşarlı tost', '20 ₺'], ['Sucuklu kaşarlı', '34 ₺'], ['Ayran', '8 ₺']];
    rows.forEach(([a, b], i) => { c.textAlign = 'left'; c.fillText(a, x + 10, y + 13 + i * 15.5); c.textAlign = 'right'; c.fillText(b, x + w - 10, y + 13 + i * 15.5); });
  };

  A.neonSign = function (c, x, y) {
    rr(c, x, y, 84, 56, 10, '#2b1b2f', 4.5);
    c.save(); c.shadowColor = '#ff4fa0'; c.shadowBlur = 18; c.font = '800 28px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff9ccb';
    c.fillText('TOST', x + 42, y + 30); c.restore();
    c.beginPath(); c.roundRect(x + 6, y + 6, 72, 44, 6); c.strokeStyle = '#ffe66a'; c.lineWidth = 2.5; c.save(); c.shadowColor = '#ffe66a'; c.shadowBlur = 10; c.stroke(); c.restore();
  };

  A.counter = function (c, w, y0) {
    // tezgâh üstü
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y0 + 30, w, 14);
    c.fillStyle = lg(c, 0, y0, 0, y0 + 30, ['#fff8e6', '#f0e0b8']); c.fillRect(0, y0, w, 30);
    c.beginPath(); c.moveTo(0, y0); c.lineTo(w, y0); c.moveTo(0, y0 + 30); c.lineTo(w, y0 + 30); c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
    // çalışma yüzeyi
    c.fillStyle = lg(c, 0, y0 + 30, 0, 600, ['#d9e3e8', '#b4c2ca']); c.fillRect(0, y0 + 30, w, 600 - y0 - 30);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-40 + i * 200, y0 + 36); c.lineTo(60 + i * 200, 600); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, y0 + 30, w, 8);
  };

  SB.art = A;
})();
