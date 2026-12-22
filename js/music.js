/* Kovalent - background music, composed as data and synthesized live. MIT license.
 * D major, 76 BPM. Every chord lasts two bars (8 beats).
 */
const Music = (() => {
  const BEAT = 60 / 76;
  // bass note, then chord tones from low to high (MIDI numbers)
  const CHORDS = {
    D:  [38, [57, 62, 64, 66, 69]],
    Bm: [35, [54, 59, 62, 66, 69]],
    G:  [31, [55, 59, 62, 66, 69]],
    A:  [33, [57, 59, 62, 64, 69]],
    A7: [33, [57, 61, 64, 67, 69]],
    Em: [40, [55, 59, 62, 66, 71]]
  };
  // melodies: [note, length in beats], 0 is a rest
  const TUNES = {
    first: [
      [[78, 3], [76, 1], [74, 2], [69, 2]], [[71, 3], [74, 1], [78, 2], [76, 2]],
      [[74, 3], [71, 1], [69, 2], [71, 2]], [[76, 4], [73, 2], [69, 2]]],
    second: [
      [[79, 3], [78, 1], [76, 4]], [[83, 3], [81, 1], [79, 2], [74, 2]],
      [[78, 3], [76, 1], [74, 2], [73, 2]], [[76, 6], [0, 2]]],
    close: [
      [[78, 3], [76, 1], [74, 2], [69, 2]], [[71, 3], [74, 1], [78, 2], [81, 2]],
      [[79, 3], [78, 1], [74, 2], [71, 2]], [[73, 2], [76, 2], [74, 4]]]
  };
  const PATTERNS = [[0, 2, 3, 4, 3, 2, 1, 2], [0, 1, 2, 4, 3, 4, 2, 1], [0, 3, 2, 4, 1, 3, 2, 3]];
  const VERSE = ['D', 'Bm', 'G', 'A7'], BRIDGE = ['Em', 'G', 'Bm', 'A7'], REST = ['G', 'D', 'G', 'A'];
  // chords, melody, arpeggio density, bass
  const SONG = [
    [VERSE, null, 0.55, false], [VERSE, 'first', 0.8, true], [BRIDGE, 'second', 0.85, true],
    [VERSE, 'close', 0.9, true], [REST, null, 0.45, false], [VERSE, 'first', 0.8, true],
    [BRIDGE, 'second', 0.95, true], [VERSE, 'close', 0.8, true], [REST, null, 0.3, true]
  ];

  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const m = { on: true, volume: 0.6 };
  let ctx, bus, dry, wet, timer, nextAt = 0, part = 0, bar = 0;

  // builds the instruments' shared output; also used to render the song offline
  function connect(context, destination) {
    ctx = context;
    bus = ctx.createGain(); bus.gain.value = 0; bus.connect(destination);
    dry = ctx.createGain(); dry.connect(bus);
    wet = ctx.createGain(); wet.gain.value = 0.55;
    const room = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 3.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      let low = 0;                      // the tail gets darker as it fades
      for (let i = 0; i < len; i++) {
        const t = i / len;
        low += (Math.random() * 2 - 1 - low) * (0.6 - 0.5 * t);
        d[i] = low * (1 - t) ** 2.6;
      }
    }
    room.buffer = ir;
    const echo = ctx.createDelay(2), back = ctx.createGain();
    echo.delayTime.value = BEAT * 0.75; back.gain.value = 0.3;
    wet.connect(room).connect(bus);
    wet.connect(echo); echo.connect(back).connect(echo); back.connect(room);
  }

  function voice(at, len, attack, release, level, pan, send) {
    const g = ctx.createGain(), p = ctx.createStereoPanner(), s = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + attack);
    g.gain.setValueAtTime(level, Math.max(at + attack, at + len));
    g.gain.linearRampToValueAtTime(0, Math.max(at + attack, at + len) + release);
    p.pan.value = pan; s.gain.value = send;
    g.connect(p); p.connect(dry); p.connect(s).connect(wet);
    return g;
  }
  function osc(type, freq, at, stop, out, level = 1, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = detune; g.gain.value = level;
    o.connect(g).connect(out); o.start(at); o.stop(stop);
    return o;
  }

  function pad(notes, at, len) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 0.4;
    f.frequency.setValueAtTime(420, at);
    f.frequency.linearRampToValueAtTime(1050, at + len * 0.55);
    f.frequency.linearRampToValueAtTime(420, at + len + 2);
    f.connect(voice(at, len - 0.4, 1.8, 2.4, 0.06, 0, 0.6));
    for (const n of notes.slice(0, 4)) {
      osc('sawtooth', hz(n), at, at + len + 2.2, f, 0.5, -6);
      osc('sawtooth', hz(n), at, at + len + 2.2, f, 0.5, 6);
    }
  }
  function bass(note, at, len) {
    const v = voice(at, len * 0.6, 0.04, len * 0.4, 0.1, 0, 0.05);
    osc('sine', hz(note), at, at + len + 0.1, v);
    osc('triangle', hz(note + 12), at, at + len + 0.1, v, 0.22);
  }
  // felt-covered plucked tone
  function pluck(note, at, level, pan) {
    const g = ctx.createGain(), v = voice(at, 1.5, 0.003, 0.3, 1, pan, 0.5);
    g.gain.setValueAtTime(level, at);
    g.gain.exponentialRampToValueAtTime(level * 0.004, at + 1.6);
    g.connect(v);
    osc('sine', hz(note), at, at + 1.8, g);
    osc('triangle', hz(note), at, at + 1.8, g, 0.25);
    osc('sine', hz(note) * 3.98, at, at + 0.12, g, 0.12);
  }
  function lead(note, at, len) {
    const v = voice(at, len * 0.82, 0.07, 0.45, 0.08, 0.12, 0.85), end = at + len + 0.6;
    const vib = ctx.createOscillator(), depth = ctx.createGain();
    vib.frequency.value = 4.6;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(hz(note) * 0.0035, at + Math.min(1.2, len));
    vib.connect(depth); vib.start(at); vib.stop(end);
    for (const o of [osc('sine', hz(note), at, end, v), osc('triangle', hz(note), at, end, v, 0.3), osc('sine', hz(note) * 2, at, end, v, 0.12)])
      depth.connect(o.frequency);
  }

  // schedules one chord (two bars) and returns its length in seconds
  function phrase(at) {
    const [chords, tune, density, hasBass] = SONG[part], len = BEAT * 8;
    const [root, tones] = CHORDS[chords[bar]];
    pad(tones, at, len);
    if (hasBass) { bass(root, at, BEAT * 5); bass(root + (bar % 2 ? 7 : 12), at + BEAT * 5, BEAT * 3); }
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    for (let i = 0; i < 16; i++) {
      if (i % 8 && Math.random() > density) continue;
      const up = i > 7 && Math.random() < 0.25 ? 12 : 0, accent = i % 8 === 0 ? 1 : i % 2 ? 0.55 : 0.75;
      pluck(tones[pattern[i % 8]] + up, at + i * BEAT / 2 + Math.random() * 0.014, 0.115 * accent * (0.85 + Math.random() * 0.3), i % 2 ? 0.35 : -0.35);
    }
    if (tune) {
      let t = at + 0.01;
      for (const [note, beats] of TUNES[tune][bar]) { if (note) lead(note, t, beats * BEAT); t += beats * BEAT; }
    }
    if (++bar === chords.length) { bar = 0; part = (part + 1) % SONG.length; }
    return len;
  }

  const fade = (to, sec) => { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(to, ctx.currentTime, sec / 3); };
  function tick() { while (nextAt < ctx.currentTime + 1.5) nextAt += phrase(nextAt); }

  // call after a click or key press: browsers do not allow sound before that
  m.start = () => {
    if (!m.on || timer) return;
    const c = Sound.context();
    if (!c) return;
    if (!bus) connect(c, c.destination);
    nextAt = Math.max(nextAt, ctx.currentTime + 0.1);
    timer = setInterval(tick, 300);
    tick();
    fade(m.volume, 1.5);
  };
  m.set = (on, volume) => {
    m.on = on; m.volume = volume;
    if (on && !timer) return m.start();
    if (!bus) return;
    if (!on) { clearInterval(timer); timer = null; }
    fade(on ? volume : 0, on ? 0.3 : 0.8);
  };
  m.render = (context, seconds) => {
    connect(context, context.destination);
    bus.gain.value = 1;
    for (let t = 0.1; t < seconds;) t += phrase(t);
  };
  return m;
})();
