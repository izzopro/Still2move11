/* Crash Dash Racers: steer through the right letter gate, smash everything else.
   The camera turns with the road, so "push right" always means "go". */
(function () {
  'use strict';
  const G = window.G, TAU = G.TAU;
  const N = 220, HW = 185, WALL = HW + 150;

  // ---- the track: a wobbly loop, stored as points with tangents and distance marks
  const P = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU, r = 1 + 0.15 * Math.sin(3 * t + 0.5) + 0.07 * Math.cos(2 * t);
    P.push({ x: Math.cos(t) * 2300 * r, y: Math.sin(t) * 1450 * r });
  }
  let LEN = 0;
  for (let i = 0; i < N; i++) {
    const a = P[i], b = P[(i + 1) % N];
    a.len = Math.hypot(b.x - a.x, b.y - a.y);
    a.tx = (b.x - a.x) / a.len; a.ty = (b.y - a.y) / a.len;
    a.s = LEN; LEN += a.len;
  }
  const wrap = (s) => ((s % LEN) + LEN) % LEN;
  const ahead = (from, to) => wrap(to - from);
  function at(s, off) {
    s = wrap(s);
    let lo = 0, hi = N - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P[m].s <= s) lo = m; else hi = m - 1; }
    const a = P[lo], b = P[(lo + 1) % N], d = s - a.s, k = d / a.len;
    let tx = a.tx + (b.tx - a.tx) * k, ty = a.ty + (b.ty - a.ty) * k;
    const l = Math.hypot(tx, ty); tx /= l; ty /= l;
    return { x: a.x + a.tx * d - ty * (off || 0), y: a.y + a.ty * d + tx * (off || 0), ang: Math.atan2(ty, tx) };
  }
  function project(x, y, hint) {
    let best = hint, bd = Infinity;
    for (let k = -12; k <= 12; k++) {
      const i = (hint + k + N) % N, dx = x - P[i].x, dy = y - P[i].y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    let out = null;
    for (const i of [(best - 1 + N) % N, best]) {
      const a = P[i];
      const d = G.clamp((x - a.x) * a.tx + (y - a.y) * a.ty, 0, a.len);
      const px = a.x + a.tx * d, py = a.y + a.ty * d, dd = Math.hypot(x - px, y - py);
      if (!out || dd < out.dd) out = { i, s: a.s + d, dd, px, py };
    }
    return out;
  }
  function offsetPath(c, off) {
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = P[i % N];
      const x = a.x - a.ty * off, y = a.y + a.tx * off;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
  }

  // ---- cars are built from parts so the parts can fly off
  const PARTS = {
    fb: { x: 40, y: 0, w: 7, h: 36, c: '#d1d5db' },
    rb: { x: -40, y: 0, w: 6, h: 34, c: '#d1d5db' },
    hood: { x: 21, y: 0, w: 24, h: 30 },
    dl: { x: -6, y: -19, w: 28, h: 5 },
    dr: { x: -6, y: 19, w: 28, h: 5 },
    sp: { x: -34, y: 0, w: 8, h: 42 },
    w1: { x: 24, y: -21, w: 16, h: 9, c: '#1f2937' },
  };
  function mkCar(color) {
    return { x: 0, y: 0, a: 0, v: 0, vx: 0, vy: 0, color, dmg: 0, steer: 0, parts: { fb: 1, rb: 1, hood: 1, dl: 1, dr: 1, sp: 1, w1: 1 } };
  }
  function partColor(car, k) { return PARTS[k].c || (k === 'hood' ? G.shade(car.color, 0.12) : k === 'sp' ? G.shade(car.color, -0.25) : car.color); }
  function crash(car, n, isPlayer) {
    const keys = Object.keys(car.parts).filter((k) => car.parts[k]);
    const ca = Math.cos(car.a), sa = Math.sin(car.a);
    for (let j = 0; j < n && keys.length; j++) {
      const k = keys.splice(G.randi(0, keys.length - 1), 1)[0], q = PARTS[k];
      car.parts[k] = 0; car.dmg++;
      const a = G.rand(0, TAU), s = G.rand(180, 420);
      G.fx.add({ type: 'part', x: car.x + q.x * ca - q.y * sa, y: car.y + q.x * sa + q.y * ca, vx: car.vx * 0.5 + Math.cos(a) * s, vy: car.vy * 0.5 + Math.sin(a) * s,
        w: q.w, h: q.h, color: partColor(car, k), rot: car.a, vr: G.rand(-16, 16), max: 2.4, drag: 2.2, grav: 0 });
    }
    G.fx.burst(car.x, car.y, 12, { type: 'star', colors: ['#fff', '#fde047', '#fb923c'], s0: 120, s1: 420, z0: 4, z1: 9, l0: 0.3, l1: 0.6 });
    if (isPlayer) {
      G.cam.shake = 16; G.vibrate(70); G.sfx('crunch');
      // float the word above the car (screen-up, whatever way the road is turned) so it never covers it
      const r = G.cam.rot;
      G.fx.text(car.x + Math.sin(r) * 95, car.y - Math.cos(r) * 95, G.pick(['CRASH!', 'BONK!', 'WHAM!', 'CRUNCH!', 'KA-POW!']), '#fff', 36);
    }
  }
  function repair(car) {
    for (const k in car.parts) car.parts[k] = 1;
    car.dmg = 0;
  }
  function drawCar(c, car, driver) {
    const ps = car.parts;
    c.save(); c.translate(car.x, car.y);
    c.rotate(car.a + (ps.w1 ? 0 : Math.sin(G.time * 34) * 0.05));
    c.fillStyle = 'rgba(0,0,0,.25)'; G.rr(c, -40, -18, 84, 44, 12); c.fill();
    c.fillStyle = '#1f2937';
    [[24, -21, 'w1'], [24, 21], [-24, -21], [-24, 21]].forEach((w) => {
      if (w[2] && !ps.w1) return;
      c.save(); c.translate(w[0], w[1]); if (w[0] > 0) c.rotate(car.steer * 0.5);
      G.rr(c, -8, -4.5, 16, 9, 3); c.fill(); c.restore();
    });
    c.fillStyle = car.color; c.strokeStyle = G.shade(car.color, -0.3); c.lineWidth = 2.5;
    G.rr(c, -37, -19, 74, 38, 10); c.fill(); c.stroke();
    c.fillStyle = '#111827';
    if (!ps.dl) c.fillRect(-20, -19, 28, 6);
    if (!ps.dr) c.fillRect(-20, 13, 28, 6);
    if (ps.hood) { c.fillStyle = G.shade(car.color, 0.12); G.rr(c, 9, -15, 24, 30, 5); c.fill(); }
    else {
      c.fillStyle = '#4b5563'; G.rr(c, 9, -15, 24, 30, 4); c.fill();
      c.fillStyle = '#9ca3af'; c.fillRect(13, -10, 6, 20); c.fillRect(23, -10, 6, 20);
    }
    c.fillStyle = '#1e3a5f'; G.rr(c, 0, -15, 9, 30, 3); c.fill();
    c.fillStyle = G.shade(car.color, 0.22); G.rr(c, -22, -14, 22, 28, 6); c.fill();
    if (ps.sp) { c.fillStyle = G.shade(car.color, -0.25); G.rr(c, -38, -21, 8, 42, 3); c.fill(); }
    c.fillStyle = '#d1d5db';
    if (ps.fb) { G.rr(c, 36, -18, 7, 36, 3); c.fill(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(35, -12, 4, 0, TAU); c.arc(35, 12, 4, 0, TAU); c.fill(); }
    c.fillStyle = '#d1d5db';
    if (ps.rb) { G.rr(c, -43, -17, 6, 34, 3); c.fill(); }
    if (car.dmg >= 2) {
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-30, -8); c.lineTo(-24, -2); c.lineTo(-29, 4); c.moveTo(12, 6); c.lineTo(18, 11); c.lineTo(14, 15); c.stroke();
    }
    if (driver) G.emoji(c, driver, -11, 0, 22, -car.a + G.cam.rot);
    c.restore();
  }

  function create() {
    const help = G.prof.help;
    const TOP = help === 'show' ? 340 : help === 'flash' ? 385 : 425;
    const car = mkCar(G.prof.color);
    const start = at(0, 0);
    car.x = start.x; car.y = start.y; car.a = start.ang;
    let seg = 0, s = 0, nitro = 0.6, boosting = false, phase = 'race', phaseT = 0, smokeT = 0, offroad = false;
    const skids = [];

    const rows = [];
    function roll(row) {
      const L = G.spell.choices(3), offs = G.shuffle([-118, 0, 118]);
      row.used = false;
      row.g = L.map((ch, i) => { const q = at(row.s, offs[i]); return { ch, x: q.x, y: q.y, wob: 0, cool: 0 }; });
    }
    for (let i = 0; i < 3; i++) { const row = { s: wrap(850 + i * 1000) }; roll(row); rows.push(row); }

    const obs = [];
    const KINDS = ['cone', 'cone', 'crate', 'crate', 'tires', 'hay'];
    for (let i = 0; i < 30; i++) {
      const os = ((i + G.rand(0.2, 0.8)) * LEN) / 30;
      if (os < 500) continue;
      const q = at(os, G.rand(-150, 150));
      obs.push({ s: os, x: q.x, y: q.y, kind: G.pick(KINDS), dead: false, rot: G.rand(0, TAU) });
    }
    const RC = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#ec4899'];
    const rivals = RC.map((color, i) => ({ s: 420 + i * 760, off: G.rand(-120, 120), offT: G.rand(-120, 120), timer: G.rand(1, 4), sp: G.rand(210, 280),
      kx: 0, ky: 0, kvx: 0, kvy: 0, spin: 0, spinV: 0, hitT: 0, cool: 0, fixT: 0, car: mkCar(color) }));

    G.cam.ax = 0.36; G.cam.ay = 0.5; G.cam.z = 0.76;
    G.cam.x = car.x; G.cam.y = car.y; G.cam.rot = start.ang;

    function smash(o) {
      o.dead = true;
      if (o.kind === 'cone') {
        G.fx.add({ type: 'part', x: o.x, y: o.y, vx: car.vx * 1.1 + G.rand(-120, 120), vy: car.vy * 1.1 + G.rand(-120, 120), w: 20, h: 20, color: '#fb923c', rot: 0, vr: G.rand(-18, 18), max: 1.6, drag: 1.8, grav: 0 });
        G.sfx('bump');
      } else if (o.kind === 'crate') {
        for (let i = 0; i < 7; i++) G.fx.add({ type: 'part', x: o.x, y: o.y, vx: car.vx * 0.6 + G.rand(-260, 260), vy: car.vy * 0.6 + G.rand(-260, 260), w: G.rand(14, 30), h: 7, color: G.pick(['#b45309', '#d97706', '#92400e']), rot: G.rand(0, TAU), vr: G.rand(-14, 14), max: 1.5, drag: 2.4, grav: 0 });
        G.addCoins(2);
        G.fx.text(o.x, o.y, '+2', '#ffd23f', 30);
        G.sfx('thunk'); G.cam.shake = 6; car.v *= 0.92;
      } else if (o.kind === 'tires') {
        for (let i = 0; i < 5; i++) G.fx.add({ type: 'tire', x: o.x + G.rand(-20, 20), y: o.y + G.rand(-20, 20), vx: car.vx * 0.7 + G.rand(-300, 300), vy: car.vy * 0.7 + G.rand(-300, 300), size: 13, color: '#111827', max: 1.4, drag: 2, grav: 0, rot: 0, vr: 0 });
        if (car.v > 250) crash(car, 1, true); else { G.sfx('bump'); G.cam.shake = 6; }
        car.v *= 0.6;
      } else {
        G.fx.burst(o.x, o.y, 22, { type: 'rect', colors: ['#fde68a', '#fbbf24', '#f59e0b'], s0: 80, s1: 340, z0: 3, z1: 7, l0: 0.5, l1: 1.1 });
        G.sfx('splat'); car.v *= 0.82;
      }
    }

    return {
      peek: () => ({ car, rows, s, phase }),
      update(dt) {
        const inp = G.input, cam = G.cam;
        phaseT += dt;
        // steering: point the stick where you want to go (screen-relative)
        const maxV = TOP * (1 - 0.035 * car.dmg) * (offroad ? 0.6 : 1);
        const wantBoost = inp.fire && nitro > 0.02 && phase === 'race';
        if (wantBoost && !boosting) G.sfx('boost');
        boosting = wantBoost;
        let vt = 0;
        if (inp.mag > 0.15) {
          const target = Math.atan2(inp.my, inp.mx) + cam.rot;
          const d = G.angDiff(car.a, target), turn = 3.5 * G.clamp(car.v / 140, 0.4, 1) * dt;
          const da = G.clamp(d, -turn, turn);
          car.a += da; car.steer = G.lerp(car.steer, G.clamp(d, -1, 1), Math.min(1, 10 * dt));
          vt = maxV * inp.mag;
        } else car.steer *= Math.exp(-8 * dt);
        if (boosting) { vt = maxV * 1.55; nitro = Math.max(0, nitro - dt * 0.36); }
        else nitro = Math.min(1, nitro + dt * 0.05);
        if (phase === 'win') vt = maxV * 0.6;
        car.v += G.clamp(vt - car.v, -300 * dt, (boosting ? 900 : 480) * dt);
        const hx = Math.cos(car.a), hy = Math.sin(car.a), grip = Math.min(1, 7 * dt);
        car.vx += (hx * car.v - car.vx) * grip; car.vy += (hy * car.v - car.vy) * grip;
        car.x += car.vx * dt; car.y += car.vy * dt;
        const speed = Math.hypot(car.vx, car.vy);

        // where are we on the track?
        const pr = project(car.x, car.y, seg);
        seg = pr.i; s = pr.s;
        offroad = pr.dd > HW + 6;
        if (pr.dd > WALL) { // tyre wall
          const nx = (car.x - pr.px) / pr.dd, ny = (car.y - pr.py) / pr.dd;
          car.x = pr.px + nx * WALL; car.y = pr.py + ny * WALL;
          const out = car.vx * nx + car.vy * ny;
          if (out > 0) {
            car.vx -= nx * out * 1.5; car.vy -= ny * out * 1.5;
            car.v *= 0.55;
            if (out > 120) crash(car, out > 280 ? 2 : 1, true); else G.sfx('bump');
          }
        }
        if (offroad && speed > 80 && Math.random() < 0.5) G.fx.burst(car.x - hx * 30, car.y - hy * 30, 1, { color: '#a3703a', s0: 20, s1: 90, z0: 3, z1: 6, l0: 0.3, l1: 0.6 });
        if (boosting) G.fx.burst(car.x - hx * 42, car.y - hy * 42, 2, { colors: ['#fde047', '#fb923c', '#ef4444'], angle: car.a + Math.PI, spread: 0.3, s0: 120, s1: 320, z0: 4, z1: 9, l0: 0.15, l1: 0.35 });
        // skid marks
        if (speed > 150 && Math.abs(G.angDiff(Math.atan2(car.vy, car.vx), car.a)) > 0.3) {
          skids.push({ x: car.x - hx * 24, y: car.y - hy * 24, a: car.a });
          if (skids.length > 160) skids.shift();
        }
        // smoke when beaten up
        if (car.dmg >= 3) {
          smokeT -= dt;
          if (smokeT <= 0) {
            smokeT = 0.1;
            G.fx.add({ type: 'smoke', x: car.x + hx * 20, y: car.y + hy * 20, vx: G.rand(-30, 30), vy: G.rand(-30, 30), size: G.rand(8, 14), color: car.dmg >= 5 ? '#374151' : '#9ca3af', max: 0.9, drag: 1, grav: 0, rot: 0, vr: 0 });
            if (car.dmg >= 6) G.fx.burst(car.x + hx * 20, car.y + hy * 20, 1, { colors: ['#fb923c', '#fde047'], s0: 20, s1: 70, z0: 4, z1: 7, l0: 0.2, l1: 0.4 });
          }
        }

        // letter gates
        if (phase === 'race') {
          for (const row of rows) {
            if (!row.used) {
              for (const g of row.g) {
                g.wob *= Math.exp(-4 * dt); g.cool -= dt;
                if (g.cool <= 0 && G.dist(car.x, car.y, g.x, g.y) < 62) {
                  const res = G.spell.hit(g.ch);
                  if (res === 'no') { g.wob = 1; g.cool = 1.2; G.fx.text(g.x + Math.sin(cam.rot) * 80, g.y - Math.cos(cam.rot) * 80, 'oops!', '#fff', 26); }
                  else {
                    row.used = true;
                    G.fx.glitter(g.x, g.y, 34); G.fx.ring(g.x, g.y, '#ffd23f', 110);
                    nitro = Math.min(1, nitro + 0.5);
                    G.addCoins(res === 'done' ? 6 : 2);
                    if (res === 'done') {
                      phase = G.spell.allDone ? 'win' : 'cheer'; phaseT = 0;
                      repair(car);
                      G.fx.confetti(car.x, car.y, 50);
                      G.toast(G.spell.allDone ? 'You win!' : 'Pit stop! Good as new!', '#ffd23f');
                      if (G.spell.allDone) G.sfx('win');
                    } else rows.forEach((r) => { if (r !== row) roll(r); });
                  }
                  break;
                }
              }
            }
            const behind = ahead(row.s, s);
            if (behind > 280 && behind < LEN / 2) { row.s = wrap(s + 2750); roll(row); }
          }
        } else if (phase === 'cheer' && phaseT > 2) {
          phase = 'race';
          G.spell.nextWord();
          rows.forEach((r, i) => { r.s = wrap(s + 800 + i * 1000); roll(r); });
        } else if (phase === 'win') {
          if (Math.random() < 0.3) G.fx.confetti(car.x + G.rand(-300, 300), car.y + G.rand(-200, 200), 6);
          if (phaseT > 2.6) { G.finish(); return; }
        }

        // things to smash
        for (const o of obs) {
          if (o.dead) { const b = ahead(o.s, s); if (b > LEN * 0.3 && b < LEN * 0.7) o.dead = false; continue; }
          if (G.dist(car.x, car.y, o.x, o.y) < 44) smash(o);
        }

        // other racers
        for (const r of rivals) {
          r.cool -= dt; r.hitT -= dt; r.timer -= dt;
          if (r.timer <= 0) { r.timer = G.rand(2, 5); r.offT = G.rand(-135, 135); }
          r.off += (r.offT - r.off) * Math.min(1, dt * 0.8);
          r.s = wrap(r.s + r.sp * (r.hitT > 0 ? 0.35 : 1) * dt);
          r.kvx += -r.kx * 18 * dt; r.kvy += -r.ky * 18 * dt;
          const kd = Math.exp(-4 * dt); r.kvx *= kd; r.kvy *= kd;
          r.kx += r.kvx * dt; r.ky += r.kvy * dt;
          r.spin += r.spinV * dt; r.spinV *= Math.exp(-3 * dt);
          if (r.hitT <= 0) r.spin *= Math.exp(-4 * dt);
          const q = at(r.s, r.off), rc = r.car;
          rc.x = q.x + r.kx; rc.y = q.y + r.ky; rc.a = q.ang + r.spin;
          rc.vx = Math.cos(q.ang) * r.sp; rc.vy = Math.sin(q.ang) * r.sp;
          if (rc.dmg) { r.fixT += dt; if (r.fixT > 9) { repair(rc); r.fixT = 0; } }
          const dx = car.x - rc.x, dy = car.y - rc.y, d = Math.hypot(dx, dy);
          if (d < 60 && d > 0) {
            const nx = dx / d, ny = dy / d;
            car.x += nx * (60 - d); car.y += ny * (60 - d);
            const imp = -((car.vx - rc.vx) * nx + (car.vy - rc.vy) * ny);
            if (imp > 0) {
              car.vx += nx * imp * 0.9; car.vy += ny * imp * 0.9;
              car.v = Math.max(0, car.v - imp * 0.45);
              r.kvx -= nx * imp * 0.9; r.kvy -= ny * imp * 0.9;
              if (r.cool <= 0) {
                if (imp > 150) {
                  crash(car, imp > 330 ? 2 : 1, true);
                  crash(rc, 1, false);
                  r.hitT = 0.9; r.spinV = G.rand(-7, 7); r.fixT = 0; r.cool = 0.6;
                } else { G.sfx('bump'); r.cool = 0.3; }
              }
            }
          }
        }

        // camera rides with the road so "ahead" is always to the right
        const look = at(s + 240, 0);
        cam.rot += G.angDiff(cam.rot, look.ang) * Math.min(1, 2.6 * dt);
        cam.z = G.lerp(cam.z, 0.8 - 0.1 * Math.min(1, speed / 600), Math.min(1, 2 * dt));
        cam.follow(car.x, car.y, dt, 12);
        G.meter = nitro;
      },

      draw(c) {
        const cam = G.cam, R = cam.radius();
        // grass with big soft tiles
        const T = 320;
        for (let i = Math.floor((cam.x - R) / T); i <= Math.floor((cam.x + R) / T); i++)
          for (let j = Math.floor((cam.y - R) / T); j <= Math.floor((cam.y + R) / T); j++) {
            c.fillStyle = (i + j) & 1 ? '#63c24d' : '#5bb946';
            c.fillRect(i * T, j * T, T + 1, T + 1);
          }
        c.lineJoin = 'round'; c.lineCap = 'butt';
        // tyre walls
        c.strokeStyle = '#1f2937'; c.lineWidth = 26; c.setLineDash([24, 8]);
        offsetPath(c, WALL + 16); c.stroke(); offsetPath(c, -WALL - 16); c.stroke();
        c.setLineDash([]);
        // road with red and white kerbs
        offsetPath(c, 0);
        c.strokeStyle = '#fff'; c.lineWidth = HW * 2 + 28; c.stroke();
        c.strokeStyle = '#ef4444'; c.setLineDash([36, 36]); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#5b6170'; c.lineWidth = HW * 2; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.setLineDash([46, 46]); c.stroke(); c.setLineDash([]);
        // start line
        const st = at(0, 0);
        c.save(); c.translate(st.x, st.y); c.rotate(st.ang);
        for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) & 1 ? '#fff' : '#111'; c.fillRect(j * 16 - 16, -HW + i * ((HW * 2) / 12), 16, (HW * 2) / 12); }
        c.restore();
        // skid marks
        c.fillStyle = 'rgba(20,20,20,.28)';
        for (const k of skids) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); c.fillRect(-7, -22, 14, 5); c.fillRect(-7, 17, 14, 5); c.restore(); }
        // obstacles
        for (const o of obs) {
          if (o.dead || !cam.sees(o.x, o.y, 60)) continue;
          c.save(); c.translate(o.x, o.y);
          if (o.kind === 'cone') {
            c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
            c.fillStyle = '#fb923c'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill();
          } else if (o.kind === 'crate') {
            c.rotate(o.rot);
            c.fillStyle = '#d97706'; c.strokeStyle = '#78350f'; c.lineWidth = 4;
            G.rr(c, -24, -24, 48, 48, 5); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(-24, -24); c.lineTo(24, 24); c.moveTo(24, -24); c.lineTo(-24, 24); c.stroke();
          } else if (o.kind === 'tires') {
            c.strokeStyle = '#111827'; c.lineWidth = 9;
            [[-14, -12], [14, -12], [0, 12]].forEach((q) => { c.beginPath(); c.arc(q[0], q[1], 13, 0, TAU); c.stroke(); });
          } else {
            c.rotate(o.rot);
            c.fillStyle = '#fbbf24'; c.strokeStyle = '#b45309'; c.lineWidth = 3;
            G.rr(c, -28, -20, 56, 40, 8); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(-10, -20); c.lineTo(-10, 20); c.moveTo(10, -20); c.lineTo(10, 20); c.stroke();
          }
          c.restore();
        }
        for (const r of rivals) if (cam.sees(r.car.x, r.car.y, 80)) drawCar(c, r.car, null);
        drawCar(c, car, G.prof.avatar);
        // letter gates (letters stay upright while the world turns)
        if (phase === 'race') {
          const need = G.spell.need, hint = G.spell.hint;
          for (const row of rows) {
            if (row.used) continue;
            for (const g of row.g) {
              if (!cam.sees(g.x, g.y, 80)) continue;
              c.save(); c.translate(g.x, g.y); c.rotate(cam.rot);
              c.translate(Math.sin(G.time * 30) * g.wob * 9, 0);
              if (hint && g.ch === need) {
                c.strokeStyle = 'rgba(255,225,80,' + (0.6 + Math.sin(G.time * 7) * 0.35) + ')'; c.lineWidth = 10;
                c.beginPath(); c.arc(0, 0, 66 + Math.sin(G.time * 7) * 5, 0, TAU); c.stroke();
              }
              c.fillStyle = g.wob > 0.3 ? '#fecaca' : '#fff'; c.strokeStyle = '#7c3aed'; c.lineWidth = 8;
              c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill(); c.stroke();
              G.label(c, g.ch, 0, 3, 70, '#1b1147');
              c.restore();
            }
          }
        }
      },

      drawScreen(c) {
        if (phase !== 'race' || !G.spell.hint) return;
        let best = null, bd = Infinity;
        for (const row of rows) {
          if (row.used) continue;
          const d = ahead(s, row.s);
          if (d < bd && d < LEN / 2) { const g = row.g.find((o) => o.ch === G.spell.need); if (g) { bd = d; best = g; } }
        }
        if (best) G.hintArrow(c, best.x, best.y, best.ch);
      },
    };
  }

  G.register({
    id: 'crash', title: 'Crash Dash Racers', land: 'Turbo Town', icon: '🏎️', icon2: '💥',
    colors: ['#3b82f6', '#22d3ee'], bg: '#5bb946',
    controls: { fire: 'boost', aim: false, color: '#f97316' },
    create,
  });
})();
