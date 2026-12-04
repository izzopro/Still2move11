/* Super Speller Arcade - shared engine
   Canvas, camera, touch controls, particles, sound, spelling and saving.
   Every game plugs into this with G.register({...}). */
(function () {
  'use strict';
  const G = (window.G = {});
  const TAU = Math.PI * 2;
  G.TAU = TAU;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.randi = (a, b) => Math.floor(G.rand(a, b + 1));
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  G.shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  G.angDiff = (a, b) => {
    let d = (b - a) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  };
  G.FONT = '"Chalkboard SE","Comic Sans MS","Trebuchet MS","Segoe UI",Roboto,system-ui,sans-serif';
  G.GLITTER = ['#ff5fa2', '#ffd23f', '#3ee0ff', '#a78bfa', '#7cf29c', '#ffffff'];
  G.time = 0;

  /* ---------------- saving ---------------- */
  const KEY = 'superSpeller.v1';
  G.AVATARS = ['🦊', '🦄', '🐲', '🐯', '🐼', '🐸', '🦁', '🐵', '🐙', '🦖', '🐶', '🐱'];
  G.COLORS = ['#ff7a3d', '#b36bff', '#2fbf71', '#ffb020', '#38bdf8', '#f472b6'];
  G.STICKERS = ['⭐', '🌈', '🚀', '🦄', '🐲', '🍕', '🍦', '🎈', '🏆', '👑', '💎', '🎸', '⚽', '🏀', '🐬', '🦋',
    '🍩', '🍭', '🚂', '🚁', '🎨', '🐢', '🦉', '🐧', '🌟', '🔥', '🍉', '🎁', '🤖', '👾', '🐳', '🦕',
    '🌮', '🍓', '🎯', '🛹', '🏰', '🌋', '🧁', '🐝'];
  function defaults() {
    const mk = (avatar, color, words) => ({ name: '', avatar, color, words, coins: 0, stickers: [], stars: {} });
    return {
      sound: true,
      current: 0,
      extra: '',
      profiles: [
        mk('🦊', '#ff7a3d', 'all'),
        mk('🦄', '#b36bff', 'all'),
        mk('🐲', '#2fbf71', 'all'),
      ],
    };
  }
  let mem = null;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.profiles) && d.profiles.length) return Object.assign(defaults(), d);
      }
    } catch (e) { /* private mode or blocked storage: play without saving */ }
    return mem || defaults();
  }
  G.data = load();
  // First names live in js/family.js, which stays on this device and the private play link, never in GitHub.
  (window.FAMILY_NAMES || []).forEach((n, i) => { const p = G.data.profiles[i]; if (p && !p.name) p.name = n; });
  G.save = function () {
    mem = G.data;
    try { localStorage.setItem(KEY, JSON.stringify(G.data)); } catch (e) { /* ignore */ }
  };
  G.resetData = function () { G.data = defaults(); G.save(); };
  Object.defineProperty(G, 'prof', { get: () => G.data.profiles[G.data.current] || G.data.profiles[0] });

  G.wordsFor = function (p) {
    const extra = (G.data.extra || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 2 && w.length <= 8);
    const base = window.WORDS.filter((w) =>
      p.words === 'short' ? w.length <= 3 : p.words === 'medium' ? w.length === 4 : p.words === 'long' ? w.length >= 5 : true);
    const out = base.concat(extra);
    return out.length ? out : window.WORDS.slice();
  };

  /* ---------------- canvas + view ---------------- */
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const view = (G.view = { w: 0, h: 0, dpr: 1, u: 50, zoom: 1, portrait: false, safe: { t: 0, r: 0, b: 0, l: 0 } });
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    view.w = w; view.h = h;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * dpr * dpr > 2600000) dpr = Math.max(1, Math.sqrt(2600000 / (w * h)));
    view.dpr = dpr;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    view.u = G.clamp(Math.min(w, h) / 8, 46, 66);
    view.zoom = Math.sqrt(w * h) / 800;
    view.portrait = h > w * 1.02;
    const probe = document.getElementById('safe-probe');
    if (probe) {
      const cs = getComputedStyle(probe);
      view.safe.t = parseFloat(cs.paddingTop) || 0;
      view.safe.r = parseFloat(cs.paddingRight) || 0;
      view.safe.b = parseFloat(cs.paddingBottom) || 0;
      view.safe.l = parseFloat(cs.paddingLeft) || 0;
    }
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));
  resize();

  /* Where the on-screen controls live. Sizes follow thumb reach, not screen size. */
  function layout() {
    const u = view.u, s = view.safe, w = view.w, h = view.h;
    const lift = Math.max(2.1 * u, h * 0.2);
    const fire = { x: w - s.r - Math.max(1.85 * u, w * 0.1), y: h - s.b - lift, r: 1.05 * u };
    return {
      pause: { x: s.l + 0.6 * u + 6, y: s.t + 0.6 * u + 2, r: 0.42 * u },
      joy: { x: s.l + Math.max(2.1 * u, w * 0.11), y: h - s.b - lift, r: 1.25 * u },
      fire,
      top: s.t + 1.25 * u,
    };
  }
  G.layout = layout;

  /* ---------------- camera ---------------- */
  const cam = (G.cam = {
    x: 0, y: 0, z: 1, rot: 0, ax: 0.5, ay: 0.48, shake: 0,
    reset() { this.x = 0; this.y = 0; this.z = 1; this.rot = 0; this.ax = 0.5; this.ay = 0.48; this.shake = 0; },
    scale() { return view.zoom * this.z; },
    apply(c) {
      const s = this.scale();
      const sx = this.shake ? G.rand(-this.shake, this.shake) : 0, sy = this.shake ? G.rand(-this.shake, this.shake) : 0;
      c.translate(view.w * this.ax + sx, view.h * this.ay + sy);
      c.scale(s, s);
      if (this.rot) c.rotate(-this.rot);
      c.translate(-this.x, -this.y);
    },
    follow(x, y, dt, rate) {
      const k = Math.min(1, (rate || 7) * dt);
      this.x += (x - this.x) * k; this.y += (y - this.y) * k;
    },
    clampTo(x0, y0, x1, y1) {
      const s = this.scale();
      const l = (view.w * this.ax) / s, r = (view.w * (1 - this.ax)) / s;
      const t = (view.h * this.ay) / s, b = (view.h * (1 - this.ay)) / s;
      this.x = x1 - x0 < l + r ? (x0 + x1) / 2 + (l - r) / 2 : G.clamp(this.x, x0 + l, x1 - r);
      this.y = y1 - y0 < t + b ? (y0 + y1) / 2 + (t - b) / 2 : G.clamp(this.y, y0 + t, y1 - b);
    },
    radius() {
      return Math.hypot(view.w * Math.max(this.ax, 1 - this.ax), view.h * Math.max(this.ay, 1 - this.ay)) / this.scale();
    },
    sees(x, y, m) { return G.dist(x, y, this.x, this.y) < this.radius() + (m || 0); },
  });
  G.toScreen = function (wx, wy) {
    const s = cam.scale(), dx = wx - cam.x, dy = wy - cam.y;
    const cr = Math.cos(cam.rot), sr = Math.sin(cam.rot);
    return { x: view.w * cam.ax + (dx * cr + dy * sr) * s, y: view.h * cam.ay + (-dx * sr + dy * cr) * s };
  };

  /* ---------------- drawing helpers ---------------- */
  G.rr = function (c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };
  const emojiCache = {};
  G.emoji = function (c, ch, x, y, size, rot) {
    let e = emojiCache[ch];
    if (!e) {
      e = emojiCache[ch] = document.createElement('canvas');
      e.width = e.height = 144;
      const ec = e.getContext('2d');
      ec.font = '104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ec.textAlign = 'center'; ec.textBaseline = 'middle';
      ec.fillText(ch, 72, 78);
    }
    const d = size * 1.38;
    if (rot) {
      c.save(); c.translate(x, y); c.rotate(rot);
      c.drawImage(e, -d / 2, -d / 2, d, d);
      c.restore();
    } else c.drawImage(e, x - d / 2, y - d / 2, d, d);
  };
  G.shade = function (hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => G.clamp(Math.round(v + amt * 255), 0, 255);
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  };
  G.label = function (c, str, x, y, size, fill, stroke) {
    c.font = '900 ' + size + 'px ' + G.FONT;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * 0.16); c.strokeStyle = stroke; c.strokeText(str, x, y); }
    c.fillStyle = fill || '#fff';
    c.fillText(str, x, y);
  };
  /* The kid's character: coloured body with their animal on top. */
  G.drawKid = function (c, x, y, p, o) {
    o = o || {};
    const bob = o.moving ? Math.sin((o.walk || 0) * 14) * 3 : Math.sin(G.time * 3) * 1.2;
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.beginPath(); c.ellipse(x, y + 26, 24, 9, 0, 0, TAU); c.fill();
    const step = o.moving ? Math.sin((o.walk || 0) * 14) * 6 : 0;
    c.fillStyle = '#3b2a1a';
    c.beginPath(); c.ellipse(x - 10, y + 24 + step * 0.4, 8, 5, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + 10, y + 24 - step * 0.4, 8, 5, 0, 0, TAU); c.fill();
    c.fillStyle = p.color; c.strokeStyle = G.shade(p.color, -0.25); c.lineWidth = 3;
    c.beginPath(); c.arc(x, y + 6 + bob * 0.3, 20, 0, TAU); c.fill(); c.stroke();
    G.emoji(c, p.avatar, x, y - 18 + bob, 46, o.dizzy > 0 ? Math.sin(G.time * 18) * 0.3 : 0);
    if (o.dizzy > 0) {
      for (let i = 0; i < 3; i++) {
        const a = G.time * 7 + (i * TAU) / 3;
        G.emoji(c, '⭐', x + Math.cos(a) * 30, y - 48 + Math.sin(a) * 9, 14);
      }
    }
  };
  G.drawChest = function (c, x, y, s, open, shake) {
    open = open || 0;
    const w = s * 1.5, h = s;
    c.save();
    c.translate(x + (shake ? Math.sin(G.time * 60) * shake : 0), y);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath(); c.ellipse(0, h * 0.52, w * 0.56, h * 0.14, 0, 0, TAU); c.fill();
    if (open > 0) {
      const g = c.createRadialGradient(0, -h * 0.15, 2, 0, -h * 0.15, w * 0.9);
      g.addColorStop(0, 'rgba(255,236,130,' + 0.9 * open + ')'); g.addColorStop(1, 'rgba(255,236,130,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, -h * 0.15, w * 0.9, 0, TAU); c.fill();
    }
    // lid (lifts and tilts back as it opens)
    c.save();
    c.translate(0, -h * 0.08 - open * h * 0.5);
    c.scale(1, 1 - open * 0.45);
    c.fillStyle = '#b5651d'; c.strokeStyle = '#5a2d0c'; c.lineWidth = Math.max(2, s * 0.05);
    c.beginPath();
    c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * 0.22);
    c.quadraticCurveTo(-w / 2, -h * 0.5, -w * 0.3, -h * 0.5);
    c.lineTo(w * 0.3, -h * 0.5);
    c.quadraticCurveTo(w / 2, -h * 0.5, w / 2, -h * 0.22);
    c.lineTo(w / 2, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd23f';
    c.fillRect(-w * 0.34, -h * 0.5, w * 0.1, h * 0.5); c.fillRect(w * 0.24, -h * 0.5, w * 0.1, h * 0.5);
    c.restore();
    if (open > 0.3) {
      c.fillStyle = '#ffd23f'; c.strokeStyle = '#c98a00'; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        c.beginPath(); c.arc(-w * 0.3 + i * w * 0.15, -h * 0.1 - (i % 2) * h * 0.06, h * 0.13, 0, TAU); c.fill(); c.stroke();
      }
    }
    // base
    c.fillStyle = '#9a4f17'; c.strokeStyle = '#5a2d0c'; c.lineWidth = Math.max(2, s * 0.05);
    G.rr(c, -w / 2, -h * 0.08, w, h * 0.58, s * 0.08); c.fill(); c.stroke();
    c.fillStyle = '#ffd23f';
    c.fillRect(-w * 0.34, -h * 0.08, w * 0.1, h * 0.58); c.fillRect(w * 0.24, -h * 0.08, w * 0.1, h * 0.58);
    G.rr(c, -w * 0.09, -h * 0.04, w * 0.18, h * 0.24, 4); c.fill();
    c.fillStyle = '#5a2d0c'; c.beginPath(); c.arc(0, h * 0.06, h * 0.045, 0, TAU); c.fill();
    c.restore();
  };

  /* ---------------- sound ---------------- */
  let ac = null, master = null, noiseBuf = null;
  function audio() {
    if (!ac) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ac = new AC();
        master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
    }
    if (ac && ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {}); // iPads also "interrupt" sound
    return ac;
  }
  G.unlockAudio = audio;
  /* any later tap wakes the sound again after the iPad was locked or switched apps */
  ['pointerdown', 'touchend'].forEach((n) => window.addEventListener(n, () => { if (ac) audio(); }, true));
  function tone(f, d, type, vol, slide, delay) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d, vol, freq, delay, type) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + (delay || 0);
    const src = a.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const fl = a.createBiquadFilter(); fl.type = type || 'lowpass'; fl.frequency.value = freq || 1200;
    const g = a.createGain();
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(fl); fl.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.5); src.stop(t + d + 0.03);
  }
  const NOTES = [523, 587, 659, 784, 880, 988, 1047, 1175];
  const SFX = {
    pop: () => { tone(520, 0.09, 'square', 0.1, 600); noise(0.08, 0.16, 2500); },
    coin: () => { tone(1320, 0.07, 'square', 0.06); tone(1760, 0.14, 'square', 0.06, 0, 0.06); },
    good: (i) => { const f = NOTES[Math.min(i || 0, 7)]; tone(f, 0.18, 'triangle', 0.24); tone(f * 2, 0.22, 'sine', 0.08, 0, 0.04); },
    bad: () => { tone(300, 0.12, 'sine', 0.2, -120); tone(220, 0.2, 'sine', 0.2, -90, 0.1); },
    word: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.2, 0, i * 0.1)),
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'triangle', 0.2, 0, i * 0.12)),
    spray: () => noise(0.07, 0.045, 5000, 0, 'highpass'),
    splat: () => noise(0.06, 0.1, 900),
    crunch: () => { noise(0.26, 0.34, 700); tone(90, 0.2, 'sawtooth', 0.18, -40); },
    bump: () => { tone(140, 0.1, 'square', 0.13, -50); noise(0.06, 0.1, 500); },
    dig: () => { noise(0.12, 0.2, 600); tone(160, 0.08, 'triangle', 0.12, -60); },
    thunk: () => { tone(180, 0.1, 'square', 0.13, -70); noise(0.05, 0.1, 400); },
    chest: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'triangle', 0.18, 0, i * 0.07)),
    boost: () => { noise(0.4, 0.13, 1800, 0, 'bandpass'); tone(200, 0.4, 'sawtooth', 0.05, 500); },
    bonk: () => { tone(260, 0.08, 'square', 0.14, -150); tone(150, 0.15, 'sine', 0.2, -60, 0.05); },
    squeak: () => tone(1200, 0.08, 'sine', 0.09, 500),
    click: () => tone(700, 0.05, 'square', 0.07),
  };
  const GAP = { spray: 0.07, splat: 0.07, coin: 0.05, bump: 0.15, squeak: 0.4, pop: 0.04 };
  const lastPlayed = {};
  G.sfx = function (name, arg) {
    if (!G.data.sound || !SFX[name]) return;
    const now = performance.now() / 1000;
    if (GAP[name] && now - (lastPlayed[name] || 0) < GAP[name]) return;
    lastPlayed[name] = now;
    try { SFX[name](arg); } catch (e) { /* ignore */ }
  };
  G.canSpeak = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  G.say = function (text) {
    G.hush();
    if (!G.data.sound || !G.canSpeak) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.8; u.pitch = 1.1; u.lang = 'en-US';
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  };

  /* ---------------- recorded spelling words (voice/<word>.mp3) ---------------- */
  const recorded = new Set(self.VOICE_WORDS || []);
  const clips = {}, decoded = {}, broken = {};
  const voice = (G.voice = { played: 0, fallback: 0, last: '', source: null, turn: 0 });
  function clip(w) {
    if (!clips[w]) {
      clips[w] = fetch('voice/' + w + '.mp3').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
      clips[w].catch(() => { delete clips[w]; }); // try again next time
    }
    return clips[w];
  }
  function decode(a, w) {
    if (!decoded[w]) {
      decoded[w] = clip(w).then((bytes) => new Promise((ok, no) => { a.decodeAudioData(bytes.slice(0), ok, no); }));
      decoded[w].catch(() => { delete decoded[w]; });
    }
    return decoded[w];
  }
  /* download them a few at a time, so they are ready and saved for playing offline */
  if (window.fetch) {
    const queue = Array.from(recorded);
    const next = () => { const w = queue.shift(); if (w) clip(w).then(next, next); };
    for (let i = 0; i < 4; i++) next();
  }
  G.loadVoice = (w) => { const a = audio(); return a ? decode(a, w) : Promise.reject(new Error('no audio')); };
  /* stop whatever is being said */
  G.hush = function () {
    voice.turn++;
    if (voice.source) { try { voice.source.stop(); } catch (e) { /* ignore */ } voice.source = null; }
    try { if (G.canSpeak) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  };
  /* can this device let a child hear this word? */
  G.canHear = (w) => G.canSpeak || (recorded.has(w) && !broken[w] && !!(window.AudioContext || window.webkitAudioContext));
  /* say a spelling word: the recording if there is one, else the device's own voice, else onSilent() */
  G.sayWord = function (w, onSilent) {
    G.hush();
    if (!G.data.sound) return;
    const mine = voice.turn;
    const fallback = () => {
      if (mine !== voice.turn) return;
      voice.fallback++;
      if (G.canSpeak) G.say(w); else if (onSilent) onSilent();
    };
    const a = recorded.has(w) ? audio() : null;
    if (!a) { fallback(); return; }
    let over = false;
    const late = setTimeout(() => { over = true; fallback(); }, 2500);
    decode(a, w).then((buf) => {
      if (over) return;
      clearTimeout(late);
      const play = () => {
        if (mine !== voice.turn) return;
        if (a.state !== 'running') { fallback(); return; }
        const src = a.createBufferSource(), gain = a.createGain();
        src.buffer = buf; gain.gain.value = 1.7; // the master volume is turned down for effects
        src.connect(gain); gain.connect(master); src.start();
        voice.source = src; voice.played++; voice.last = w;
        src.onended = () => { if (voice.source === src) voice.source = null; };
      };
      if (a.state === 'running') play(); else { a.resume().catch(() => {}); setTimeout(play, 250); }
    }, () => { if (over) return; clearTimeout(late); broken[w] = true; fallback(); });
  };
  G.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  /* ---------------- particles ---------------- */
  const fx = (G.fx = {
    list: [],
    add(p) {
      if (this.list.length > 650) this.list.shift();
      p.life = 0;
      this.list.push(p);
      return p;
    },
    burst(x, y, n, o) {
      o = o || {};
      for (let i = 0; i < n; i++) {
        const a = o.angle != null ? o.angle + G.rand(-(o.spread || 0.5), o.spread || 0.5) : G.rand(0, TAU);
        const s = G.rand(o.s0 || 60, o.s1 || 260);
        this.add({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
          max: G.rand(o.l0 || 0.4, o.l1 || 0.9), size: G.rand(o.z0 || 3, o.z1 || 7),
          color: o.colors ? G.pick(o.colors) : o.color || '#fff', type: o.type || 'dot',
          rot: G.rand(0, TAU), vr: G.rand(-8, 8), grav: o.grav || 0, drag: o.drag == null ? 2 : o.drag, ch: o.ch,
        });
      }
    },
    glitter(x, y, n) { this.burst(x, y, n || 18, { type: 'star', colors: G.GLITTER, s0: 80, s1: 340, z0: 4, z1: 10, l0: 0.5, l1: 1.1 }); },
    confetti(x, y, n) { this.burst(x, y, n || 24, { type: 'rect', colors: G.GLITTER, s0: 120, s1: 420, z0: 4, z1: 8, l0: 0.8, l1: 1.5, grav: 260, drag: 1.6 }); },
    text(x, y, str, color, size) { this.add({ type: 'text', x, y, vx: 0, vy: -70, max: 1, str, color: color || '#fff', size: size || 30, drag: 1.5, grav: 0, rot: 0, vr: 0 }); },
    ring(x, y, color, r) { this.add({ type: 'ring', x, y, vx: 0, vy: 0, max: 0.45, color: color || '#fff', size: r || 60, drag: 0, grav: 0, rot: 0, vr: 0 }); },
    update(dt) {
      const L = this.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const p = L[i];
        p.life += dt;
        if (p.life >= p.max) { L.splice(i, 1); continue; }
        const d = Math.exp(-p.drag * dt);
        p.vx *= d; p.vy = p.vy * d + p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
    },
    draw(c) {
      for (const p of this.list) {
        const k = p.life / p.max;
        c.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
        c.fillStyle = p.color;
        switch (p.type) {
          case 'dot': c.beginPath(); c.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, TAU); c.fill(); break;
          case 'star': {
            const s = p.size * (0.6 + 0.4 * Math.sin(p.life * 22 + p.rot));
            c.beginPath();
            c.moveTo(p.x, p.y - s); c.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
            c.quadraticCurveTo(p.x, p.y, p.x, p.y + s); c.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
            c.quadraticCurveTo(p.x, p.y, p.x, p.y - s); c.fill();
            break;
          }
          case 'rect':
            c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.life * 10 + p.rot));
            c.fillRect(-p.size, -p.size / 2, p.size * 2, p.size); c.restore(); break;
          case 'part':
            c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
            c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
            c.restore(); break;
          case 'smoke':
            c.globalAlpha = (1 - k) * 0.5;
            c.beginPath(); c.arc(p.x, p.y, p.size * (1 + k * 2), 0, TAU); c.fill(); break;
          case 'tire':
            c.strokeStyle = p.color; c.lineWidth = 9;
            c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.stroke(); break;
          case 'ring':
            c.strokeStyle = p.color; c.lineWidth = 6 * (1 - k) + 1;
            c.beginPath(); c.arc(p.x, p.y, p.size * (0.3 + k), 0, TAU); c.stroke(); break;
          case 'text':
            c.save(); c.translate(p.x, p.y); if (cam.rot) c.rotate(cam.rot);
            G.label(c, p.str, 0, 0, p.size * (0.7 + Math.min(1, p.life * 6) * 0.3), p.color, 'rgba(0,0,0,.55)');
            c.restore(); break;
          case 'emoji': G.emoji(c, p.ch, p.x, p.y, p.size, p.rot + cam.rot); break;
        }
      }
      c.globalAlpha = 1;
    },
  });

  /* ---------------- coins lying in the world ---------------- */
  const coins = (G.coins = {
    list: [],
    spawn(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = G.rand(0, TAU), s = G.rand(90, 260);
        this.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, z: 0, vz: G.rand(260, 460), t: 0 });
      }
    },
    update(dt, px, py, reach) {
      reach = reach || 150;
      const L = this.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const o = L[i];
        o.t += dt;
        o.vz -= 1100 * dt; o.z += o.vz * dt;
        if (o.z < 0) { o.z = 0; o.vz = o.vz < -120 ? -o.vz * 0.45 : 0; }
        const d = Math.exp(-3 * dt);
        o.vx *= d; o.vy *= d;
        const dd = G.dist(o.x, o.y, px, py);
        if (o.t > 0.35 && dd < reach) {
          const pull = 1500 * dt / Math.max(dd, 1);
          o.vx += (px - o.x) * pull; o.vy += (py - o.y) * pull;
        }
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.t > 0.35 && dd < 36) {
          L.splice(i, 1);
          G.addCoins(1);
          fx.burst(o.x, o.y, 3, { type: 'star', color: '#ffe680', s0: 30, s1: 120, z0: 3, z1: 6 });
        }
      }
    },
    draw(c) {
      for (const o of this.list) {
        c.fillStyle = 'rgba(0,0,0,.2)';
        c.beginPath(); c.ellipse(o.x, o.y + 8, 9, 4, 0, 0, TAU); c.fill();
        G.drawCoin(c, o.x, o.y - o.z, 11, o.t * 9);
      }
    },
  });
  G.drawCoin = function (c, x, y, r, spin) {
    const sx = Math.abs(Math.cos(spin || 0)) * 0.7 + 0.3;
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#c98a00'; c.lineWidth = Math.max(1.5, r * 0.2);
    c.beginPath(); c.ellipse(x, y, r * sx, r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath(); c.ellipse(x - r * 0.25 * sx, y - r * 0.3, r * 0.2 * sx, r * 0.3, 0, 0, TAU); c.fill();
  };

  /* ---------------- spelling ---------------- */
  const CONFUSE = { b: 'dpq', d: 'bpq', p: 'bqd', q: 'pgd', m: 'nw', n: 'mu', u: 'nv', v: 'uw', w: 'vm', i: 'lj', l: 'it', t: 'lf',
    f: 't', a: 'eo', e: 'ai', o: 'ae', c: 'ks', k: 'c', s: 'cz', z: 's', g: 'qj', j: 'gi', h: 'n', r: 'n', x: 'k', y: 'v' };
  const spell = (G.spell = {
    word: '', idx: 0, total: 6, count: 0, miss: 0, totalMiss: 0, since: 0, reveal: 0, bounce: -1, bounceT: 0, bag: [],
    mode: 'show', plan: [],
    /* Each round: 2-3 words you can see, then 2-3 that flash and hide, then 1-2 you only hear. */
    start() {
      const mixes = [[3, 2, 1], [2, 3, 1], [2, 2, 2]], m = G.pick(mixes);
      this.plan = [].concat(Array(m[0]).fill('show'), Array(m[1]).fill('flash'), Array(m[2]).fill('listen'));
      this.total = this.plan.length; this.count = 0; this.totalMiss = 0; this.first = true;
      this.bag = G.shuffle(G.wordsFor(G.prof).slice());
      this.nextWord();
    },
    nextWord() {
      if (!this.bag.length) this.bag = G.shuffle(G.wordsFor(G.prof).slice());
      this.word = this.bag.pop();
      this.idx = 0; this.miss = 0; this.since = 0; this.bounce = -1;
      const prev = this.mode;
      this.mode = this.plan[Math.min(this.count, this.plan.length - 1)] || 'show';
      this.reveal = this.mode === 'flash' ? 3.2 : this.mode === 'listen' && !G.canHear(this.word) ? 2.2 : 0;
      if (!this.first && this.mode !== prev) {
        G.toast(this.mode === 'flash' ? '⚡ Memory time! ⚡' : '👂 Listen only! 👂', '#ffd23f');
      }
      const w = this.word, wait = this.first ? 1700 : this.mode !== prev ? 900 : 350; // let the game's name finish first
      this.first = false;
      if (G.data.sound) G.loadVoice(w).catch(() => {}); // get it ready before it is needed
      setTimeout(() => { if (spell.word === w && G.state === 'play') spell.speak(); }, wait);
    },
    get need() { return this.word[this.idx]; },
    get decoys() { return this.mode === 'show' ? 3 : 4; },
    get active() { return this.idx < this.word.length; },
    get allDone() { return this.count >= this.total; },
    get hint() { return this.active && (this.miss >= 2 || this.since > 15); },
    hit(letter) {
      if (!this.active) return 'no';
      if (letter === this.need) {
        this.bounce = this.idx; this.bounceT = 0.4;
        this.idx++; this.miss = 0; this.since = 0;
        G.sfx('good', this.idx - 1);
        if (!this.active) {
          this.count++;
          G.sfx('word');
          const w = this.word;
          setTimeout(() => G.sayWord(w), 250);
          return 'done';
        }
        return 'ok';
      }
      this.miss++; this.totalMiss++;
      G.sfx('bad');
      return 'no';
    },
    speak() {
      const w = this.word;
      // no way to hear it on this device: flash it instead
      G.sayWord(w, () => { if (spell.word === w && spell.mode !== 'show') spell.reveal = Math.max(spell.reveal, 1.8); });
    },
    hear() {
      this.speak();
      if (!G.canHear(this.word) && this.mode !== 'show') this.reveal = 1.8;
    },
    update(dt) { this.since += dt; this.reveal -= dt; this.bounceT -= dt; },
    visible(i) {
      return i < this.idx || this.mode === 'show' || this.reveal > 0;
    },
    /* n letters to put in the world: the one needed plus look-alike decoys */
    choices(n) {
      const need = this.need || 'a';
      const out = [need];
      const pool = [];
      (CONFUSE[need] || '').split('').forEach((ch) => pool.push(ch));
      this.word.split('').forEach((ch) => { if (ch !== need) pool.push(ch); });
      G.shuffle(pool);
      const abc = G.shuffle('abcdefghijklmnopqrstuvwxyz'.split(''));
      const all = pool.concat(abc);
      for (const ch of all) {
        if (out.length >= n) break;
        if (out.indexOf(ch) < 0) out.push(ch);
      }
      return G.shuffle(out);
    },
  });

  /* ---------------- input ---------------- */
  const input = (G.input = { mx: 0, my: 0, mag: 0, fire: false, firePressed: false, aim: null });
  const ptr = { joy: null, fire: null };
  const joy = { ox: 0, oy: 0, x: 0, y: 0 };
  const firePt = { ox: 0, oy: 0 };
  const keys = {};
  function setJoy() {
    const R = layout().joy.r * 0.85;
    let dx = joy.x - joy.ox, dy = joy.y - joy.oy;
    const len = Math.hypot(dx, dy);
    if (len > R * 1.35) { // base trails the thumb, like a floating stick
      const k = (len - R * 1.35) / len;
      joy.ox += dx * k; joy.oy += dy * k;
      dx = joy.x - joy.ox; dy = joy.y - joy.oy;
    }
    const l2 = Math.hypot(dx, dy);
    const m = Math.min(1, l2 / R);
    if (m < 0.14) { input.mx = 0; input.my = 0; input.mag = 0; }
    else { input.mx = (dx / l2) * m; input.my = (dy / l2) * m; input.mag = m; }
  }
  function releaseAll() {
    ptr.joy = null; ptr.fire = null;
    input.mx = 0; input.my = 0; input.mag = 0; input.fire = false; input.aim = null;
  }
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio();
    const x = e.clientX, y = e.clientY;
    if (G.state === 'reward') { reward.tap(); return; }
    if (G.state !== 'play') return;
    const L = layout();
    if (G.dist(x, y, L.pause.x, L.pause.y) < L.pause.r * 1.6) { G.pause(); return; }
    if (G.paused) return;
    const pl = G._pill;
    if (pl && x > pl.x - 8 && x < pl.x + pl.w + 8 && y < pl.y + pl.h + 10) { spell.hear(); return; }
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (x < view.w * 0.5) {
      if (ptr.joy === null) {
        ptr.joy = e.pointerId;
        const R = L.joy.r;
        joy.ox = G.clamp(x, R + 6, view.w * 0.5); joy.oy = G.clamp(y, L.top + R, view.h - R - 6);
        joy.x = x; joy.y = y;
        setJoy();
      }
    } else if (ptr.fire === null) {
      ptr.fire = e.pointerId;
      firePt.ox = x; firePt.oy = y;
      input.fire = true; input.firePressed = true; input.aim = null;
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId === ptr.joy) { joy.x = e.clientX; joy.y = e.clientY; setJoy(); }
    else if (e.pointerId === ptr.fire && G.def && G.def.controls.aim) {
      const dx = e.clientX - firePt.ox, dy = e.clientY - firePt.oy, l = Math.hypot(dx, dy);
      input.aim = l > view.u * 0.4 ? { x: dx / l, y: dy / l } : null;
    }
  });
  function up(e) {
    if (e.pointerId === ptr.joy) { ptr.joy = null; input.mx = 0; input.my = 0; input.mag = 0; }
    if (e.pointerId === ptr.fire) { ptr.fire = null; input.fire = false; input.aim = null; }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !G.paused) G.pause(); });
  function keyMove() {
    if (ptr.joy !== null) return;
    const x = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
    const y = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    const l = Math.hypot(x, y);
    input.mx = l ? x / l : 0; input.my = l ? y / l : 0; input.mag = l ? 1 : 0;
  }
  window.addEventListener('keydown', (e) => {
    if (G.state !== 'play') return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === ' ') { if (!keys[' ']) input.firePressed = true; input.fire = true; e.preventDefault(); }
    if (k === 'Escape') G.pause();
    keys[k] = true; keyMove();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys[k] = false;
    if (k === ' ') input.fire = false;
    keyMove();
  });

  /* ---------------- HUD + controls (kept to the edges) ---------------- */
  const toast = { str: '', t: 0, color: '#fff' };
  G.toast = function (str, color) { toast.str = str; toast.t = 1.6; toast.color = color || '#fff'; };
  let coinPop = 0;
  G.addCoins = function (n) { G.round.coins += n; coinPop = 0.25; G.sfx('coin'); };
  G.meter = null; // 0..1 ring around the action button (nitro and the like)

  function drawIcon(c, name, x, y, r) {
    c.save(); c.translate(x, y);
    c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
    if (name === 'spray') {
      c.lineWidth = r * 0.16;
      G.rr(c, -r * 0.5, -r * 0.1, r * 0.5, r * 0.7, r * 0.1); c.fill();
      c.fillRect(-r * 0.38, -r * 0.34, r * 0.26, r * 0.22);
      c.beginPath(); c.moveTo(-r * 0.05, -r * 0.24);
      c.bezierCurveTo(r * 0.2, -r * 0.6, r * 0.25, r * 0.1, r * 0.45, -r * 0.3);
      c.bezierCurveTo(r * 0.55, -r * 0.5, r * 0.6, -r * 0.1, r * 0.7, -r * 0.3); c.stroke();
    } else if (name === 'boost') {
      c.beginPath();
      c.moveTo(r * 0.15, -r * 0.62); c.lineTo(-r * 0.4, r * 0.08); c.lineTo(-r * 0.04, r * 0.08);
      c.lineTo(-r * 0.18, r * 0.62); c.lineTo(r * 0.42, -r * 0.14); c.lineTo(r * 0.06, -r * 0.14); c.closePath(); c.fill();
    } else if (name === 'dig') {
      c.rotate(-0.7);
      c.lineWidth = r * 0.16;
      c.beginPath(); c.moveTo(0, -r * 0.62); c.lineTo(0, r * 0.1); c.stroke();
      c.beginPath(); c.moveTo(-r * 0.2, -r * 0.62); c.lineTo(r * 0.2, -r * 0.62); c.stroke();
      c.beginPath(); c.moveTo(-r * 0.3, r * 0.05); c.lineTo(r * 0.3, r * 0.05);
      c.lineTo(r * 0.26, r * 0.45); c.quadraticCurveTo(0, r * 0.78, -r * 0.26, r * 0.45); c.closePath(); c.fill();
    }
    c.restore();
  }
  G.drawIcon = drawIcon;

  function drawHUD(c) {
    const L = layout(), u = view.u, s = view.safe;
    // pause
    c.fillStyle = 'rgba(15,15,45,.38)';
    c.beginPath(); c.arc(L.pause.x, L.pause.y, L.pause.r, 0, TAU); c.fill();
    c.fillStyle = '#fff';
    const b = L.pause.r * 0.22;
    c.fillRect(L.pause.x - b * 1.7, L.pause.y - b * 1.8, b * 1.2, b * 3.6);
    c.fillRect(L.pause.x + b * 0.5, L.pause.y - b * 1.8, b * 1.2, b * 3.6);
    // coins, top right
    coinPop -= 1 / 60;
    const total = String(G.prof.coins + G.round.coins);
    const fs = u * 0.44 * (1 + Math.max(0, coinPop) * 1.2);
    c.font = '900 ' + fs + 'px ' + G.FONT; c.textAlign = 'right'; c.textBaseline = 'middle';
    const tw = c.measureText(total).width;
    const cx = view.w - s.r - 12, cy = L.pause.y;
    c.fillStyle = 'rgba(15,15,45,.38)';
    G.rr(c, cx - tw - u * 0.78, cy - u * 0.36, tw + u * 0.92, u * 0.72, u * 0.36); c.fill();
    c.fillStyle = '#fff'; c.fillText(total, cx - u * 0.08, cy + 1);
    G.drawCoin(c, cx - tw - u * 0.42, cy, u * 0.22, 0);
    // word pill, top centre
    if (spell.word) {
      const len = spell.word.length;
      const sz = Math.min(0.72 * u, (view.w * 0.42) / len);
      const gap = 4, spk = sz * 0.95;
      const pw = spk + len * (sz + gap) + 10, ph = sz + 10;
      const px = (view.w - pw) / 2, py = s.t + 5;
      G._pill = { x: px, y: py, w: pw, h: ph };
      c.fillStyle = 'rgba(15,15,45,.55)';
      G.rr(c, px, py, pw, ph, ph / 2.4); c.fill();
      // speaker (tap to hear the word)
      const kx = px + spk * 0.55, ky = py + ph / 2, k = sz * 0.2;
      c.fillStyle = '#fff';
      c.beginPath(); c.moveTo(kx - k * 1.5, ky - k * 0.6); c.lineTo(kx - k * 0.6, ky - k * 0.6); c.lineTo(kx + k * 0.4, ky - k * 1.4);
      c.lineTo(kx + k * 0.4, ky + k * 1.4); c.lineTo(kx - k * 0.6, ky + k * 0.6); c.lineTo(kx - k * 1.5, ky + k * 0.6); c.closePath(); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, k * 0.35); c.lineCap = 'round';
      c.beginPath(); c.arc(kx + k * 0.5, ky, k * 1.1, -0.8, 0.8); c.stroke();
      for (let i = 0; i < len; i++) {
        const done = i < spell.idx, cur = i === spell.idx;
        let x = px + spk + 4 + i * (sz + gap), y = py + 5;
        if (spell.bounce === i && spell.bounceT > 0) y -= Math.sin((spell.bounceT / 0.4) * Math.PI) * sz * 0.3;
        c.fillStyle = done ? '#3ddc84' : cur ? '#fff' : 'rgba(255,255,255,.7)';
        G.rr(c, x, y, sz, sz, sz * 0.24); c.fill();
        if (cur) {
          c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5 + Math.sin(G.time * 6) * 1.2;
          G.rr(c, x, y, sz, sz, sz * 0.24); c.stroke();
        }
        if (spell.visible(i)) {
          c.font = '900 ' + sz * 0.74 + 'px ' + G.FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = done ? '#fff' : cur ? '#1b1147' : 'rgba(27,17,71,.6)';
          c.fillText(spell.word[i], x + sz / 2, y + sz / 2 + 1);
        }
      }
      // what kind of word this is: see it, remember it, or hear it
      const MODE_ICON = { show: '👀', flash: '⚡', listen: '👂' };
      G.emoji(c, MODE_ICON[spell.mode] || '👀', px - sz * 0.6, py + ph / 2, sz * 0.62);
      // round progress pips, tinted by what kind of word is coming
      const TINT = { show: 'rgba(255,255,255,.45)', flash: 'rgba(253,224,71,.55)', listen: 'rgba(125,211,252,.7)' };
      for (let i = 0; i < spell.total; i++) {
        const cur = i === spell.count;
        c.fillStyle = i < spell.count ? '#ffd23f' : TINT[spell.plan[i]] || TINT.show;
        c.beginPath(); c.arc(px + pw + 12 + i * 13, py + ph / 2, cur ? 6 : 4.5, 0, TAU); c.fill();
      }
    }
    if (toast.t > 0) {
      c.globalAlpha = Math.min(1, toast.t * 2);
      G.label(c, toast.str, view.w / 2, s.t + 1.55 * u, u * 0.46, toast.color, 'rgba(0,0,0,.6)');
      c.globalAlpha = 1;
    }
  }

  function drawControls(c) {
    const L = layout(), ctl = G.def.controls;
    const act = ptr.joy !== null;
    const bx = act ? joy.ox : L.joy.x, by = act ? joy.oy : L.joy.y, R = L.joy.r;
    c.globalAlpha = act ? 0.5 : 0.32;
    c.fillStyle = 'rgba(255,255,255,.3)'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.arc(bx, by, R, 0, TAU); c.fill(); c.stroke();
    c.globalAlpha = act ? 0.75 : 0.5;
    c.fillStyle = '#fff';
    const kr = R * 0.85;
    const kx = act ? G.clamp(joy.x - joy.ox, -kr, kr) : input.mx * kr, ky = act ? G.clamp(joy.y - joy.oy, -kr, kr) : input.my * kr;
    c.beginPath(); c.arc(bx + kx, by + ky, R * 0.44, 0, TAU); c.fill();
    // action button
    const f = L.fire, pr = input.fire ? 0.92 : 1;
    c.globalAlpha = input.fire ? 0.8 : 0.5;
    c.fillStyle = ctl.color || '#ff5fa2'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.arc(f.x, f.y, f.r * pr, 0, TAU); c.fill(); c.stroke();
    c.globalAlpha = input.fire ? 1 : 0.85;
    drawIcon(c, ctl.fire, f.x, f.y, f.r * pr);
    if (G.meter != null) {
      c.globalAlpha = 0.85;
      c.strokeStyle = 'rgba(15,15,45,.5)'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.arc(f.x, f.y, f.r + 9, 0, TAU); c.stroke();
      c.strokeStyle = '#ffd23f';
      c.beginPath(); c.arc(f.x, f.y, f.r + 9, -Math.PI / 2, -Math.PI / 2 + TAU * G.clamp(G.meter, 0.001, 1)); c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* Arrow at the screen edge pointing at something off-screen. */
  G.hintArrow = function (c, wx, wy, text) {
    const s = G.toScreen(wx, wy), u = view.u, m = u * 0.7, top = layout().top + u * 0.5;
    if (s.x > m && s.x < view.w - m && s.y > top && s.y < view.h - m) return;
    const x = G.clamp(s.x, m, view.w - m), y = G.clamp(s.y, top, view.h - m);
    const a = Math.atan2(s.y - y, s.x - x), r = u * 0.38 * (1 + Math.sin(G.time * 7) * 0.08);
    c.save(); c.translate(x, y);
    c.globalAlpha = 0.92;
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#1b1147'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7);
    c.lineTo(Math.cos(a + 1.9) * r, Math.sin(a + 1.9) * r); c.lineTo(Math.cos(a - 1.9) * r, Math.sin(a - 1.9) * r);
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    if (text) G.label(c, text, 0, 1, r * 1.3, '#1b1147');
    c.restore();
  };

  /* ---------------- reward chest scene ---------------- */
  const reward = (G.reward = {
    t: 0, taps: 0, opened: false, openA: 0, shake: 0, stars: 3, sticker: null, gain: 0, btn: false,
    start() {
      this.t = 0; this.taps = 0; this.opened = false; this.openA = 0; this.shake = 0; this.btn = false;
      const m = spell.totalMiss;
      this.stars = m <= 3 ? 3 : m <= 9 ? 2 : 1;
      this.gain = G.round.coins + this.stars * 5;
      const p = G.prof;
      const left = G.STICKERS.filter((s) => p.stickers.indexOf(s) < 0);
      this.sticker = left.length ? G.pick(left) : null;
      p.coins += this.gain;
      if (this.sticker) p.stickers.push(this.sticker);
      p.stars[G.def.id] = Math.max(p.stars[G.def.id] || 0, this.stars);
      G.save();
      fx.list.length = 0;
      G.sfx('win');
    },
    tap() {
      if (this.opened || this.t < 0.4) return;
      this.taps++; this.shake = 0.3;
      G.sfx('thunk');
      const x = view.w / 2, y = view.h * 0.6;
      fx.burst(x, y, 8, { type: 'star', colors: G.GLITTER, s0: 100, s1: 300 });
      if (this.taps >= 3) {
        this.opened = true;
        G.sfx('chest'); G.vibrate(80);
        fx.confetti(x, y - 40, 60);
        fx.glitter(x, y - 40, 40);
        for (let i = 0; i < 16; i++) fx.add({ type: 'emoji', ch: '💰', x, y: y - 30, vx: G.rand(-260, 260), vy: G.rand(-620, -280), grav: 900, drag: 0.4, max: 1.6, size: 26, rot: 0, vr: G.rand(-4, 4) });
      }
    },
    update(dt) {
      this.t += dt; this.shake -= dt;
      G.time += dt;
      if (this.opened) {
        this.openA = Math.min(1, this.openA + dt * 3);
        if (!this.btn && this.openA >= 1 && this.t > 0) { this.btn = true; setTimeout(() => G.ui && G.ui.rewardButtons(true), 700); }
      }
      fx.update(dt);
    },
    draw(c) {
      const w = view.w, h = view.h, u = view.u;
      const g = c.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, Math.max(w, h) * 0.75);
      g.addColorStop(0, '#7c4dff'); g.addColorStop(1, '#1b1147');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w / 2, h * 0.58); c.rotate(this.t * 0.25);
      c.fillStyle = 'rgba(255,255,255,.06)';
      for (let i = 0; i < 12; i++) {
        c.rotate(TAU / 12);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * 0.09, -w); c.lineTo(w * 0.09, -w); c.closePath(); c.fill();
      }
      c.restore();
      const top = view.safe.t + h * 0.13;
      for (let i = 0; i < 3; i++) {
        const on = i < this.stars && this.t > 0.25 + i * 0.25;
        c.globalAlpha = on ? 1 : 0.25;
        G.emoji(c, '⭐', w / 2 + (i - 1) * h * 0.17, top + (i === 1 ? -h * 0.03 : 0), h * 0.12 * (on ? 1 + Math.max(0, 0.3 - (this.t - 0.25 - i * 0.25)) : 1));
      }
      c.globalAlpha = 1;
      const cs = Math.min(h * 0.26, w * 0.16);
      G.drawChest(c, w / 2, h * 0.62, cs, this.openA, this.shake > 0 ? 5 : 0);
      if (!this.opened) {
        G.emoji(c, '👆', w / 2 + cs * 1.05, h * 0.66 + Math.sin(this.t * 7) * 8, cs * 0.5);
      } else {
        G.drawCoin(c, w / 2 - u * 2.1, h * 0.3, u * 0.3, 0);
        c.textAlign = 'left';
        G.label(c, '+' + this.gain, w / 2 - u * 1.1, h * 0.3, u * 0.7, '#ffd23f', 'rgba(0,0,0,.5)');
        if (this.sticker) {
          const k = Math.min(1, this.openA);
          G.emoji(c, this.sticker, w / 2 + u * 1.6, h * 0.3 - (1 - k) * 30, u * 0.9 * k, Math.sin(this.t * 3) * 0.15);
        }
      }
      fx.draw(c);
    },
  });

  /* ---------------- game loop ---------------- */
  G.games = {};
  G.order = [];
  G.register = function (def) { G.games[def.id] = def; G.order.push(def.id); };
  G.state = 'menu';
  G.paused = false;
  G.round = { coins: 0 };
  let inst = null, raf = 0, last = 0;
  Object.defineProperty(G, 'inst', { get: () => inst });

  function loop(t) {
    raf = requestAnimationFrame(loop);
    let dt = (t - last) / 1000; last = t;
    if (!(dt > 0)) dt = 0.001;
    if (dt > 0.05) dt = 0.05;
    const c = ctx;
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    if (G.state === 'play') {
      if (G.team) G.team.frame(dt); // Play Together: send and check, even while paused
      if (G.state !== 'play') return;
      if (!G.paused && !view.portrait && !(G.team && G.team.frozen())) {
        G.time += dt;
        spell.update(dt);
        inst.update(dt);
        fx.update(dt);
        cam.shake = cam.shake > 0.3 ? cam.shake * Math.pow(0.004, dt) : 0;
        toast.t -= dt;
      }
      input.firePressed = false;
      if (G.state !== 'play') return; // the game finished during update
      c.fillStyle = G.def.bg || '#222'; c.fillRect(0, 0, view.w, view.h);
      c.save(); cam.apply(c); inst.draw(c); fx.draw(c); c.restore();
      if (inst.drawScreen) inst.drawScreen(c);
      drawHUD(c);
      drawControls(c);
      if (G.team) G.team.draw(c);
    } else if (G.state === 'reward') {
      reward.update(dt);
      reward.draw(c);
    }
  }
  function run() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); }

  /* init: the host's world layout, when joining a friend's game */
  G.startGame = function (id, init) {
    const def = G.games[id]; if (!def) return;
    G.def = def;
    G.round = { coins: 0 };
    G.paused = false; G.meter = null; G._pill = null;
    fx.list.length = 0; coins.list.length = 0;
    cam.reset(); releaseAll();
    G.state = 'play';
    spell.start(def.words || 3);
    inst = def.create(init || null);
    cv.style.display = 'block';
    run();
  };
  G.finish = function () {
    if (inst && inst.destroy) inst.destroy();
    inst = null; releaseAll();
    G.state = 'reward';
    reward.start();
  };
  G.quit = function () {
    if (inst && inst.destroy) inst.destroy();
    inst = null; releaseAll();
    G.state = 'menu'; G.paused = false;
    cancelAnimationFrame(raf);
    cv.style.display = 'none';
    G.hush();
  };
  G.pause = function () {
    if (G.state !== 'play' || G.paused) return;
    G.paused = true; releaseAll();
    if (G.ui) G.ui.pause(true);
    if (G.team) G.team.paused();
  };
  G.resume = function () { G.paused = false; if (G.ui) G.ui.pause(false); };
})();
