// =====================================================================
//  sfx.js: мягкие звуки. Всё синтезируется прямо в браузере (Web Audio),
//  поэтому не нужны файлы и нет проблем с авторскими правами.
//  Общая цепочка: звук -> мягкий фильтр -> компрессор -> колонки,
//  плюс немного «зала» (реверберации), чтобы звук был объёмным и тёплым.
// =====================================================================
const Sfx = (() => {
  let ac = null, out = null, verb = null, muted = false, master = null, level = .7;
  try { const v = parseFloat(localStorage.getItem('hanami.volume')); if (v >= 0 && v <= 1) level = v; } catch (e) {}
  try { muted = localStorage.getItem('hanami.mute') === '1'; } catch (e) {}

  function ctx() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      ac = new A();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .2;
      const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 7000; soft.Q.value = .4;
      const vol = ac.createGain(); vol.gain.value = level; master = vol;
      soft.connect(comp); comp.connect(vol); vol.connect(ac.destination);
      out = soft;
      // «зал»: затухающий шум как импульс реверберации
      const len = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const conv = ac.createConvolver(); conv.buffer = ir;
      verb = ac.createGain(); verb.gain.value = .35;
      verb.connect(conv); conv.connect(soft);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  // браузер разрешает звук только после первого нажатия
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => ctx(), { once: true, passive: true }));

  // подключить узел к выходу (wet = сколько отправить в «зал»)
  function route(node, wet = .2) {
    node.connect(out);
    if (wet > 0) { const s = ac.createGain(); s.gain.value = wet; node.connect(s); s.connect(verb); }
  }
  // мягкая нота: волна, частота, старт, длительность, громкость, атака, скольжение
  function tone(type, f, t0, dur, vol = .2, { attack = .006, slideTo = null, wet = .2, detune = 0, lp = 0 } = {}) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    let last = g;
    if (lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; g.connect(f2); last = f2; }
    o.connect(g); route(last, wet); o.start(t); o.stop(t + dur + .05);
  }
  let noiseBuf = null;
  function getNoise() {
    if (!noiseBuf) { const len = ac.sampleRate * 2; noiseBuf = ac.createBuffer(1, len, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  // шум через фильтр (для щелчков, ветра, взмахов)
  function noise(t0, dur, vol = .2, { type = 'bandpass', from = 2000, to = null, q = 1, attack = .002, wet = .1 } = {}) {
    const c = ctx(); if (!c) return;
    const src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
    src.buffer = getNoise(); src.loop = true;
    flt.type = type; flt.Q.value = q; flt.frequency.setValueAtTime(from, t);
    if (to) flt.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(flt); flt.connect(g); route(g, wet); src.start(t, Math.random()); src.stop(t + dur + .05);
  }
  const N = m => 440 * Math.pow(2, (m - 69) / 12);     // номер ноты -> частота

  // мягкий «клавиатурный» щелчок: глухой стук + короткий тихий шорох
  function key(vol = 1, pitch = 1) {
    tone('sine', 150 * pitch, 0, .05, .22 * vol, { attack: .002, slideTo: 85 * pitch, wet: 0 });
    noise(0, .028, .07 * vol, { from: 2600 * pitch, q: 2.5, wet: 0 });
    noise(.004, .02, .03 * vol, { type: 'highpass', from: 5000, wet: 0 });
  }
  // мягкий колокольчик (как маримба): основной тон + тихий обертон
  function bell(m, t0, vol = .16, dur = .7) {
    tone('sine', N(m), t0, dur, vol, { attack: .004, wet: .3 });
    tone('sine', N(m) * 4.0, t0, dur * .25, vol * .18, { attack: .002, wet: .3 });
    tone('triangle', N(m) * 2, t0, dur * .4, vol * .12, { attack: .004, wet: .3, lp: 3000 });
  }
  // ангельский хор: несколько «голосов» на гласную «А» + мерцание
  function choir(chord, t0, dur, vol = .05) {
    const c = ctx(); if (!c) return;
    const t = c.currentTime + t0;
    const bus = c.createGain(); bus.gain.setValueAtTime(0, t);
    bus.gain.linearRampToValueAtTime(vol, t + .5); bus.gain.setValueAtTime(vol, t + dur - .8); bus.gain.linearRampToValueAtTime(0, t + dur);
    // форманты гласной «а»
    const mix = c.createGain(); mix.gain.value = 1;
    [[800, 8, 1], [1150, 9, .6], [2900, 12, .25]].forEach(([f, q, a]) => {
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      const ga = c.createGain(); ga.gain.value = a * 3; bus.connect(bp); bp.connect(ga); ga.connect(mix);
    });
    route(mix, .9);
    const vib = c.createOscillator(), vibG = c.createGain(); vib.frequency.value = 5.2; vibG.gain.value = 9;
    vib.connect(vibG); vib.start(t); vib.stop(t + dur + .1);
    chord.forEach(m => [-9, 0, 8].forEach(dt => {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = N(m); o.detune.value = dt + (Math.random() * 4 - 2);
      vibG.connect(o.detune); o.connect(bus); o.start(t); o.stop(t + dur + .1);
    }));
  }
  let lastType = 0, lastHover = 0;

  const SOUNDS = {
    click() { key(1, 1); },
    hover() { const n = performance.now(); if (n - lastHover < 60) return; lastHover = n; key(.35, 1.3); },
    pop() { key(.8, 1.15); bell(84, .01, .07, .25); },
    type() { const now = performance.now(); if (now - lastType < 35) return; lastType = now; key(.55, .85 + Math.random() * .35); },
    question() { bell(76, 0, .12); bell(83, .12, .12); bell(88, .24, .1, 1); },
    turn() { bell(88, 0, .05, .4); },
    myturn() { bell(81, 0, .13, .5); bell(88, .13, .13, .9); },
    tick() { key(.6, 1.6); },
    // обычный ответ: приятный двойной колокольчик, чем реже, тем выше
    correct(tier = 0) {
      const base = [72, 74, 76, 79, 81][Math.min(4, tier)];
      bell(base, 0, .16); bell(base + 7, .09, .15); if (tier >= 2) bell(base + 12, .18, .12, 1);
    },
    // лучший ответ: ангельский хор + звёздное мерцание
    legend() {
      choir([60, 64, 67, 72, 76], 0, 2.6, .045);
      choir([65, 69, 72, 77, 81], 1.3, 2.2, .03);
      [84, 88, 91, 96, 100, 103].forEach((m, k) => bell(m, .25 + k * .11, .05, 1.2));
      noise(.1, 2.4, .025, { type: 'highpass', from: 7000, attack: .6, wet: .8 });
    },
    wrong() { tone('sine', N(62), 0, .18, .16, { slideTo: N(55), wet: .15 }); tone('sine', N(55), .14, .3, .13, { slideTo: N(50), wet: .15 }); },
    // замах катаны: нарастающий свист
    charge() { noise(0, .55, .09, { from: 500, to: 3500, q: 3, attack: .45, wet: .3 }); tone('sine', 180, 0, .55, .05, { attack: .45, slideTo: 420, wet: .2 }); },
    // удар катаны: «дзинь» — металлический звон с неровными обертонами
    slash() {
      noise(0, .12, .16, { from: 6000, to: 1500, q: .8, wet: .1 });              // взмах
      const f0 = 1320;
      [[1, .14, 1.6], [2.76, .07, 1.1], [5.40, .04, .7], [8.93, .02, .4], [1.007, .1, 1.6]].forEach(([r, v, d]) =>
        tone('sine', f0 * r, .03, d, v, { attack: .001, wet: .5 }));
      noise(.03, .04, .12, { type: 'highpass', from: 8000, wet: .3 });            // искра
      tone('sine', 110, .03, .25, .14, { attack: .002, slideTo: 60, wet: 0 });    // отдача
    },
    heart() { tone('sine', 120, 0, .25, .25, { slideTo: 70, wet: .1 }); bell(64, .05, .06, .4); },
    out() { [76, 72, 69, 64].forEach((m, k) => bell(m, k * .14, .11, .6)); },
    join() { bell(83, 0, .09, .3); bell(88, .08, .09, .5); },
    door() { noise(0, .9, .06, { type: 'lowpass', from: 300, to: 150, attack: .2, wet: .4 }); tone('sine', 70, 0, .9, .14, { attack: .2, slideTo: 55, wet: .3 }); },
    count() { bell(79, 0, .1, .3); },
    go() { bell(84, 0, .14, .5); bell(91, .06, .1, .8); },
    win() { [72, 76, 79, 84, 88].forEach((m, k) => bell(m, k * .12, .14, k === 4 ? 1.4 : .5)); choir([72, 76, 79], .5, 1.6, .025); },
    lose() { [69, 67, 64, 60].forEach((m, k) => bell(m, k * .22, .1, .7)); },
    wind() { noise(0, 2.2, .03, { type: 'bandpass', from: 400, to: 900, q: .6, attack: .9, wet: .6 }); }
  };
  return {
    play(name, arg) { if (muted || !SOUNDS[name]) return; try { if (!ctx()) return; SOUNDS[name](arg); } catch (e) {} },
    get muted() { return muted; },
    get volume() { return level; },
    setVolume(v) { level = Math.max(0, Math.min(1, v)); if (master) master.gain.value = level; try { localStorage.setItem('hanami.volume', String(level)); } catch (e) {} },
    _sounds: SOUNDS,
    setMuted(v) { muted = v; try { localStorage.setItem('hanami.mute', v ? '1' : '0'); } catch (e) {} document.querySelectorAll('.muteBtn').forEach(b => b.textContent = v ? '🔇' : '🔊'); }
  };
})();
// звук нажатия на все кнопки и мягкий звук наведения
document.addEventListener('click', e => { if (e.target.closest('button')) Sfx.play('click'); }, true);
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('button'); if (b && !b.contains(e.relatedTarget)) Sfx.play('hover'); });
document.addEventListener('input', e => { if (e.target.id === 'answer' || e.target.id === 'chatInput' || e.target.id === 'nick') Sfx.play('type'); });
