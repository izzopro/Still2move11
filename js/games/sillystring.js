/* Silly String Showdown: spray goofy robots, pop the letter balloons in order. */
(function () {
  'use strict';
  const G = window.G, TAU = G.TAU;
  const W = 1800, H = 1250;
  const NEON = ['#ff3fa4', '#22d3ee', '#facc15', '#84cc16', '#fb923c', '#a78bfa'];
  const BALLOON = ['#ff5fa2', '#38bdf8', '#fbbf24', '#a78bfa', '#34d399', '#fb7185'];
  const FULL = 9; // sprays needed to wrap a robot

  function create() {
    const p = { x: W / 2, y: H / 2, fa: 0, aimA: 0, dizzy: 0, inv: 0, walk: 0, moving: false, spraying: false };
    const robots = [], balloons = [], blobs = [], decor = [];
    let sprayT = 0, colorI = 0, chest = null, phase = 'play', phaseT = 0, respawnT = 0;

    for (let i = 0; i < 70; i++) decor.push({ x: G.rand(40, W - 40), y: G.rand(40, H - 40), c: G.pick(NEON), r: G.rand(5, 9), k: G.randi(0, 1) });

    function spawnRobot() {
      let x, y, tries = 0;
      do {
        const side = G.randi(0, 3);
        x = side === 0 ? 60 : side === 1 ? W - 60 : G.rand(60, W - 60);
        y = side === 2 ? 60 : side === 3 ? H - 60 : G.rand(60, H - 60);
      } while (G.dist(x, y, p.x, p.y) < 520 && ++tries < 20);
      robots.push({ x, y, goo: 0, sq: [], wob: G.rand(0, TAU), sp: G.rand(55, 85), cool: 0 });
    }
    function setBalloons() {
      balloons.length = 0;
      const help = G.prof.help;
      const letters = G.spell.choices(help === 'show' ? 3 : help === 'flash' ? 4 : 5);
      letters.forEach((ch, i) => {
        let x, y, ok, tries = 0;
        do {
          x = G.clamp(p.x + G.rand(-620, 620), 110, W - 110);
          y = G.clamp(p.y + G.rand(-430, 430), 130, H - 90);
          ok = G.dist(x, y, p.x, p.y) > 240 && balloons.every((b) => G.dist(x, y, b.x, b.y) > 190);
        } while (!ok && ++tries < 60);
        balloons.push({ x, y, ch, bob: G.rand(0, TAU), wob: 0, cool: 0, grow: 0, color: BALLOON[i % BALLOON.length] });
      });
    }
    function popRobot(r, quiet) {
      G.fx.confetti(r.x, r.y, 22);
      G.fx.ring(r.x, r.y, '#fff', 70);
      if (!quiet) G.fx.text(r.x, r.y - 50, G.pick(['POP!', 'WHEEE!', 'SPLAT!', 'ZAP!']), '#fff', 30);
      G.coins.spawn(r.x, r.y, quiet ? 1 : 2);
      G.sfx('pop');
    }
    function wordDone() {
      phase = 'chest'; phaseT = 0;
      balloons.length = 0;
      robots.forEach((r) => popRobot(r, true));
      robots.length = 0;
      const a = p.fa;
      chest = { x: G.clamp(p.x + Math.cos(a) * 190, 120, W - 120), y: G.clamp(p.y + Math.sin(a) * 190, 140, H - 120), open: 0, got: false, t: 0 };
      G.fx.glitter(chest.x, chest.y, 30);
      G.cam.shake = 8;
      G.toast('Treasure!', '#ffd23f');
    }

    for (let i = 0; i < 5; i++) spawnRobot();
    setBalloons();
    G.cam.x = p.x; G.cam.y = p.y;

    function aimAssist() {
      let best = null, bestD = 1.0;
      const test = (o) => {
        const d = G.dist(o.x, o.y, p.x, p.y);
        if (d > 430) return;
        const da = Math.abs(G.angDiff(p.fa, Math.atan2(o.y - p.y, o.x - p.x))) + d / 2600;
        if (da < bestD) { bestD = da; best = o; }
      };
      robots.forEach(test); balloons.forEach(test);
      return best ? Math.atan2(best.y - p.y, best.x - p.x) : p.fa;
    }

    return {
      peek: () => ({ p, balloons, robots, chest }),
      update(dt) {
        const inp = G.input;
        p.dizzy -= dt; p.inv -= dt; phaseT += dt;
        const sp = p.dizzy > 0 ? 0 : 255;
        p.moving = inp.mag > 0 && sp > 0;
        if (p.moving) {
          p.x = G.clamp(p.x + inp.mx * sp * dt, 46, W - 46);
          p.y = G.clamp(p.y + inp.my * sp * dt, 60, H - 50);
          p.fa = Math.atan2(inp.my, inp.mx);
          p.walk += dt;
        }
        // spraying
        p.spraying = inp.fire && p.dizzy <= 0;
        if (p.spraying) {
          p.aimA = inp.aim ? Math.atan2(inp.aim.y, inp.aim.x) : aimAssist();
          sprayT -= dt;
          while (sprayT <= 0) {
            sprayT += 0.04;
            const a = p.aimA + G.rand(-0.1, 0.1);
            if (Math.random() < 0.12) colorI++;
            blobs.push({ x: p.x + Math.cos(p.aimA) * 34, y: p.y + Math.sin(p.aimA) * 34 - 4, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, life: 0, max: G.rand(0.48, 0.58), color: NEON[colorI % NEON.length], ph: G.rand(0, TAU) });
          }
          G.sfx('spray');
        } else { sprayT = 0; p.aimA = p.fa; }
        // string blobs
        for (let i = blobs.length - 1; i >= 0; i--) {
          const b = blobs[i];
          b.life += dt; b.x += b.vx * dt; b.y += b.vy * dt;
          let dead = b.life > b.max || b.x < 0 || b.x > W || b.y < 0 || b.y > H;
          if (!dead) {
            for (const r of robots) {
              if (G.dist(b.x, b.y, r.x, r.y) < 36) {
                dead = true; r.goo++;
                if (r.sq.length < 16) r.sq.push({ a: G.rand(0, TAU), r: G.rand(8, 30), c: b.color, l: G.rand(0.7, 1.8) });
                r.x += b.vx * 0.006; r.y += b.vy * 0.006;
                G.sfx('splat');
                break;
              }
            }
          }
          if (!dead) {
            for (let j = balloons.length - 1; j >= 0; j--) {
              const bl = balloons[j];
              if (bl.grow > 0.6 && G.dist(b.x, b.y, bl.x, bl.y - 30) < 42) {
                dead = true;
                if (bl.cool > 0) break;
                const res = G.spell.hit(bl.ch);
                if (res === 'no') {
                  bl.wob = 1; bl.cool = 0.9;
                  G.fx.text(bl.x, bl.y - 90, 'oops!', '#fff', 22);
                } else {
                  G.fx.glitter(bl.x, bl.y - 30, 30);
                  G.fx.ring(bl.x, bl.y - 30, bl.color, 80);
                  G.sfx('pop');
                  if (res === 'done') wordDone(); else setBalloons();
                }
                break;
              }
            }
          }
          if (dead) {
            if (b.life <= b.max) G.fx.burst(b.x, b.y, 2, { color: b.color, s0: 30, s1: 110, z0: 3, z1: 5, l0: 0.2, l1: 0.4 });
            blobs.splice(i, 1);
          }
        }
        // robots
        for (let i = robots.length - 1; i >= 0; i--) {
          const r = robots[i];
          r.cool -= dt; r.wob += dt * 6;
          if (r.goo >= FULL) { popRobot(r); robots.splice(i, 1); respawnT = 1.2; continue; }
          const d = G.dist(r.x, r.y, p.x, p.y) || 1;
          const s = r.sp * (1 - (r.goo / FULL) * 0.75);
          if (r.cool <= 0) { r.x += ((p.x - r.x) / d) * s * dt; r.y += ((p.y - r.y) / d) * s * dt; }
          else { r.x -= ((p.x - r.x) / d) * 160 * dt; r.y -= ((p.y - r.y) / d) * 160 * dt; }
          for (const o of robots) {
            if (o === r) continue;
            const dd = G.dist(r.x, r.y, o.x, o.y);
            if (dd < 62 && dd > 0) { r.x += ((r.x - o.x) / dd) * 60 * dt; r.y += ((r.y - o.y) / dd) * 60 * dt; }
          }
          r.x = G.clamp(r.x, 40, W - 40); r.y = G.clamp(r.y, 50, H - 40);
          if (d < 50 && p.inv <= 0 && r.cool <= 0) {
            p.dizzy = 0.7; p.inv = 1.8; r.cool = 0.8;
            G.sfx('bonk'); G.vibrate(40); G.cam.shake = 7;
            G.fx.text(p.x, p.y - 70, 'BONK!', '#fff', 28);
            const drop = Math.min(2, G.round.coins);
            if (drop > 0) { G.round.coins -= drop; G.coins.spawn(p.x, p.y, drop); }
          }
        }
        if (phase === 'play') {
          const want = 4 + G.spell.count;
          if (robots.length < want) {
            respawnT -= dt;
            if (respawnT <= 0) { spawnRobot(); respawnT = 1.6; }
          }
        }
        // balloons
        for (const b of balloons) { b.bob += dt * 2; b.wob *= Math.exp(-4 * dt); b.cool -= dt; b.grow = Math.min(1, b.grow + dt * 3); }
        // chest
        if (chest) {
          chest.t += dt;
          if (!chest.got && G.dist(p.x, p.y, chest.x, chest.y) < 78) {
            chest.got = true; chest.t = 0;
            G.sfx('chest'); G.vibrate(60);
            G.coins.spawn(chest.x, chest.y - 10, 10);
            G.fx.glitter(chest.x, chest.y - 20, 36);
          }
          if (chest.got) {
            chest.open = Math.min(1, chest.open + dt * 3.5);
            if (chest.t > 1.7) {
              if (G.spell.allDone) { G.finish(); return; }
              chest = null; phase = 'play'; respawnT = 0.5;
              G.spell.nextWord(); setBalloons();
            }
          }
        }
        G.coins.update(dt, p.x, p.y);
        G.cam.follow(p.x, p.y, dt, 6);
        G.cam.clampTo(-90, -90, W + 90, H + 90);
      },

      draw(c) {
        const cam = G.cam, R = cam.radius();
        // lawn with soft checks so movement reads
        const T = 150;
        const x0 = Math.max(0, Math.floor((cam.x - R) / T)), x1 = Math.min(W / T, Math.ceil((cam.x + R) / T));
        const y0 = Math.max(0, Math.floor((cam.y - R) / T)), y1 = Math.min(Math.ceil(H / T), Math.ceil((cam.y + R) / T));
        for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) {
          c.fillStyle = (i + j) % 2 ? '#86dd62' : '#7ad356';
          c.fillRect(i * T, j * T, Math.min(T, W - i * T) + 1, Math.min(T, H - j * T) + 1);
        }
        c.strokeStyle = '#fff'; c.lineWidth = 14; G.rr(c, 0, 0, W, H, 40); c.stroke();
        c.strokeStyle = '#ff7ab8'; c.lineWidth = 6; c.setLineDash([26, 22]); G.rr(c, 0, 0, W, H, 40); c.stroke(); c.setLineDash([]);
        for (const d of decor) {
          if (!cam.sees(d.x, d.y, 20)) continue;
          c.fillStyle = d.c;
          if (d.k) { for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(d.x + Math.cos((i * TAU) / 5) * d.r, d.y + Math.sin((i * TAU) / 5) * d.r, d.r * 0.62, 0, TAU); c.fill(); } c.fillStyle = '#fff7c2'; }
          c.beginPath(); c.arc(d.x, d.y, d.r * 0.6, 0, TAU); c.fill();
        }
        G.coins.draw(c);
        if (chest) {
          if (!chest.got) { c.strokeStyle = 'rgba(255,210,63,' + (0.5 + Math.sin(G.time * 6) * 0.3) + ')'; c.lineWidth = 6; c.beginPath(); c.arc(chest.x, chest.y, 70 + Math.sin(G.time * 6) * 6, 0, TAU); c.stroke(); }
          G.drawChest(c, chest.x, chest.y, 62 * Math.min(1, chest.t * 4 + (chest.got ? 1 : 0)), chest.open);
        }
        // robots
        for (const r of robots) {
          const k = r.goo / FULL;
          c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(r.x, r.y + 30, 26, 9, 0, 0, TAU); c.fill();
          G.emoji(c, '🤖', r.x, r.y + Math.sin(r.wob) * 3, 62, Math.sin(r.wob * 0.5) * 0.12 * (1 + k * 2));
          c.lineCap = 'round'; c.lineWidth = 5;
          for (const s of r.sq) { c.strokeStyle = s.c; c.beginPath(); c.arc(r.x, r.y, s.r, s.a, s.a + s.l); c.stroke(); }
        }
        // letter balloons
        const need = G.spell.need, hint = G.spell.hint;
        for (const b of balloons) {
          const g = b.grow, by = b.y - 30 + Math.sin(b.bob) * 6, bx = b.x + Math.sin(G.time * 30) * b.wob * 8;
          c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(b.x, b.y + 34, 22 * g, 7 * g, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(bx, by + 38 * g); c.quadraticCurveTo(bx + 8, by + 52, b.x, b.y + 32); c.stroke();
          if (hint && b.ch === need) {
            c.strokeStyle = 'rgba(255,225,80,' + (0.6 + Math.sin(G.time * 7) * 0.35) + ')'; c.lineWidth = 7;
            c.beginPath(); c.arc(bx, by, 50 + Math.sin(G.time * 7) * 4, 0, TAU); c.stroke();
          }
          c.fillStyle = b.color; c.strokeStyle = G.shade(b.color, -0.2); c.lineWidth = 3;
          c.beginPath(); c.ellipse(bx, by, 36 * g, 40 * g, 0, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(bx - 13 * g, by - 16 * g, 8 * g, 12 * g, -0.5, 0, TAU); c.fill();
          if (g > 0.5) G.label(c, b.ch, bx, by + 2, 50 * g, '#fff', 'rgba(27,17,71,.75)');
        }
        // string in the air
        c.lineCap = 'round'; c.lineWidth = 7;
        for (const b of blobs) {
          const nx = -b.vy / 640, ny = b.vx / 640, wv = Math.sin(b.life * 40 + b.ph) * 6;
          c.strokeStyle = b.color;
          c.beginPath(); c.moveTo(b.x - b.vx * 0.035 - nx * wv, b.y - b.vy * 0.035 - ny * wv); c.lineTo(b.x + nx * wv, b.y + ny * wv); c.stroke();
        }
        // the kid and their spray can
        if (p.inv > 0 && p.dizzy <= 0 && Math.floor(G.time * 14) % 2) c.globalAlpha = 0.5;
        G.drawKid(c, p.x, p.y, G.prof, p);
        c.globalAlpha = 1;
        c.save(); c.translate(p.x, p.y + 4); c.rotate(p.aimA);
        c.fillStyle = '#e5e7eb'; c.strokeStyle = '#6b7280'; c.lineWidth = 2;
        G.rr(c, 16, -7, 22, 14, 4); c.fill(); c.stroke();
        c.fillStyle = NEON[colorI % NEON.length]; c.fillRect(20, -7, 10, 14);
        c.fillStyle = '#ef4444'; c.fillRect(38, -4, 5, 8);
        c.restore();
      },

      drawScreen(c) {
        if (chest && !chest.got) G.hintArrow(c, chest.x, chest.y, '★');
        else if (phase === 'play' && G.spell.hint) {
          const b = balloons.find((o) => o.ch === G.spell.need);
          if (b) G.hintArrow(c, b.x, b.y - 30, b.ch);
        }
      },
    };
  }

  G.register({
    id: 'string', title: 'Silly String Showdown', land: 'Party Park', icon: '🤖', icon2: '🎈',
    colors: ['#ff5fa2', '#ff9f43'], bg: '#5bbf3f',
    controls: { fire: 'spray', aim: true, color: '#ff3fa4' },
    create,
  });
})();
