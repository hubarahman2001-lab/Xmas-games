/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
window.KIT_LOBBY_SONG = 'silent'; // lobby music = this game's own carol
// Christmas Bingo (big screen): a gumball machine drops one of 36 Christmas characters at a time.
// Each phone has its own 5x5 card (25 of the 36, no free square). The host checks every BINGO call.
(() => {
  const { SFX, MUSIC, esc } = KIT, $ = id => document.getElementById(id), N = CHARS.length, AUTO = 10;   // AUTO = seconds between balls
  const BALL = ['#c8243b', '#1f7a56', '#d9a02a', '#2f7fd0', '#8a4fc4', '#e4682a'];
  const LINES = []; for (let i = 0; i < 5; i++) { LINES.push([0, 1, 2, 3, 4].map(j => i * 5 + j), [0, 1, 2, 3, 4].map(j => j * 5 + i)); } LINES.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  const players = new Map(), winners = []; let net, round = 1, deal = 1, state = 'lobby', order = [], called = [], timer = 0, paused = false;

  // decoration: swaying holly, gentle snow, sleigh for each win
  $('holly').innerHTML = Array.from({ length: 20 }, (_, i) => `<g transform="translate(${i * 84 + 30} ${18 + (i % 2) * 8})"><g class="sw" style="animation-delay:${-i * .37}s"><path d="M0 10C-18 -6-34 4-40 14c8-2 10 6 18 2-2 8 6 8 8 14C-6 24 0 18 0 10z" fill="#1f5a43"/><path d="M0 10c18-16 34-6 40 4-8-2-10 6-18 2 2 8-6 8-8 14C6 24 0 18 0 10z" fill="#2a7457"/><circle cx="-4" cy="12" r="6" fill="#c8243b"/><circle cx="5" cy="14" r="6" fill="#e03a52"/><circle cx="0" cy="5" r="6" fill="#c8243b"/></g></g>`).join('');
  $('sleigh').innerHTML = `<g fill="#e0a73a" opacity=".85">${Array.from({ length: 10 }, (_, i) => `<circle cx="${8 + i * 12}" cy="${62 + (i % 3) * 4}" r="${1.5 + i * .15}"/>`).join('')}</g><path d="M120 54h70l8-18h14l-6 30c-2 10-10 16-20 16h-62c-8 0-14-6-12-14z" fill="#c8243b"/><path d="M114 90h96c10 0 14-8 12-14" stroke="#e0a73a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="150" cy="40" r="11" fill="#c8243b"/><circle cx="150" cy="34" r="7" fill="#ffdcc0"/><path d="M142 30q8-14 18-2" fill="#c8243b"/><circle cx="162" cy="27" r="3" fill="#fff"/><path d="M142 40q8 8 16 0" fill="#fff"/><rect x="164" y="40" width="16" height="14" fill="#1f5a43"/><path d="M212 58h40" stroke="#5a3520" stroke-width="2"/>` +
    [260, 314].map(x => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="56" rx="22" ry="10" fill="#8a5a39"/><path d="M14 50q6-12 10-14l6 4q-4 8-10 14z" fill="#8a5a39"/><ellipse cx="28" cy="36" rx="8" ry="6" fill="#a86a43"/><circle cx="35" cy="37" r="${x > 280 ? 3 : 2}" fill="${x > 280 ? '#ff3b4f' : '#2b1d1a'}"/><path d="M24 30l-4-12m2 6-6-2m10-2 2-12m-1 6 6-3" stroke="#5a3520" stroke-width="2"/><path d="M-12 64l-6 12M-4 64l2 12M8 64l8 10M14 62l2 14" stroke="#7d4d30" stroke-width="3" stroke-linecap="round"/></g>`).join('');
  (() => { const c = $('snow'), g = c.getContext('2d'), F = Array.from({ length: 80 }, () => [Math.random(), Math.random(), .4 + Math.random() * 1.6, Math.random() * 6]);
    (function f(t) { const d = devicePixelRatio || 1; if (c.width !== innerWidth * d || c.height !== innerHeight * d) { c.width = innerWidth * d; c.height = innerHeight * d; } g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#9fbcd8';
      F.forEach(p => { p[1] = (p[1] + p[2] * .0006) % 1.02; g.globalAlpha = .5 + p[2] * .25; g.beginPath(); g.arc((p[0] + Math.sin(t / 1400 + p[3]) * .01) * c.width, p[1] * c.height, p[2] * 2.2 * d, 0, 7); g.fill(); });
      g.globalAlpha = 1; requestAnimationFrame(f); })(0); })();

  // the gumball globe: tumbling balls drawn on a canvas inside the glass
  const gc = $('globe'), gg = gc.getContext('2d'); let mix = 0;
  const balls = Array.from({ length: 34 }, (_, i) => ({ x: 150 + (Math.random() - .5) * 120, y: 180 + Math.random() * 60, vx: 0, vy: 0, c: BALL[i % BALL.length], r: 15 }));
  (function tumble() {
    const r = gc.getBoundingClientRect(), d = devicePixelRatio || 1; const cw = Math.round(r.width * d), ch = Math.round(r.height * d); if (gc.width !== cw || gc.height !== ch) { gc.width = cw; gc.height = ch; }   // check both sides: a 300px-wide box kept the default 300x150 canvas and stretched it
    const s = Math.min(gc.width / 300, gc.height / 430); gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, gc.width, gc.height); gg.setTransform(s, 0, 0, s, (gc.width - 300 * s) / 2, (gc.height - 430 * s) / 2); mix = Math.max(0, mix - 1 / 60);   // same fit and centring as the machine picture, so the balls stay inside the glass on any screen
    balls.forEach(b => { b.vy += .35; if (mix) { b.vx += (Math.random() - .5) * 3.2; b.vy -= Math.random() * 1.6; } b.vx *= .985; b.x += b.vx; b.y += b.vy;
      const dx = b.x - 150, dy = b.y - 145, dist = Math.hypot(dx, dy), max = 112 - b.r; if (dist > max) { const nx = dx / dist, ny = dy / dist, dot = b.vx * nx + b.vy * ny; b.x = 150 + nx * max; b.y = 145 + ny * max; b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; } });
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1, o = a.r + b.r - dd; if (o > 0) { const nx = dx / dd * o / 2, ny = dy / dd * o / 2; a.x -= nx; a.y -= ny; b.x += nx; b.y += ny; } }
    balls.forEach(b => { const q = gg.createRadialGradient(b.x - 5, b.y - 6, 1, b.x, b.y, b.r); q.addColorStop(0, '#ffffff'); q.addColorStop(.25, b.c); q.addColorStop(1, '#00000066'); gg.fillStyle = q; gg.beginPath(); gg.arc(b.x, b.y, b.r, 0, 7); gg.fill(); });
    requestAnimationFrame(tumble);
  })();

  // ---------- players + cards ----------
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const card = () => shuffle([...Array(N).keys()]).slice(0, 25);
  const valid = p => p.card.reduce((m, id, i) => ((p.m >>> i) & 1) && called.includes(id) ? m | (1 << i) : m, 0);
  const missing = m => Math.min(...LINES.map(l => l.filter(i => !((m >>> i) & 1)).length));
  const send = (p, m) => p.conn && net.send(p.conn, m);
  function give(p) { p.card = card(); p.m = 0; p.frozen = 0; send(p, { t: 'card', card: p.card, round, deal, m: 0, called, fresh: true }); }
  // a phone that dropped and came back: same card, same marks, same round
  function resync(p) { send(p, { t: 'card', card: p.card, round, deal, m: p.m >>> 0, called, fresh: false, won: winners.some(w => w.id === p.id && w.r === round) }); }
  function render() {
    $('count').textContent = players.size + ' joined'; $('go').disabled = !players.size || state !== 'lobby';
    $('called').innerHTML = CHARS.map(c => `<i class="${called.includes(c.id) ? 'on' : ''} ${called[called.length - 1] === c.id ? 'last' : ''}" title="${c.name}">${c.svg}</i>`).join('');
    $('ncalled').textContent = called.length + ' / ' + N;
    const near = [...players.values()].filter(p => !winners.some(w => w.id === p.id && w.r === round) && (round === 1 ? missing(valid(p)) === 1 : 25 - valid(p).toString(2).replace(/0/g, '').length === 1));
    $('near').innerHTML = near.length ? near.slice(0, 14).map(p => `<span class="chip">${esc(p.name)}</span>`).join('') : '<p>Nobody yet.</p>';
    $('winners').innerHTML = winners.map(w => `<span class="win"><em>${w.r === 1 ? 'LINE' : 'FULL CARD'}</em>${esc(w.name)}</span>`).join('');
  }
  let rT = 0; const soon = () => { clearTimeout(rT); rT = setTimeout(render, 200); };
  net = NET.host({
    nameOf: id => (players.get(id) || {}).name,   // so the big screen can say who is reconnecting
    ready: code => { KIT.showJoin($('qr'), $('code'), $('link'), 'phone.html', code); KIT.lobby.open($('net')); },
    error: e => { $('net').textContent = 'Could not open a room (' + e.type + '). Check the internet and reload.'; },
    data: (conn, d) => {
      let p = players.get(conn.peer);
      if (d.t === 'name' && p) return resync(p);
      if (d.t === 'name' && !p) { if (players.size >= 50) return net.send(conn, { t: 'full' }); p = { id: conn.peer, conn, name: String(d.name || 'Guest').slice(0, 14), m: 0 }; players.set(conn.peer, p); give(p); SFX.play('join'); KIT.lobby.set(players.size, p.name); render(); return; }
      if (!p || d.deal !== deal) return;
      if (d.t === 'in') { p.m = d.m >>> 0; soon(); }
      if (d.t === 'bingo') claim(p, d.m >>> 0);
    },
    leave: conn => { players.delete(conn.peer); render(); KIT.lobby.set(players.size); },
  });

  // ---------- calling ----------
  function setStatus(t, call) { const s = $('status'); s.textContent = t; s.classList.toggle('call', !!call); if (call) { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; } }
  function drop() {
    if (!order.length) { setStatus('All 36 dropped!'); return stopAuto(); }
    const id = order.pop(), ch = CHARS[id]; mix = 1.1; SFX.play('tick'); $('machine').classList.remove('crank'); void $('machine').offsetWidth; $('machine').classList.add('crank'); setStatus('Mixing...');
    setTimeout(() => {
      called.push(id); net.all({ t: 'called', id }); const b = $('ball'); b.style.setProperty('--bc', BALL[id % BALL.length]); b.querySelector('.in').innerHTML = ch.svg;
      b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); SFX.play('gold'); setStatus(ch.name + '!', true); render();
    }, 1100);
  }
  // Balls come out on their own: one every AUTO seconds, with a countdown on screen. Pause stops it, "Next ball" drops one now.
  let left = AUTO;
  const showAuto = () => { $('auto').textContent = state !== 'play' || !order.length ? '' : paused || $('shout').classList.contains('on') ? 'Paused' : 'Next ball in ' + left + 's'; };
  const stopAuto = () => { clearInterval(timer); showAuto(); };
  const startAuto = () => { clearInterval(timer); left = AUTO; showAuto();
    timer = setInterval(() => { if (!paused && !$('shout').classList.contains('on') && --left <= 0) { left = AUTO; drop(); } showAuto(); }, 1000); };
  $('go').onclick = () => { KIT.lobby.close(); state = 'play'; SFX.unlock(); MUSIC.file('full-house-by-the-tree'); KIT.track('bingo-game'); ['pause', 'next'].forEach(id => $(id).disabled = false); render(); drop(); startAuto(); };
  $('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; setStatus(paused ? 'Paused' : 'Back on!'); if (!paused) left = AUTO; showAuto(); };
  $('next').onclick = () => { drop(); startAuto(); };

  // ---------- BINGO calls ----------
  function claim(p, m) {
    if (Date.now() < (p.frozen || 0)) return send(p, { t: 'frozen', s: Math.ceil((p.frozen - Date.now()) / 1000) });
    p.m = m; const v = valid(p), bad = p.card.some((id, i) => ((m >>> i) & 1) && !called.includes(id));
    const ok = !bad && (round === 1 ? missing(v) === 0 : v === 0x1ffffff) && !winners.some(w => w.id === p.id && w.r === round);
    if (!ok) { p.frozen = Date.now() + 15000; send(p, { t: 'nope', s: 15 }); SFX.play('coal'); setStatus(p.name + ' called too soon!'); return; }
    winners.push({ id: p.id, name: p.name, r: round }); SFX.play('win'); render(); paused = true; KIT.confetti(['#c8243b', '#1f5a43', '#e0a73a', '#fff']);
    $('shoutName').textContent = p.name + (round === 1 ? ' got a line!' : ' filled the card!'); $('shoutOk').textContent = round === 1 ? 'Go for the full card' : 'New game, new cards'; $('shout').classList.add('on');
    const sl = $('sleigh'); sl.classList.remove('fly'); void sl.getBoundingClientRect(); sl.classList.add('fly');
    send(p, { t: 'won', round }); net.all({ t: 'winner', name: p.name, round });
  }
  function setRound(r) { round = r; $('modeT').textContent = r === 1 ? 'Round 1: one line' : 'Round 2: full card';
    $('modeP').textContent = r === 1 ? 'Watch the machine. Dab each character it drops if it\'s on your card. Wrong BINGO calls freeze you for 15 seconds.' : 'Keep going! Every square on your card has to drop. First full card wins.'; net.all({ t: 'round', round: r }); }
  function newGame() { deal++; winners.length = 0; called = []; order = shuffle([...Array(N).keys()]); setRound(1); players.forEach(give); paused = false; $('pause').textContent = 'Pause'; setStatus(state === 'play' ? 'New cards! Here we go...' : 'Waiting for players...'); render(); if (state === 'play') { drop(); startAuto(); } }
  $('shoutOk').onclick = () => { $('shout').classList.remove('on'); if (round === 1) { setRound(2); paused = false; setStatus('Full card round!'); startAuto(); } else newGame(); };
  $('certs').onclick = () => KIT.awards(winners.map(w => ({ award: w.r === 1 ? 'Line Legend' : 'Bingo Champion', name: w.name, detail: w.r === 1 ? 'First to complete a line' : 'First to fill the whole card', tier: w.r === 1 ? 1 : 0 })), 'Christmas Bingo');
  $('reset').onclick = () => { if (confirm('Start a new game with new cards for everyone?')) newGame(); };
  order = shuffle([...Array(N).keys()]); render();
  let menuPaused = false;   // true when the menu (not the host's Pause button) stopped the balls
  KIT.gameMenu({ howTo: '<ol><li>Scan the code and type your name. You get your own card of Christmas characters.</li><li>The gumball machine drops one character at a time on the big screen.</li><li>If that character is on your card, tap its square.</li><li>Complete a line and press BINGO! Keep going to fill the whole card.</li><li>Careful: pressing BINGO when you do not have it freezes you for a few seconds.</li></ol>', players: () => [...players.values()].map(p => ({ id: p.id, name: p.name })), kick: id => { const p = players.get(id); if (!p) return; if (p.conn && net) net.kick(p.conn); else { players.delete(id); render(); KIT.lobby.set(players.size); } }, state: () => state === 'play' ? 'live' : 'idle',
    onPause: on => { if (on) { menuPaused = !paused; if (menuPaused) $('pause').click(); } else { if (menuPaused && paused && !$('shout').classList.contains('on')) $('pause').click(); menuPaused = false; } },
    restart: () => { $('shout').classList.remove('on'); newGame(); } });
  KIT.intro('Christmas Bingo', 'WATCH THE MACHINE', '#c8243b');
  KIT.muteButton($('mute')); addEventListener('pointerdown', () => SFX.unlock(), { once: true });
  window.__bg = { players, winners, drop, get called() { return called; }, claim };
})();
