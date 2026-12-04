/* The line to our own room server. It keeps itself connected: if an iPad sleeps or the
   Wi-Fi blinks, it quietly dials back into the same room and the same seat. */
(function () {
  'use strict';
  const G = window.G;
  const VERSION = '1'; // bump when the messages change, so two different app versions never mix
  const LIVE_SERVER = 'wss://speller-rooms.izzopro.workers.dev'; // our own room server (server/worker.js)
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const SERVER = local ? 'ws://' + location.hostname + ':8799' : LIVE_SERVER;

  function deviceId() {
    const make = () => Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    try {
      let id = sessionStorage.getItem('speller.device');
      if (!id) { id = make(); sessionStorage.setItem('speller.device', id); }
      return id;
    } catch (e) { return make(); }
  }
  const ID = deviceId();

  let ws = null, room = null, retryT = 0, pingT = 0, heard = 0, tries = 0;

  function open() {
    clearTimeout(retryT);
    if (!room) return;
    const me = room;
    let sock;
    try {
      sock = new WebSocket(SERVER + '/room/' + me.code + '?role=' + me.role + '&v=' + VERSION + '&id=' + ID);
    } catch (e) { again(); return; }
    ws = sock;
    heard = Date.now();
    sock.onmessage = (e) => {
      if (sock !== ws || room !== me) return;
      heard = Date.now();
      if (e.data === 'pong') return;
      let m;
      try { m = JSON.parse(e.data); } catch (err) { return; }
      if (m.t === 'err') { net.leave(); me.on.error(m.why); return; }
      if (m.t === 'welcome') { tries = 0; net.up = true; me.seat = m.seat; me.on.up(m); return; }
      me.on.msg(m);
    };
    sock.onclose = () => { if (sock === ws && room === me) { ws = null; again(); } };
    sock.onerror = () => { /* onclose follows */ };
  }
  function again() {
    const was = net.up;
    net.up = false;
    if (!room) return;
    tries++;
    if (was) room.on.down();
    if (tries === 6) room.on.trouble();
    clearTimeout(retryT);
    retryT = setTimeout(open, Math.min(3000, 300 * tries));
  }
  function redial() {
    if (ws) { const s = ws; ws = null; try { s.close(); } catch (e) { /* ignore */ } }
    again();
  }
  function beat() {
    if (!room || !ws) return;
    // an open line answers pings; a silent one is dead even if it still looks open
    if (Date.now() - heard > (ws.readyState === 1 ? 9000 : 7000)) { redial(); return; }
    if (ws.readyState === 1) ws.send('ping');
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && room) { heard = Math.min(heard, Date.now() - 6000); if (ws && ws.readyState === 1) ws.send('ping'); else open(); }
  });

  const net = (G.net = {
    up: false,
    /* only the real web address (or a test on this computer) may use the room server */
    get ready() { return !!SERVER && (local || location.hostname === 'izzopro.github.io') && typeof WebSocket !== 'undefined'; },
    /* on: { up(welcome), msg(m), down(), trouble(), error(why) } */
    join(code, role, on) {
      net.leave();
      room = { code, role, on, seat: role === 'host' ? 0 : null };
      tries = 0;
      pingT = setInterval(beat, 2500);
      open();
    },
    send(m) {
      if (ws && ws.readyState === 1 && net.up && ws.bufferedAmount < 65536) ws.send(JSON.stringify(m));
    },
    leave() {
      room = null; net.up = false;
      clearTimeout(retryT); clearInterval(pingT);
      if (ws) { const s = ws; ws = null; try { s.close(1000); } catch (e) { /* ignore */ } }
    },
    /* for tests: yank the cable */
    cut() { if (ws) ws.close(); },
  });
})();
