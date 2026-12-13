// =====================================================================
//  sfx.js: милые звуки. Все звуки синтезируются прямо в браузере
//  (Web Audio), поэтому не нужны файлы и нет проблем с авторскими правами.
// =====================================================================
const Sfx = (() => {
  let ac = null, master = null, muted = false;
  try { muted = localStorage.getItem('hanami.mute') === '1'; } catch (e) {}
  function ctx() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  // браузер разрешает звук только после первого нажатия
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => ctx(), { once: true, passive: true }));

  // одна нота: тип волны, частота, начало, длительность, громкость, скольжение частоты
  function tone(type, f, t0, dur, vol = .3, slideTo = null) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(t0, dur, vol = .3, from = 3000, to = 300) {
    const c = ctx(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
    src.buffer = buf; flt.type = 'bandpass'; flt.Q.value = 1.2; flt.frequency.setValueAtTime(from, t); flt.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master); src.start(t);
  }
  const N = m => 440 * Math.pow(2, (m - 69) / 12);     // номер ноты -> частота
  let lastType = 0;

  const SOUNDS = {
    click() { tone('triangle', 880, 0, .06, .18, 1200); },
    hover() { tone('sine', 1300, 0, .03, .05); },
    pop() { tone('sine', 520, 0, .12, .25, 1040); tone('triangle', 1560, .04, .06, .08); },
    type() { const now = performance.now(); if (now - lastType < 45) return; lastType = now; tone('square', 1800 + Math.random() * 400, 0, .015, .03); },
    question() { [72, 76, 79].forEach((m, k) => tone('triangle', N(m), k * .07, .22, .16)); },
    turn() { tone('sine', N(81), 0, .12, .08); },
    myturn() { tone('triangle', N(76), 0, .1, .2); tone('triangle', N(84), .1, .25, .22); },
    tick() { tone('square', 1500, 0, .03, .06); },
    // правильный ответ: чем реже, тем выше и длиннее арпеджио
    correct(tier = 0) {
      const scale = [72, 76, 79, 84, 88, 91];
      for (let k = 0; k <= Math.min(4, tier + 1); k++) tone('triangle', N(scale[k] + tier), k * .06, .25, .16);
      tone('sine', N(96 + tier), (tier + 2) * .06, .3, .05);
    },
    legend() {
      [72, 76, 79, 83, 86, 88, 91, 95].forEach((m, k) => { tone('triangle', N(m), k * .07, .5, .13); tone('sine', N(m + 12), k * .07 + .03, .4, .04); });
      noise(.1, 1.2, .05, 9000, 4000);
    },
    wrong() { tone('square', 330, 0, .12, .1, 220); tone('square', 220, .1, .22, .1, 140); },
    slash() { noise(0, .25, .35, 6000, 500); tone('sawtooth', 160, .02, .2, .12, 50); },
    heart() { tone('sine', N(64), 0, .15, .2, N(52)); },
    out() { [67, 64, 60, 55].forEach((m, k) => tone('triangle', N(m), k * .11, .2, .15)); },
    join() { tone('sine', N(79), 0, .08, .15); tone('sine', N(86), .07, .14, .15); },
    door() { noise(0, .6, .12, 400, 120); tone('sine', 90, 0, .5, .15, 60); },
    count() { tone('square', N(72), 0, .08, .1); },
    go() { tone('square', N(84), 0, .25, .14); tone('triangle', N(91), .05, .3, .1); },
    win() { [72, 76, 79, 84, 79, 84, 88].forEach((m, k) => tone('triangle', N(m), k * .11, k === 6 ? .6 : .16, .18)); },
    lose() { [67, 66, 65, 64].forEach((m, k) => tone('triangle', N(m), k * .22, .3, .14, k === 3 ? N(58) : null)); }
  };
  return {
    play(name, arg) { if (muted || !SOUNDS[name]) return; try { SOUNDS[name](arg); } catch (e) {} },
    get muted() { return muted; },
    setMuted(v) { muted = v; try { localStorage.setItem('hanami.mute', v ? '1' : '0'); } catch (e) {} document.querySelectorAll('.muteBtn').forEach(b => b.textContent = v ? '🔇' : '🔊'); }
  };
})();
// звук нажатия на все кнопки
document.addEventListener('click', e => { if (e.target.closest('button')) Sfx.play('click'); }, true);
document.addEventListener('input', e => { if (e.target.id === 'answer' || e.target.id === 'chatInput') Sfx.play('type'); });
