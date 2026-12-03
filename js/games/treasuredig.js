/* Treasure Dig Island: dig at the signpost with the next letter, find buried gold,
   then crack open the treasure chest. */
(function () {
  'use strict';
  const G = window.G, TAU = G.TAU;
  const W = 2300, H = 1650, CX = W / 2, CY = H / 2, A = 880, B = 580;
  const JUNK = ['👢', '🐟', '🍌', '🐙', '🎩', '🥕'];
  const shape = (th) => 1 + 0.07 * Math.sin(3 * th + 1) + 0.05 * Math.cos(5 * th);
  function edge(x, y) { // 0 at the middle of the island, 1 at the shoreline
    const nx = (x - CX) / A, ny = (y - CY) / B;
    return Math.hypot(nx, ny) / shape(Math.atan2(ny, nx));
  }
  function randSpot(maxEdge) {
    for (let i = 0; i < 80; i++) {
      const x = CX + G.rand(-A, A), y = CY + G.rand(-B, B);
      if (edge(x, y) < (maxEdge || 0.84)) return { x, y };
    }
    return { x: CX, y: CY };
  }
  function islandPath(c, k) {
    c.beginPath();
    for (let i = 0; i <= 96; i++) {
      const th = (i / 96) * TAU, f = shape(th) * k;
      const x = CX + Math.cos(th) * A * f, y = CY + Math.sin(th) * B * f;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }

  function create() {
    const p = { x: CX, y: CY + 40, fa: 0, walk: 0, moving: false, swing: 0 };
    const solids = [], decor = [], crabs = [], signs = [], holes = [], hidden = [], waves = [];
    let chest = null, phase = 'play', glintT = 0, target = null;

    for (let i = 0; i < 9; i++) { const q = randSpot(0.9); if (G.dist(q.x, q.y, p.x, p.y) > 160) solids.push({ x: q.x, y: q.y, kind: 'palm', r: 20, sway: G.rand(0, TAU) }); }
    for (let i = 0; i < 6; i++) { const q = randSpot(0.9); if (G.dist(q.x, q.y, p.x, p.y) > 160) solids.push({ x: q.x, y: q.y, kind: 'rock', r: G.rand(26, 38) }); }
    for (let i = 0; i < 26; i++) { const q = randSpot(0.95); decor.push({ x: q.x, y: q.y, ch: G.pick(['🐚', '⭐', '🌺', '🐚']), s: G.rand(16, 24), rot: G.rand(-0.5, 0.5) }); }
    for (let i = 0; i < 130; i++) { const q = randSpot(0.97); decor.push({ x: q.x, y: q.y, dot: G.rand(2, 4) }); }
    for (let i = 0; i < 5; i++) { const q = randSpot(0.8); crabs.push({ x: q.x, y: q.y, hx: q.x, t: G.rand(0, TAU), run: 0, rx: 0, ry: 0, z: 0 }); }
    for (let i = 0; i < 40; i++) waves.push({ x: G.rand(-300, W + 300), y: G.rand(-300, H + 300), ph: G.rand(0, TAU) });

    const clearOf = (x, y, d) => solids.every((s) => G.dist(x, y, s.x, s.y) > s.r + d);
    function addHidden() {
      const q = randSpot(0.88);
      hidden.push({ x: q.x, y: q.y, kind: Math.random() < 0.3 ? 'gem' : 'coins' });
    }
    function setSigns() {
      signs.length = 0;
      const help = G.prof.help;
      const letters = G.spell.choices(help === 'show' ? 3 : help === 'flash' ? 4 : 5);
      letters.forEach((ch) => {
        let x, y, ok, tries = 0;
        do {
          x = p.x + G.rand(-600, 600); y = p.y + G.rand(-430, 430);
          ok = edge(x, y) < 0.8 && G.dist(x, y, p.x, p.y) > 210 && clearOf(x, y, 70) && signs.every((s) => G.dist(x, y, s.x, s.y) > 220);
        } while (!ok && ++tries < 120);
        if (!ok) { const q = randSpot(0.8); x = q.x; y = q.y; }
        signs.push({ x, y, ch, depth: 0, wrong: false, grow: 0, wob: 0 });
        G.fx.burst(x, y, 8, { color: '#fff4c2', s0: 40, s1: 140, z0: 3, z1: 6 });
      });
    }
    function wordDone() {
      phase = 'chest';
      signs.length = 0;
      let q, tries = 0;
      do { q = { x: p.x + G.rand(-320, 320), y: p.y + G.rand(-240, 240) }; }
      while ((edge(q.x, q.y) > 0.8 || G.dist(q.x, q.y, p.x, p.y) < 150 || !clearOf(q.x, q.y, 80)) && ++tries < 100);
      if (tries >= 100) q = { x: CX, y: CY };
      chest = { x: q.x, y: q.y, rise: 0, taps: 0, open: 0, got: false, t: 0, shake: 0 };
      G.cam.shake = 12; G.vibrate(60);
      G.fx.burst(q.x, q.y, 30, { colors: ['#f6d98a', '#e0b860', '#fff4c2'], s0: 80, s1: 360, z0: 4, z1: 9, l0: 0.5, l1: 1 });
      G.toast('Treasure chest!', '#ffd23f');
    }
    function dig() {
      p.swing = 0.28;
      G.sfx('dig');
      if (chest && !chest.got && G.dist(p.x, p.y, chest.x, chest.y) < 105) {
        chest.taps++; chest.shake = 0.25;
        G.sfx('thunk');
        G.fx.burst(chest.x, chest.y, 8, { type: 'star', colors: G.GLITTER, s0: 80, s1: 260 });
        if (chest.taps >= 3) {
          chest.got = true; chest.t = 0;
          G.sfx('chest'); G.vibrate(80);
          G.coins.spawn(chest.x, chest.y - 10, 12);
          G.fx.glitter(chest.x, chest.y - 20, 40);
          for (let i = 0; i < 3; i++) G.fx.add({ type: 'emoji', ch: '💎', x: chest.x, y: chest.y - 20, vx: G.rand(-160, 160), vy: G.rand(-420, -220), grav: 700, drag: 0.5, max: 1.2, size: 26, rot: 0, vr: G.rand(-3, 3) });
          G.addCoins(5);
        }
        return;
      }
      const dx = target ? target.x : p.x + Math.cos(p.fa) * 46, dy = target ? target.y + 14 : p.y + 22 + Math.sin(p.fa) * 30;
      G.fx.burst(dx, dy, 10, { colors: ['#f6d98a', '#e0b860', '#c99a45'], angle: -Math.PI / 2, spread: 1, s0: 120, s1: 320, z0: 3, z1: 7, l0: 0.4, l1: 0.7, grav: 700 });
      if (target) {
        const s = target;
        s.depth++;
        if (s.depth < 3) return;
        const res = G.spell.hit(s.ch);
        if (res === 'no') {
          s.wrong = true; s.wob = 1;
          holes.push({ x: s.x, y: s.y + 14, r: 26 });
          G.fx.add({ type: 'emoji', ch: G.pick(JUNK), x: s.x, y: s.y, vx: G.rand(-60, 60), vy: -380, grav: 700, drag: 0.5, max: 1.3, size: 40, rot: 0, vr: G.rand(-5, 5) });
          G.fx.text(s.x, s.y - 100, 'oops!', '#fff', 24);
          crabs.push({ x: s.x, y: s.y + 14, hx: s.x, t: 0, run: 1.6, rx: G.rand(-1, 1), ry: G.rand(0.3, 1), z: 0 });
          if (crabs.length > 9) crabs.shift();
        } else {
          holes.push({ x: s.x, y: s.y + 14, r: 26 });
          G.fx.glitter(s.x, s.y, 30); G.fx.ring(s.x, s.y, '#ffd23f', 90);
          G.fx.text(s.x, s.y - 60, s.ch, '#ffd23f', 60);
          G.coins.spawn(s.x, s.y, 2);
          if (res === 'done') wordDone(); else setSigns();
        }
        return;
      }
      // free digging: maybe buried treasure is here
      const hx = p.x + Math.cos(p.fa) * 40, hy = p.y + 24 + Math.sin(p.fa) * 26;
      if (edge(hx, hy) < 0.95) holes.push({ x: hx, y: hy, r: 20 });
      if (holes.length > 45) holes.shift();
      for (let i = hidden.length - 1; i >= 0; i--) {
        const t = hidden[i];
        if (G.dist(hx, hy, t.x, t.y) < 80) {
          hidden.splice(i, 1);
          G.sfx('chest');
          G.fx.glitter(hx, hy, 26);
          if (t.kind === 'gem') {
            G.fx.add({ type: 'emoji', ch: '💎', x: hx, y: hy, vx: 0, vy: -300, grav: 500, drag: 0.5, max: 1.2, size: 44, rot: 0, vr: 2 });
            G.addCoins(5); G.fx.text(hx, hy - 70, '+5', '#7dd3fc', 34);
          } else G.coins.spawn(hx, hy, 5);
          setTimeout(addHidden, 4000);
          return;
        }
      }
    }

    for (let i = 0; i < 8; i++) addHidden();
    setSigns();
    G.cam.x = p.x; G.cam.y = p.y;

    return {
      peek: () => ({ p, signs, chest }),
      update(dt) {
        const inp = G.input;
        p.swing -= dt;
        p.moving = inp.mag > 0;
        if (p.moving) {
          p.x += inp.mx * 245 * dt; p.y += inp.my * 245 * dt;
          p.fa = Math.atan2(inp.my, inp.mx); p.walk += dt;
          const e = edge(p.x, p.y);
          if (e > 0.93) { p.x = CX + ((p.x - CX) * 0.93) / e; p.y = CY + ((p.y - CY) * 0.93) / e; }
          for (const s of solids) {
            const d = G.dist(p.x, p.y + 18, s.x, s.y);
            if (d < s.r + 20 && d > 0) { p.x += ((p.x - s.x) / d) * (s.r + 20 - d); p.y += ((p.y + 18 - s.y) / d) * (s.r + 20 - d); }
          }
        }
        // which signpost are we standing at?
        target = null;
        let bd = 95;
        for (const s of signs) {
          s.grow = Math.min(1, s.grow + dt * 3); s.wob *= Math.exp(-3 * dt);
          const d = G.dist(p.x, p.y, s.x, s.y + 10);
          if (!s.wrong && d < bd) { bd = d; target = s; }
        }
        if (inp.firePressed) dig();
        // buried treasure twinkles when you are close
        glintT -= dt;
        if (glintT <= 0) {
          let near = null, nd = 360;
          for (const t of hidden) { const d = G.dist(p.x, p.y, t.x, t.y); if (d < nd) { nd = d; near = t; } }
          if (near) {
            G.fx.burst(near.x + G.rand(-14, 14), near.y + G.rand(-10, 10), 1, { type: 'star', colors: ['#fff', '#ffe680'], s0: 5, s1: 20, z0: 6, z1: 11, l0: 0.4, l1: 0.7 });
            glintT = 0.2 + (nd / 360) * 1.1;
          } else glintT = 0.5;
        }
        // crabs
        for (const k of crabs) {
          k.t += dt;
          if (k.run > 0) { k.run -= dt; k.x += k.rx * 260 * dt; k.y += k.ry * 260 * dt; k.z = Math.abs(Math.sin(k.run * 12)) * 14; k.hx = k.x; }
          else {
            k.z = 0; k.x = k.hx + Math.sin(k.t * 1.3) * 46;
            const d = G.dist(p.x, p.y + 16, k.x, k.y);
            if (d < 58) { k.run = 0.9; k.rx = (k.x - p.x) / (d || 1); k.ry = (k.y - p.y - 16) / (d || 1); G.sfx('squeak'); G.fx.text(k.x, k.y - 40, '!', '#fff', 30); }
          }
          const e = edge(k.x, k.y);
          if (e > 0.92) { k.x = CX + ((k.x - CX) * 0.92) / e; k.y = CY + ((k.y - CY) * 0.92) / e; k.hx = k.x; }
        }
        if (chest) {
          chest.t += dt; chest.shake -= dt;
          chest.rise = Math.min(1, chest.rise + dt * 2);
          if (chest.got) {
            chest.open = Math.min(1, chest.open + dt * 3.5);
            if (chest.t > 1.9) {
              if (G.spell.allDone) { G.finish(); return; }
              holes.push({ x: chest.x, y: chest.y + 20, r: 38 });
              chest = null; phase = 'play';
              G.spell.nextWord(); setSigns();
            }
          }
        }
        G.coins.update(dt, p.x, p.y + 10);
        G.cam.follow(p.x, p.y, dt, 6);
        G.cam.clampTo(0, 0, W, H);
      },

      draw(c) {
        const cam = G.cam, t = G.time;
        // sea
        c.fillStyle = '#1fa2d6'; c.fillRect(-600, -600, W + 1200, H + 1200);
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.lineCap = 'round';
        for (const w of waves) {
          if (!cam.sees(w.x, w.y, 60)) continue;
          const ox = Math.sin(t * 0.8 + w.ph) * 16;
          c.beginPath(); c.moveTo(w.x + ox - 22, w.y); c.quadraticCurveTo(w.x + ox, w.y - 10, w.x + ox + 22, w.y); c.stroke();
        }
        // island
        c.fillStyle = '#5fd0e8'; islandPath(c, 1.1 + Math.sin(t * 1.2) * 0.008); c.fill();
        c.fillStyle = '#fff'; islandPath(c, 1.035 + Math.sin(t * 1.6) * 0.008); c.fill();
        c.fillStyle = '#f6d98a'; islandPath(c, 1); c.fill();
        c.fillStyle = '#f9e3a6'; islandPath(c, 0.86); c.fill();
        for (const d of decor) {
          if (!cam.sees(d.x, d.y, 30)) continue;
          if (d.dot) { c.fillStyle = 'rgba(180,130,60,.35)'; c.beginPath(); c.arc(d.x, d.y, d.dot, 0, TAU); c.fill(); }
          else G.emoji(c, d.ch, d.x, d.y, d.s, d.rot);
        }
        for (const h of holes) {
          c.fillStyle = '#e3bf6c'; c.beginPath(); c.ellipse(h.x, h.y, h.r * 1.3, h.r * 0.75, 0, 0, TAU); c.fill();
          c.fillStyle = '#8a6a2f'; c.beginPath(); c.ellipse(h.x, h.y + 2, h.r, h.r * 0.52, 0, 0, TAU); c.fill();
        }
        // X marks and the ring around the spot you can dig
        const need = G.spell.need, hint = G.spell.hint;
        for (const s of signs) {
          if (s.wrong) continue;
          const y = s.y + 14;
          if (s.depth > 0) { c.fillStyle = '#8a6a2f'; c.beginPath(); c.ellipse(s.x, y, 10 + s.depth * 7, 6 + s.depth * 3.5, 0, 0, TAU); c.fill(); }
          else {
            c.strokeStyle = '#d14b3a'; c.lineWidth = 8; c.lineCap = 'round';
            c.beginPath(); c.moveTo(s.x - 16, y - 9); c.lineTo(s.x + 16, y + 9); c.moveTo(s.x + 16, y - 9); c.lineTo(s.x - 16, y + 9); c.stroke();
          }
          if (s === target) {
            c.strokeStyle = 'rgba(255,255,255,' + (0.6 + Math.sin(t * 8) * 0.3) + ')'; c.lineWidth = 5; c.setLineDash([14, 10]);
            c.beginPath(); c.ellipse(s.x, y, 52, 30, 0, 0, TAU); c.stroke(); c.setLineDash([]);
          }
        }
        G.coins.draw(c);
        // everything that stands up, sorted back to front
        const stand = [];
        for (const s of solids) if (cam.sees(s.x, s.y, 160)) stand.push({ y: s.y, o: s, k: s.kind });
        for (const s of signs) stand.push({ y: s.y, o: s, k: 'sign' });
        for (const k of crabs) if (cam.sees(k.x, k.y, 60)) stand.push({ y: k.y, o: k, k: 'crab' });
        if (chest) stand.push({ y: chest.y + 20, o: chest, k: 'chest' });
        stand.push({ y: p.y + 26, o: p, k: 'kid' });
        stand.sort((a, b) => a.y - b.y);
        for (const it of stand) {
          const o = it.o;
          if (it.k === 'palm') {
            c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(o.x + 14, o.y + 4, 56, 18, 0, 0, TAU); c.fill();
            G.emoji(c, '🌴', o.x - 6, o.y - 78, 150, Math.sin(t * 1.4 + o.sway) * 0.025);
          } else if (it.k === 'rock') {
            c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(o.x + 6, o.y + o.r * 0.5, o.r * 1.1, o.r * 0.4, 0, 0, TAU); c.fill();
            c.fillStyle = '#9ca3af'; c.strokeStyle = '#6b7280'; c.lineWidth = 3;
            c.beginPath(); c.ellipse(o.x, o.y - o.r * 0.2, o.r, o.r * 0.78, 0, 0, TAU); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(o.x - o.r * 0.3, o.y - o.r * 0.5, o.r * 0.3, o.r * 0.16, -0.4, 0, TAU); c.fill();
          } else if (it.k === 'sign') {
            const g = o.grow, wx = Math.sin(t * 30) * o.wob * 6;
            c.save(); c.translate(o.x + wx, o.y); c.scale(g, g);
            c.fillStyle = '#8b5a2b'; c.fillRect(-5, -44, 10, 50);
            if (hint && !o.wrong && o.ch === need) {
              c.strokeStyle = 'rgba(255,225,80,' + (0.6 + Math.sin(t * 7) * 0.35) + ')'; c.lineWidth = 8;
              G.rr(c, -44, -112, 88, 78, 16); c.stroke();
            }
            c.fillStyle = o.wrong ? '#b9a48a' : '#deb074'; c.strokeStyle = '#7a4a1e'; c.lineWidth = 4;
            G.rr(c, -36, -104, 72, 62, 10); c.fill(); c.stroke();
            G.label(c, o.ch, 0, -71, 52, o.wrong ? 'rgba(90,60,30,.45)' : '#3b2209');
            if (o.wrong) { c.strokeStyle = '#d14b3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-24, -92); c.lineTo(24, -52); c.stroke(); }
            c.restore();
          } else if (it.k === 'crab') {
            c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(o.x, o.y + 12, 16, 5, 0, 0, TAU); c.fill();
            G.emoji(c, '🦀', o.x, o.y - o.z, 34, Math.sin(o.t * 9) * 0.1);
          } else if (it.k === 'chest') {
            if (!o.got) { c.strokeStyle = 'rgba(255,210,63,' + (0.5 + Math.sin(t * 6) * 0.3) + ')'; c.lineWidth = 6; c.beginPath(); c.ellipse(o.x, o.y + 20, 86, 44, 0, 0, TAU); c.stroke(); }
            G.drawChest(c, o.x, o.y + (1 - o.rise) * 30, 70 * (0.4 + o.rise * 0.6), o.open, o.shake > 0 ? 5 : 0);
          } else {
            G.drawKid(c, p.x, p.y, G.prof, p);
            // shovel
            const sw = p.swing > 0 ? Math.sin((p.swing / 0.28) * Math.PI) : 0;
            const side = Math.cos(p.fa) >= 0 ? 1 : -1;
            c.save(); c.translate(p.x + side * 22, p.y + 8); c.scale(side, 1); c.rotate(0.5 + sw * 1.1);
            c.strokeStyle = '#8b5a2b'; c.lineWidth = 5; c.lineCap = 'round';
            c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 16); c.stroke();
            c.fillStyle = '#cbd5e1'; c.strokeStyle = '#64748b'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(-9, 14); c.lineTo(9, 14); c.lineTo(8, 28); c.quadraticCurveTo(0, 38, -8, 28); c.closePath(); c.fill(); c.stroke();
            c.restore();
          }
        }
      },

      drawScreen(c) {
        if (chest && !chest.got) G.hintArrow(c, chest.x, chest.y, '★');
        else if (phase === 'play' && G.spell.hint) {
          const s = signs.find((o) => !o.wrong && o.ch === G.spell.need);
          if (s) G.hintArrow(c, s.x, s.y - 60, s.ch);
        }
      },
    };
  }

  G.register({
    id: 'dig', title: 'Treasure Dig Island', land: 'Pirate Island', icon: '🏝️', icon2: '💎',
    colors: ['#f59e0b', '#fde047'], bg: '#1fa2d6',
    controls: { fire: 'dig', aim: false, color: '#f59e0b' },
    create,
  });
})();
