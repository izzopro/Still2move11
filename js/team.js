/* Play Together: up to 3 devices in one game.
   The host device (seat 0) runs the shared world: monsters, crates, chests, rival cars.
   Every device drives its own kid or car and spells its own word, so steering never lags
   and each child only ever sees their own letters.

   A game is multiplayer-ready when create(init) returns, besides update/draw:
     init()               host: the world layout friends need to build the same place
     myState()            this player's position and look, shared with friends (d: true when finished)
     world() / apply(w)   host: moving shared things / friends: take them in
     hostEvent(e, seat)   host only: a player did something to the shared world
     event(e)             everyone: something happened that all should see
   Shared changes always go through G.team.toHost / G.team.toAll, so playing alone uses the same path. */
(function () {
  'use strict';
  const G = window.G;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  const PICS = ['🦊', '🐸', '🚀', '🍕', '⭐', '🌈', '🐙', '🍦', '🎈', '🦖', '⚽', '🍓'];
  const PIC_NAMES = ['fox', 'frog', 'rocket', 'pizza', 'star', 'rainbow', 'octopus', 'ice cream', 'balloon', 'dinosaur', 'ball', 'strawberry'];
  const RATE = 1 / 15; // messages per second each way: smooth, and easy on the free server plan
  const now = () => performance.now() / 1000;

  let role = null, seat = 0, code = null, up = false, trouble = false;
  let roster = {}, states = {}, places = {}, nPlaced = 0;
  let match = null; // { id, game }
  let hostGone = false, hostPaused = false, lastWorld = 0, acc = 0, doneFor = 0, overSent = false, helloT = 0, wake = null;

  const T = (G.team = {
    PICS,
    get on() { return role !== null; },
    get isHost() { return role !== 'guest'; },
    get isGuest() { return role === 'guest'; },
    get seat() { return seat; },
    get code() { return code; },
    get playing() { return role !== null && match !== null && G.state === 'play'; },
    /* how this child looks in the game (two kids never get the same animal or colour) */
    me() { const r = role !== null && roster[seat]; return r ? { avatar: r.avatar, color: r.color } : G.prof; },
    count() { return role === null ? 1 : Object.keys(roster).filter((k) => roster[k].online).length || 1; },
    /* the other children who are here right now, each with their latest shared state */
    friends() {
      const out = [];
      if (!T.playing) return out;
      const t = now();
      for (const k in roster) {
        const n = +k, st = states[k];
        if (n !== seat && roster[k].online && st && t - st.at < 4) out.push({ seat: n, avatar: roster[k].avatar, color: roster[k].color, s: st.s, age: t - st.at, at: st.at });
      }
      return out;
    },
    place(n) { return places[n == null ? seat : n] || 0; },
    toHost(e) {
      if (T.isHost) { if (G.inst && G.inst.hostEvent) G.inst.hostEvent(e, seat); }
      else if (match) G.net.send({ t: 'h', m: match.id, e });
    },
    toAll(e) {
      if (role === 'host' && match) G.net.send({ t: 'e', m: match.id, e });
      if (G.inst && G.inst.event) G.inst.event(e);
    },
    frozen() { return T.waitingFor() !== null; },
    waitingFor() {
      if (role !== 'guest' || !match) return null;
      if (!up) return '📡';
      if (hostGone) return '📡';
      if (hostPaused) return '⏸️';
      if (now() - lastWorld > 2.5) return '⏳';
      return null;
    },
    frame(dt) {
      if (!T.playing || !G.inst) return;
      acc += dt;
      if (role === 'host') hostCheckDone(dt);
      if (G.state !== 'play' || acc < RATE) return;
      acc = acc > RATE * 2 ? 0 : acc - RATE;
      if (role === 'host') sendWorld(G.paused || G.view.portrait);
      else G.net.send({ t: 's', m: match.id, s: G.inst.myState() });
    },
    /* the host pausing (or the iPad being put down) freezes everyone, so say so at once */
    paused() { if (role === 'host' && T.playing && G.inst) sendWorld(true); },
    draw(c) { if (role !== null && G.state === 'play') drawTeam(c); },
    /* little pointers at the screen edge so children can find each other */
    arrows(c, list) {
      const u = G.view.u, m = u * 0.55, top = G.layout().top + u * 1.15;
      for (const f of list) {
        const s = G.toScreen(f.x, f.y);
        if (s.x > 0 && s.x < G.view.w && s.y > 0 && s.y < G.view.h) continue;
        const x = G.clamp(s.x, m, G.view.w - m), y = G.clamp(s.y, top, G.view.h - m);
        c.globalAlpha = 0.9; c.fillStyle = f.color; c.strokeStyle = '#fff'; c.lineWidth = 3;
        c.beginPath(); c.arc(x, y, u * 0.36, 0, G.TAU); c.fill(); c.stroke();
        G.emoji(c, f.avatar, x, y, u * 0.46);
        c.globalAlpha = 1;
      }
    },
    /* a name-free tag over a friend: their colour under their feet */
    ring(c, x, y, color, r) {
      c.strokeStyle = color; c.lineWidth = 5; c.globalAlpha = 0.85;
      c.beginPath(); c.ellipse(x, y, r, r * 0.45, 0, 0, G.TAU); c.stroke(); c.globalAlpha = 1;
    },
    host, join, leave, startMatch, toLobby, showRoom,
    peek: () => ({ role, seat, code, up, roster, states, places, match, waiting: T.waitingFor() }),
  });

  /* ---------------- host ---------------- */
  function host() {
    reset('host');
    const three = G.shuffle(PICS.map((_, i) => i)).slice(0, 3);
    code = three;
    const mine = G.prof;
    roster = { 0: { avatar: mine.avatar, color: mine.color, online: true } };
    showRoom();
    G.net.join(three.join('-'), 'host', {
      up(w) {
        up = true; trouble = false;
        for (const k in roster) if (+k !== 0 && w.peers.indexOf(+k) < 0) roster[k].online = false;
        tellRoster(); renderRoom();
      },
      down() { up = false; renderRoom(); },
      trouble() { trouble = true; renderRoom(); },
      error(why) { if (why === 'taken') host(); else fail(why); },
      msg: hostMsg,
    });
  }
  function hostMsg(m) {
    const from = m.from;
    if (m.t === 'leave') {
      if (roster[m.seat]) { roster[m.seat].online = false; delete states[m.seat]; tellRoster(); renderRoom(); }
    } else if (m.t === 'hello' && (from === 1 || from === 2)) {
      const fresh = !roster[from] || !roster[from].online;
      roster[from] = Object.assign(uniqueLook(from, m), { online: true });
      tellRoster(); renderRoom();
      if (fresh) { G.sfx('coin'); if (T.playing) G.toast(roster[from].avatar + ' joined!', '#ffd23f'); }
      if (match && G.state === 'play' && G.inst) G.net.send({ t: 'start', to: from, m: match.id, g: match.game, init: G.inst.init() });
      else if (match && G.state === 'reward') G.net.send({ t: 'finish', to: from, m: match.id });
    } else if (m.t === 's' && match && m.m === match.id) {
      states[from] = { s: m.s, at: now() };
    } else if (m.t === 'h' && match && m.m === match.id && T.playing && G.inst && G.inst.hostEvent) {
      G.inst.hostEvent(m.e, from);
    }
  }
  function uniqueLook(n, want) {
    const others = Object.keys(roster).filter((k) => +k !== n).map((k) => roster[k]);
    const used = (key, v) => others.some((o) => o[key] === v);
    let avatar = G.AVATARS.indexOf(want.avatar) >= 0 ? want.avatar : G.AVATARS[0];
    let color = G.COLORS.indexOf(want.color) >= 0 ? want.color : G.COLORS[0];
    if (used('avatar', avatar)) avatar = G.AVATARS.find((a) => !used('avatar', a));
    if (used('color', color)) color = G.COLORS.find((a) => !used('color', a));
    return { avatar, color };
  }
  function tellRoster() { if (role === 'host') G.net.send({ t: 'roster', r: roster }); }
  function sendWorld(paused) {
    const p = {};
    for (const k in states) if (roster[k] && roster[k].online) p[k] = states[k].s;
    p[0] = G.inst.myState();
    G.net.send({ t: 'w', m: match.id, w: G.inst.world(), p, pl: places, z: !!paused });
  }
  /* The round ends for everyone together, once every child who is still here has finished. */
  function hostCheckDone(dt) {
    if (overSent || !G.inst || G.paused || G.view.portrait) return;
    const t = now();
    const here = [{ seat: 0, s: G.inst.myState() }];
    for (const k in roster) if (+k !== 0 && roster[k].online && states[k] && t - states[k].at < 8) here.push({ seat: +k, s: states[k].s });
    for (const h of here) if (h.s.d && !places[h.seat]) places[h.seat] = ++nPlaced;
    const all = here.every((h) => h.s.d) && (!G.inst.canEnd || G.inst.canEnd());
    doneFor = all ? doneFor + dt : 0;
    if (doneFor > 3) {
      overSent = true;
      sendWorld(false);
      G.net.send({ t: 'finish', m: match.id });
      G.finish();
    }
  }
  function startMatch(game) {
    if (role !== 'host') return;
    match = { id: 1 + Math.floor(Math.random() * 1e9), game };
    states = {}; places = {}; nPlaced = 0; doneFor = 0; overSent = false; acc = 0;
    showScreen(null);
    G.startGame(game);
    G.net.send({ t: 'start', m: match.id, g: game, init: G.inst.init() });
  }
  function toLobby() {
    if (role === 'host') { G.net.send({ t: 'lobby' }); match = null; }
    G.quit();
    showRoom();
  }

  /* ---------------- friends who join ---------------- */
  function join(three) {
    reset('guest');
    code = three;
    seat = -1;
    G.net.join(three.join('-'), 'guest', {
      up(w) { up = true; trouble = false; seat = w.seat; hostGone = w.peers.indexOf(0) < 0; hello(); showRoomUnlessPlaying(); },
      down() { up = false; renderRoom(); },
      trouble() { trouble = true; if (seat < 0) joinFailed('net'); else renderRoom(); },
      error(why) { if (seat < 0) joinFailed(why); else fail(why); },
      msg: guestMsg,
    });
  }
  function hello() { helloT = now(); G.net.send({ t: 'hello', avatar: G.prof.avatar, color: G.prof.color }); }
  function guestMsg(m) {
    if (m.t === 'host') { hostGone = !m.on; if (m.on) hello(); renderRoom(); }
    else if (m.t === 'roster') { roster = m.r; hostGone = false; renderRoom(); }
    else if (m.t === 'start') {
      hostGone = false; hostPaused = false; lastWorld = now();
      if (match && match.id === m.m && G.state !== 'menu') return; // already in it
      if (!G.games[m.g]) return;
      match = { id: m.m, game: m.g };
      states = {}; places = {}; acc = 0;
      showScreen(null);
      G.say(G.games[m.g].title);
      G.startGame(m.g, m.init);
    } else if (m.t === 'w') {
      if (!match || m.m !== match.id || G.state !== 'play') return;
      const t = now();
      lastWorld = t; hostPaused = m.z; hostGone = false;
      places = m.pl || {};
      for (const k in m.p) if (+k !== seat) states[k] = { s: m.p[k], at: t };
      for (const k in states) if (!(k in m.p)) delete states[k];
      if (G.inst && m.w) G.inst.apply(m.w);
    } else if (m.t === 'e') {
      if (match && m.m === match.id && G.state === 'play' && G.inst && G.inst.event) G.inst.event(m.e);
    } else if (m.t === 'finish') {
      if (match && m.m === match.id && G.state === 'play') G.finish();
    } else if (m.t === 'lobby') {
      match = null;
      if (G.state === 'play') { G.quit(); showRoom(); }
    }
  }
  function showRoomUnlessPlaying() { if (G.state === 'menu') showRoom(); }

  /* ---------------- leaving ---------------- */
  function reset(r) {
    G.net.leave();
    role = r; seat = 0; up = false; trouble = false; roster = {}; states = {}; places = {}; match = null;
    hostGone = false; hostPaused = false;
    keepAwake();
  }
  function leave() {
    G.net.leave();
    role = null; seat = 0; code = null; roster = {}; states = {}; match = null; up = false;
    if (wake) { wake.release().catch(() => {}); wake = null; }
  }
  function fail(why) {
    leave();
    if (G.state !== 'menu') G.quit();
    showJoin();
    joinNote(why);
  }
  function keepAwake() {
    try {
      if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then((w) => { if (role) wake = w; else w.release(); }).catch(() => {});
    } catch (e) { /* not available: fine */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && role) keepAwake(); });
  setInterval(() => { if (role === 'guest' && up && !roster[seat] && now() - helloT > 2.5) hello(); }, 1000);

  /* ---------------- in-game extras ---------------- */
  function drawTeam(c) {
    const u = G.view.u, s = G.view.safe;
    // who is here, and how far each one is, in one small row under the pause button
    const list = Object.keys(roster).filter((k) => roster[k].online).map(Number);
    let x = s.l + 8;
    const y = s.t + 1.28 * u, h = u * 0.56, w = u * 1.55;
    for (const n of list) {
      const st = n === seat ? (G.inst && G.inst.myState()) : states[n] && states[n].s;
      c.fillStyle = 'rgba(15,15,45,.45)'; G.rr(c, x, y, w, h, h / 2); c.fill();
      c.fillStyle = roster[n].color; c.beginPath(); c.arc(x + h / 2, y + h / 2, h * 0.48, 0, G.TAU); c.fill();
      G.emoji(c, roster[n].avatar, x + h / 2, y + h / 2, h * 0.62);
      if (places[n] && G.def.race) G.emoji(c, ['🥇', '🥈', '🥉'][places[n] - 1] || '🏆', x + w - h * 0.7, y + h / 2, h * 0.72);
      else if (st && st.d) G.emoji(c, '✅', x + w - h * 0.7, y + h / 2, h * 0.62);
      else G.label(c, (st ? st.n : 0) + '/6', x + w - h * 0.75, y + h / 2 + 1, h * 0.58, '#fff');
      x += w + 6;
    }
    if (role === 'host' && !up) G.emoji(c, '📡', x + u * 0.3, y + h / 2, u * 0.5 * (1 + Math.sin(now() * 6) * 0.15));
    const wait = T.waitingFor();
    if (wait) {
      c.fillStyle = 'rgba(15,10,50,.6)'; c.fillRect(0, G.layout().top, G.view.w, G.view.h);
      G.emoji(c, wait, G.view.w / 2, G.view.h * 0.47, u * 1.8 * (1 + Math.sin(now() * 4) * 0.08));
      G.label(c, wait === '⏸️' ? 'Paused' : 'Hang on...', G.view.w / 2, G.view.h * 0.47 + u * 1.8, u * 0.55, '#fff', 'rgba(0,0,0,.5)');
    }
  }

  /* ---------------- screens ---------------- */
  function showScreen(n) { G.show(n); }
  function click() { G.unlockAudio(); G.sfx('click'); }

  function showRoom() { showScreen('room'); renderRoom(); }
  function renderRoom() {
    if (role === null || !code) return;
    const box = $('room-code'); box.innerHTML = '';
    code.forEach((i) => box.appendChild(el('div', 'pic', PICS[i])));
    const who = $('room-who'); who.innerHTML = '';
    [0, 1, 2].forEach((n) => {
      const r = roster[n];
      const f = el('div', 'friend' + (r && r.online ? '' : ' empty'), r && r.online ? r.avatar : '?');
      if (r && r.online) f.style.background = r.color;
      if (n === seat) f.classList.add('me');
      who.appendChild(f);
    });
    let note;
    if (!up) note = trouble ? '📡 No connection. Check the Wi-Fi.' : '📡 Connecting...';
    else if (role === 'host') note = T.count() < 2 ? 'Friends: tap Join, then these 3 pictures' : 'Pick a game!';
    else note = hostGone ? '📡 Waiting for the other iPad...' : '⏳ Waiting for a game to start...';
    $('room-note').textContent = note;
    const games = $('room-games'); games.innerHTML = '';
    if (role !== 'host') return;
    G.order.forEach((id) => {
      const d = G.games[id];
      const b = el('button', 'room-game', '<span>' + d.icon + '</span>' + d.title);
      b.style.background = 'linear-gradient(160deg,' + d.colors[0] + ',' + d.colors[1] + ')';
      b.disabled = !up || T.count() < 2;
      b.onclick = () => { click(); G.say(d.title); startMatch(id); };
      games.appendChild(b);
    });
  }

  let picked = [], joining = false;
  function showJoin() { picked = []; joining = false; $('join-note').textContent = 'Tap the 3 pictures from the other iPad'; renderSlots(); showScreen('join'); }
  function renderSlots() {
    const box = $('join-slots'); box.innerHTML = '';
    [0, 1, 2].forEach((i) => box.appendChild(el('div', 'pic' + (picked[i] == null ? ' empty' : ''), picked[i] == null ? '' : PICS[picked[i]])));
  }
  function joinNote(why) {
    const text = {
      nohost: 'No game with those pictures. Try again!',
      full: 'That game is full (3 players).',
      version: 'Close the game on both iPads and open it again.',
      net: '📡 No connection. Check the Wi-Fi.',
    }[why] || 'That did not work. Try again!';
    $('join-note').textContent = text;
    G.sfx('bad'); G.say(text.replace('📡 ', ''));
  }
  function joinFailed(why) { leave(); picked = []; joining = false; renderSlots(); joinNote(why); }

  PICS.forEach((p, i) => {
    const b = el('button', 'pic', p);
    b.setAttribute('aria-label', PIC_NAMES[i]);
    b.onclick = () => {
      if (joining || picked.length >= 3) return;
      click(); G.say(PIC_NAMES[i]);
      picked.push(i); renderSlots();
      if (picked.length === 3) { joining = true; $('join-note').textContent = '📡 Looking...'; join(picked.slice()); }
    };
    $('join-grid').appendChild(b);
  });
  $('join-erase').onclick = () => { click(); if (joining) leave(); joining = false; picked.pop(); renderSlots(); $('join-note').textContent = 'Tap the 3 pictures from the other iPad'; };
  $('t-host').onclick = () => { click(); if (!G.net.ready) return notReady(); G.say('Play together'); host(); };
  $('t-join').onclick = () => { click(); if (!G.net.ready) return notReady(); G.say('Join'); showJoin(); };
  function notReady() { $('t-note').textContent = 'Play Together is not set up here yet.'; G.say('Not ready yet'); }
  $('t-back').onclick = () => { click(); G.openMenu(); };
  $('join-back').onclick = () => { click(); leave(); showScreen('together'); };
  $('room-back').onclick = () => { click(); if (role === 'host') G.net.send({ t: 'lobby' }); leave(); G.openMenu(); };
})();
