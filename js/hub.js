/* Menus: who is playing, game shelf, stickers, pause, reward buttons, grown-ups corner. */
(function () {
  'use strict';
  const G = window.G;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const SCREENS = ['profiles', 'menu', 'stickers', 'avatars', 'parent', 'pause', 'reward', 'together', 'join', 'room'];

  // Games still to come, shown as locked cards so the kids can see what is next.
  const SOON = [
    { title: 'Glitter Balloon Pop', land: 'Cloud Kingdom', icon: '🎈', colors: ['#f472b6', '#c084fc'] },
    { title: 'Zombie Dart Dash', land: 'Silly Spooky Town', icon: '🧟', colors: ['#84cc16', '#22c55e'] },
    { title: 'Bridge Builder Canyon', land: 'Rocky Canyon', icon: '🌉', colors: ['#fb923c', '#f43f5e'] },
    { title: 'Monster Truck Smash', land: 'Turbo Town', icon: '🚚', colors: ['#ef4444', '#f59e0b'] },
    { title: 'Space Sparkle Blaster', land: 'Star Land', icon: '🚀', colors: ['#6366f1', '#0ea5e9'] },
    { title: 'Pirate Splash Cannon', land: 'Pirate Island', icon: '⛵', colors: ['#06b6d4', '#3b82f6'] },
    { title: 'Lava Leap', land: 'Volcano Land', icon: '🌋', colors: ['#f97316', '#dc2626'] },
  ];

  function show(name) {
    SCREENS.forEach((s) => $('s-' + s).classList.toggle('on', s === name));
  }
  function click() { G.unlockAudio(); G.sfx('click'); }
  function goFull() {
    try {
      const d = document.documentElement;
      if (!document.fullscreenElement && d.requestFullscreen && window.self === window.top) {
        d.requestFullscreen({ navigationUI: 'hide' }).then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        }).catch(() => {});
      }
    } catch (e) { /* not available: fine */ }
  }

  /* ---------- who is playing ---------- */
  function buildProfiles() {
    const box = $('profiles'); box.innerHTML = '';
    G.data.profiles.forEach((p, i) => {
      const b = el('button', 'pbtn', p.avatar);
      const nm = el('span', 'nm'); nm.textContent = p.name || 'Player ' + (i + 1);
      b.appendChild(nm);
      b.style.background = p.color;
      b.setAttribute('aria-label', p.name || 'Player ' + (i + 1));
      b.onclick = () => { click(); if (p.name) G.say(p.name); G.data.current = i; G.save(); goFull(); buildMenu(); show('menu'); };
      box.appendChild(b);
    });
  }

  /* ---------- game shelf ---------- */
  function buildMenu() {
    const p = G.prof;
    $('menu-me').textContent = p.avatar;
    $('menu-me').style.background = p.color;
    $('menu-coins').textContent = p.coins;
    $('menu-nstick').textContent = p.stickers.length;
    const box = $('cards'); box.innerHTML = '';
    const tg = el('button', 'card together', '<div class="art">👫</div><div class="name"><span class="land">2 or 3 players</span>Play Together</div>');
    tg.onclick = () => { click(); G.say('Play together'); $('t-note').textContent = ''; show('together'); };
    box.appendChild(tg);
    G.order.forEach((id) => {
      const d = G.games[id], st = p.stars[id] || 0;
      const c = el('button', 'card');
      c.style.background = 'linear-gradient(160deg,' + d.colors[0] + ',' + d.colors[1] + ')';
      c.innerHTML = '<div class="stars">' + [1, 2, 3].map((n) => '<span class="' + (n <= st ? 'on' : '') + '">⭐</span>').join('') + '</div>' +
        '<div class="art">' + d.icon + '<small>' + (d.icon2 || '') + '</small></div>' +
        '<div class="name"><span class="land">' + d.land + '</span>' + d.title + '</div>';
      c.onclick = () => { click(); G.say(d.title); show(null); G.startGame(id); };
      box.appendChild(c);
    });
    SOON.forEach((d) => {
      const c = el('button', 'card soon');
      c.style.background = 'linear-gradient(160deg,' + d.colors[0] + ',' + d.colors[1] + ')';
      c.innerHTML = '<div class="lock">🔒</div><div class="art">' + d.icon + '</div>' +
        '<div class="name"><span class="land">' + d.land + '</span>' + d.title + '</div>';
      c.onclick = () => { G.unlockAudio(); G.sfx('bad'); G.say('Coming soon'); };
      box.appendChild(c);
    });
  }
  $('menu-back').onclick = () => { click(); buildProfiles(); show('profiles'); };
  $('menu-stickers').onclick = () => {
    click();
    const g = $('sticker-grid'); g.innerHTML = '';
    const have = G.prof.stickers;
    G.STICKERS.forEach((s) => g.appendChild(el('div', 'cell' + (have.indexOf(s) < 0 ? ' empty' : ''), have.indexOf(s) < 0 ? '?' : s)));
    show('stickers');
  };
  $('menu-me').onclick = () => {
    click();
    const g = $('avatar-grid'); g.innerHTML = '';
    G.AVATARS.forEach((a) => {
      const b = el('button', 'cell' + (a === G.prof.avatar ? ' sel' : ''), a);
      b.onclick = () => { click(); G.prof.avatar = a; G.save(); buildMenu(); show('menu'); };
      g.appendChild(b);
    });
    show('avatars');
  };
  document.querySelectorAll('[data-go]').forEach((b) => {
    b.onclick = () => { click(); const t = b.getAttribute('data-go'); if (t === 'profiles') buildProfiles(); else buildMenu(); show(t); };
  });

  /* ---------- pause + reward ---------- */
  function soundIcon() { $('p-sound').textContent = G.data.sound ? '🔊' : '🔇'; }
  $('p-resume').onclick = () => { click(); G.resume(); };
  function openMenu() { buildMenu(); show('menu'); }
  G.show = show;
  G.openMenu = openMenu;
  // 🏠 during Play Together: the host takes everyone back to the picture room; a friend just leaves.
  $('p-quit').onclick = () => {
    click();
    if (G.team.on && G.team.isHost) return G.team.toLobby();
    if (G.team.on) G.team.leave();
    G.quit(); openMenu();
  };
  $('p-sound').onclick = () => { G.data.sound = !G.data.sound; G.save(); soundIcon(); click(); };
  $('r-again').onclick = () => { click(); if (G.team.on) return G.team.startMatch(G.def.id); show(null); G.startGame(G.def.id); };
  $('r-menu').onclick = () => { click(); if (G.team.on) return G.team.toLobby(); G.quit(); openMenu(); };
  G.ui = {
    pause(on) { soundIcon(); show(on ? 'pause' : null); },
    rewardButtons(on) {
      if (G.state !== 'reward') return;
      $('r-again').style.visibility = G.team.isGuest ? 'hidden' : ''; // only the host starts the next round
      show(on ? 'reward' : null);
    },
  };

  /* ---------- grown-ups corner (press and hold to open) ---------- */
  const hold = $('parent-btn');
  let holdT = 0;
  const endHold = () => { clearTimeout(holdT); hold.classList.remove('holding'); };
  hold.addEventListener('pointerdown', () => {
    hold.classList.add('holding');
    holdT = setTimeout(() => { endHold(); buildParent(); show('parent'); }, 1500);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, endHold));

  function seg(label, opts, value, onPick) {
    const wrap = el('div', 'opt', '<b>' + label + '</b>');
    opts.forEach((o) => {
      const b = el('button', 'seg' + (o[0] === value ? ' on' : ''), o[1]);
      b.onclick = () => { onPick(o[0]); G.save(); buildParent(); };
      wrap.appendChild(b);
    });
    return wrap;
  }
  function buildParent() {
    const box = $('parent-body'); box.innerHTML = '';
    box.appendChild(el('p', '', 'Names and settings save on this device only. Every round mixes it up: first words they can see 👀, then words that flash and hide ⚡, then words they only hear 👂.'));
    G.data.profiles.forEach((p, i) => {
      const row = el('div', 'kid');
      row.appendChild(el('div', 'face', p.avatar));
      const name = el('input');
      name.type = 'text'; name.maxLength = 14; name.value = p.name || ''; name.placeholder = 'Name';
      name.setAttribute('aria-label', 'Name for player ' + (i + 1));
      name.oninput = () => { p.name = name.value.trim(); G.save(); };
      row.appendChild(name);
      row.appendChild(seg('Words', [['short', '3 letters'], ['medium', '4 letters'], ['long', '5+ letters'], ['all', 'All']], p.words, (v) => { p.words = v; }));
      box.appendChild(row);
    });
    box.appendChild(el('p', '', 'Extra spelling words for this week (separate with spaces or commas). ' + window.WORDS.length + ' words are built in.'));
    const ta = el('textarea');
    ta.value = G.data.extra || '';
    ta.placeholder = 'example: jump, went, said';
    ta.oninput = () => { G.data.extra = ta.value; G.save(); };
    box.appendChild(ta);
    box.appendChild(seg('Sound', [[true, 'On'], [false, 'Off']], G.data.sound, (v) => { G.data.sound = v; }));
    const reset = el('button', 'danger', 'Erase all coins, stickers and settings');
    let armed = false;
    reset.onclick = () => {
      if (!armed) { armed = true; reset.textContent = 'Tap again to erase everything'; return; }
      G.resetData(); buildParent();
    };
    box.appendChild(el('p', '', ''));
    box.appendChild(reset);
  }

  buildProfiles();
  show('profiles');

  // Offline support when served from a real web address.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.self === window.top) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
