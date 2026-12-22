/* Kovalent - sound, synthesized in the browser. MIT license. */
const Sound = (() => {
  let ctx, out, noise;
  const s = { on: true };

  s.context = () => {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        out = ctx.createDynamicsCompressor();
        out.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch { return null; }
  };
  const ready = () => s.on && s.context();
  // no sound while the page is in the background
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  function tone(freq, at, len, vol, type = 'sine') {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
  // glassy bell: base tone plus two inharmonic partials
  function bell(freq, at, vol) {
    tone(freq, at, 1.3, vol); tone(freq * 2.76, at, 0.5, vol * 0.35); tone(freq * 5.4, at, 0.2, vol * 0.15);
  }
  function hiss(len, from, to, vol, q) {
    const t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noise; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.linearRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(f).connect(g).connect(out); n.start(t, Math.random() * 0.5); n.stop(t + len);
  }

  s.pick = () => ready() && tone(880, 0, 0.07, 0.05, 'triangle');
  s.slide = len => ready() && hiss(len + 0.05, 500, 1300, 0.09, 1.5);
  s.hit = force => {
    if (!ready()) return;
    const v = 0.1 + 0.03 * Math.min(force, 6);
    tone(1450 + Math.random() * 120, 0, 0.07, v * 0.7, 'triangle');
    tone(310, 0, 0.09, v);
    hiss(0.03, 3500, 2000, v, 0.8);
  };
  s.bond = n => { if (ready()) for (let i = 0; i < n; i++) bell([740, 880, 1175, 1480][i % 4], 0.03 + i * 0.07, 0.1); };
  s.win = () => ready() && [587, 740, 880, 1175, 1480, 1760].forEach((f, i) => bell(f, 0.1 + i * 0.1, 0.13));
  s.lose = () => ready() && [440, 349, 294].forEach((f, i) => tone(f, i * 0.18, 0.4, 0.12, 'triangle'));
  s.tick = () => ready() && tone(1200, 0, 0.04, 0.05, 'square');
  return s;
})();
