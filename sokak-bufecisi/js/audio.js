/* Sokak Büfecisi: ses dosyası yok, kısa bip sesleri üretilir (WebAudio) */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  let ac = null;

  // [frekans, süre, dalga]
  const SEQ = {
    bread:     [[196, .09, 'triangle']],
    place:     [[392, .05, 'square'], [311, .07, 'square']],
    ready:     [[880, .09, 'sine'], [0, .05], [880, .1, 'sine']],
    burn:      [[130, .28, 'sawtooth']],
    custIn:    [[523, .07, 'triangle'], [659, .09, 'triangle']],
    part:      [[659, .07, 'triangle'], [784, .1, 'triangle']],
    done:      [[523, .08, 'triangle'], [659, .08, 'triangle'], [784, .08, 'triangle'], [1047, .16, 'triangle']],
    angry:     [[311, .12, 'sawtooth'], [247, .12, 'sawtooth'], [185, .22, 'sawtooth']],
    dayWin:    [[523, .13, 'triangle'], [659, .13, 'triangle'], [784, .13, 'triangle'], [1047, .3, 'triangle']],
    dayLose:   [[392, .16, 'triangle'], [330, .16, 'triangle'], [262, .3, 'triangle']],
    buy:       [[523, .08, 'triangle'], [659, .08, 'triangle'], [784, .14, 'triangle']],
    tap:       [[440, .03, 'sine']],
    warn:      [[220, .08, 'square']],
  };

  const audio = {
    on: true,
    unlock() {
      try {
        if (!ac) {
          const C = window.AudioContext || window.webkitAudioContext;
          if (C) ac = new C();
        }
        if (ac && ac.state === 'suspended') ac.resume();
      } catch (e) {}
    },
    play(name, n) {
      if (!audio.on || !ac) return;
      let seq = SEQ[name];
      if (!seq) return;
      if (name === 'ingredient') return;
      let t = ac.currentTime + 0.01;
      for (const [f, d, type] of seq) {
        if (f > 0) tone(f, t, d, type || 'sine');
        t += d;
      }
    },
    // malzeme sayısı arttıkça yükselen nota
    ingredient(n) {
      if (!audio.on || !ac) return;
      const f = 262 * Math.pow(2, (Math.min(n, 6) * 2) / 12);
      tone(f, ac.currentTime + 0.01, 0.1, 'triangle');
    },
  };

  function tone(f, t, d, type) {
    try {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + d + 0.06);
    } catch (e) {}
  }

  /* ---- ortam sesleri: şehir uğultusu, kuşlar, martı, adım, cızırtı, radyo ---- */
  let rainG = null, nb = null, amb = null, siz = null, bird = 2, mus = 0, step = 0;
  function noiseBuf() { if (nb) return nb; nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = l * .97 + w * .03; d[i] = l * 6 * .5 + w * .12; } return nb; }
  function loop(type, f, q) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(ac.destination); s.start(); return g; }
  function burst(f, d, v, type) { if (!ac || !audio.on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf(); b.type = type || 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(ac.destination); s.start(t, Math.random()); s.stop(t + d); }
  function chirp(f0, f1, d, v, at) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (at || 0); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); }
  function pluck(f, t, v) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.003; b.type = 'lowpass'; b.frequency.setValueAtTime(3200, t); b.frequency.exponentialRampToValueAtTime(500, t + .5); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .75); o.connect(b); o2.connect(b); b.connect(g); g.connect(ac.destination); o.start(t); o2.start(t); o.stop(t + .8); o2.stop(t + .8); }
  const HIC = [0, 1, 4, 5, 7, 8, 11, 12]; let deg = 4, mt = 0;
  audio.tick = function (dt, st) { // st: {night, sizzle(0-3), radio(0-1), sea(0-1)}
    if (!ac) return; const on = audio.on ? 1 : 0;
    if (!amb) { amb = loop('lowpass', 380, .3); siz = loop('highpass', 4200, .4); amb.sea = loop('lowpass', 700, .2); rainG = loop('highpass', 1500, .2); }
    const k = Math.min(1, dt * 3); amb.gain.value += (on * (.05 - .025 * st.night) - amb.gain.value) * k; siz.gain.value += (on * Math.min(3, st.sizzle) * .035 - siz.gain.value) * k; amb.sea.gain.value += (on * ((st.wind || 0) * (.07 + .05 * Math.sin(ac.currentTime * .9)) + st.sea * (.10 + .05 * Math.sin(ac.currentTime * .7))) - amb.sea.gain.value) * k;
    rainG.gain.value += (on * (st.rain || 0) * .1 - rainG.gain.value) * k;
    if (!on) return; bird -= dt * (1 - (st.rain || 0) * .8); if (bird < 0) { bird = 2 + Math.random() * 5; if (st.sea > .3 && Math.random() < .6) { for (let i = 0; i < 3; i++) chirp(1500, 850, .22, .035, i * .28); } else if (st.night < .4) { const f = 2600 + Math.random() * 1600; for (let i = 0; i < 2 + Math.random() * 4; i++) chirp(f, f * (1.1 + Math.random() * .4), .07, .018, i * .11); } }
    if (st.radio > .03) { if (mt < ac.currentTime) mt = ac.currentTime + .05; while (mt < ac.currentTime + .3) { const b = mus++ % 16; deg = Math.max(0, Math.min(7, deg + [-1, 1, -2, 1, 2, -1][Math.floor(Math.random() * 6)])); if (b % 16 === 0) deg = 0; const f = 220 * Math.pow(2, HIC[deg] / 12); if (b % 2 === 0 || Math.random() < .45) pluck(f, mt, .05 * st.radio); if (b % 4 === 0) pluck(b % 8 ? 164.8 : 110, mt, .05 * st.radio); mt += .19; } }
  };
  /* sokak sazı: tek kanal; mesafe (v) ve yön (pan) her karede güncellenir, sıradaki nota al() ile istenir */
  let sz = null, szT = 0;
  function tel(f, t, v, d) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.004; b.type = 'lowpass'; b.Q.value = 2; b.frequency.setValueAtTime(4200, t); b.frequency.exponentialRampToValueAtTime(700, t + d * .7); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(b); o2.connect(b); b.connect(g); g.connect(sz); o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02); }
  audio.saz = function (v, pan, al) {
    if (!ac) return; const h = audio.on ? v * .85 : 0; if (!sz) { if (h < .004) return; sz = ac.createGain(); sz.gain.value = 0; sz.pn = ac.createStereoPanner ? ac.createStereoPanner() : null; if (sz.pn) { sz.connect(sz.pn); sz.pn.connect(ac.destination); } else sz.connect(ac.destination); }
    sz.gain.setTargetAtTime(h, ac.currentTime, .08); if (sz.pn) sz.pn.pan.setTargetAtTime(pan, ac.currentTime, .08); if (h < .004) return; if (szT < ac.currentTime) szT = ac.currentTime + .06;
    while (szT < ac.currentTime + .35) { const n = al(), f = 293.66; if (n[0] !== null) { tel(f * Math.pow(2, n[0] / 12), szT, .13, Math.min(1.5, n[1] + .5)); if (n[1] > .4) tel(f * Math.pow(2, n[0] / 12), szT + n[1] * .5, .07, .5); } if (n[2] !== null) tel(f / 2 * Math.pow(2, n[2] / 12), szT, .07, 1.2); szT += n[1]; }
  };
  audio.pul = function () { burst(2100, .045, .3); burst(700, .06, .22); }; audio.kir = function () { burst(2400, .05, .4); burst(420, .12, .4); }; audio.zar = function () { for (let i = 0; i < 5; i++) setTimeout(function () { burst(2600 + Math.random() * 900, .035, .24); }, i * i * 14 + i * 38); };
  audio.step = function (s, k) { k = k || 1; const r = .88 + Math.random() * .24; if (s === 'wood') { burst(420 * r, .09, .2 * k); return; } if (s === 'wet') { burst(2600 * r, .12, .07 * k); burst(700 * r, .07, .09 * k); return; } burst((s === 'road' ? 900 : 1400) * r, .07, .10 * k); };
  audio.jump = function () { burst(1100, .1, .09); };
  /* scooter motoru: hız 0–1; -1 susturur */
  let sct = null; audio.motor = function (k) { if (!ac) return; if (k < 0 || !audio.on) { if (sct) { sct.g.gain.setTargetAtTime(0, ac.currentTime, .12); const q = sct; sct = null; setTimeout(function () { q.o.forEach(function (o) { o.stop(); }); q.g.disconnect(); }, 700); } return; } if (!sct) { const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2; g.gain.value = 0; const o = ['sawtooth', 'square'].map(function (t) { const q = ac.createOscillator(); q.type = t; q.connect(f); q.start(); return q; }); f.connect(g); g.connect(ac.destination); sct = { g: g, f: f, o: o }; } const t = ac.currentTime; sct.o[0].frequency.setTargetAtTime(46 + k * 88, t, .09); sct.o[1].frequency.setTargetAtTime(23.4 + k * 44, t, .09); sct.f.frequency.setTargetAtTime(240 + k * 620, t, .1); sct.g.gain.setTargetAtTime(.028 + k * .038, t, .12); };
  audio.hav = function (v) { if (!ac || !audio.on) return; [0, .22].forEach(function (d) { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + d; o.type = 'sawtooth'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(430, t + .03); o.frequency.exponentialRampToValueAtTime(170, t + .13); b.type = 'bandpass'; b.frequency.value = 850; b.Q.value = 1.1; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.34 * (v || 1), t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + .16); o.connect(b); b.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .18); }); };
  audio.meow = function () { if (!ac || !audio.on) return; const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(760, t + .14); o.frequency.exponentialRampToValueAtTime(430, t + .55); b.type = 'bandpass'; b.Q.value = 3; b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(2000, t + .2); b.frequency.linearRampToValueAtTime(900, t + .55); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .58); o.connect(b); b.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .6); for (let i = 0; i < 22; i++) setTimeout(function () { burst(150, .08, .22, 'lowpass'); }, 700 + i * 95); };
  audio.perfect = function () { if (!ac || !audio.on) return; chirp(1318, 1325, .22, .07); chirp(1760, 1770, .3, .07, .08); };
  audio.horn = function (v) { if (!ac || !audio.on || v < .02) return; for (const f of [392, 494]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05 * v, t); g.gain.setValueAtTime(.05 * v, t + .22); g.gain.linearRampToValueAtTime(0, t + .27); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .3); } };
  audio.cash = function () { if (!ac || !audio.on) return; chirp(2100, 2150, .3, .08); chirp(2800, 2850, .4, .06, .07); burst(5000, .08, .12); };
  audio.sos = function () { burst(520 + Math.random() * 160, .22, .16, 'lowpass'); burst(1500, .1, .04); };
  audio.whoosh = function () { burst(900, .16, .22); setTimeout(function () { burst(1700, .1, .14); }, 60); };
  audio.duduk = function () { if (!ac || !audio.on) return; for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) chirp(2350 + (i % 2) * 260, 2560 - (i % 2) * 180, .07, .07, k * .34 + i * .04); burst(3200, .5, .05); };
  audio.hiss = function () { burst(5200, .5, .16, 'highpass'); };
  audio.homurtu = function () { if (!ac || !audio.on) return; for (let i = 0; i < 3; i++) { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + i * .15, f = 120 + Math.random() * 45; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .8, t + .13); b.type = 'bandpass'; b.Q.value = 4; b.frequency.value = 500 + Math.random() * 500; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .14); o.connect(b); b.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .16); } };
  audio.door = function () { if (!ac || !audio.on) return; burst(260, .16, .5, 'lowpass'); chirp(190, 120, .32, .05); setTimeout(function () { burst(900, .06, .25); }, 260); };
  audio.boot = function () { if (!ac || !audio.on) return; const t = ac.currentTime + .25; [[293.7, 0], [440, .22], [554.4, .44], [740, .74], [659.3, 1.1]].forEach(([f, d], i) => { pluck(f, t + d, .09); tone(f / 2, t + d, i > 3 ? .9 : .35, 'sine'); }); };
  audio.notify = function () { if (!ac || !audio.on) return; chirp(880, 890, .18, .08); chirp(1318, 1325, .3, .08, .13); };
  audio.box = function () { burst(2600, .28, .2, 'highpass'); setTimeout(function () { burst(500, .12, .3); }, 180); };
  audio.wet = function () { [0, 260, 520, 780].forEach(function (t, i) { setTimeout(function () { burst(i % 2 ? 900 : 1200, .2, .12); }, t); }); };
  audio.fare = function () { if (!ac || !audio.on) return; for (let i = 0; i < 2; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.type = 'sine'; o.frequency.setValueAtTime(3100 + i * 350, t); o.frequency.exponentialRampToValueAtTime(4300, t + .04); o.frequency.exponentialRampToValueAtTime(2700, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .085); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .1); } };
  audio.nota = function (f, d, v) { if (ac && audio.on) pluck(f, ac.currentTime + .02 + (d || 0), v || .09); };
  audio.top = function () { burst(190, .09, .5, 'lowpass'); };
  audio.lokma = function () { burst(1500 + Math.random() * 500, .07, .16); };
  audio.clack = function () { burst(1800, .09, .3); };

  SB.audio = audio;
})();
