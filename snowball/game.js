/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
window.KIT_LOBBY_SONG = 'carol'; // lobby music = this game's own carol
// Snowball Fight: big-screen side. Up to 50 phones, two teams, 90 seconds.
(() => {
  const { SFX, MUSIC, esc, clamp, rand } = KIT;
  const W = 1600, H = 900, ROUND = 90, TEAMS = [{ name: 'Team Holly', c: '#e8384f', d: '#a51d33' }, { name: 'Team Frost', c: '#12b3c8', d: '#0a7a8a' }];
  const $ = id => document.getElementById(id);
  const cv = $('cv'), g = cv.getContext('2d');
  const players = new Map(), balls = [], fx = [], flakes = [];
  const prints = [], snowmen = [{ x: 800, y: 178, down: 0, re: 0 }, { x: 800, y: 792, down: 0, re: 0 }];
  const mounds = [[800, 250], [800, 650], [700, 450], [900, 450]].map(([x, y]) => ({ x, y, hp: 6, re: 0 }));
  let state = 'lobby', timeLeft = ROUND, score = [0, 0], net = null, sc = 1, ox = 0, oy = 0, last = performance.now(), T = 0, shakeT = 0;

  // ---------- layout ----------
  function resize() {
    const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d;
    sc = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * sc) / 2; oy = (cv.height - H * sc) / 2;
  }
  addEventListener('resize', resize); resize();
  for (let i = 0; i < 170; i++) flakes.push({ x: rand(0, W), y: rand(0, H), r: rand(1.2, 4), s: rand(20, 70), w: rand(0, 6) });

  // ---------- painted background (drawn once) ----------
  const vig = document.createElement('canvas'); vig.width = W; vig.height = H; { const v = vig.getContext('2d'), q = v.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .62); q.addColorStop(0, '#16324f00'); q.addColorStop(1, '#16324f66'); v.fillStyle = q; v.fillRect(0, 0, W, H); }
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  (function paint(b) {
    let gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f2f9ff'); gr.addColorStop(1, '#c2dbef'); b.fillStyle = gr; b.fillRect(0, 0, W, H);
    [[200, 520, '#ff5c74'], [1400, 520, '#2fd2e6'], [260, 40, '#ffcf8a']].forEach(([x, y, c]) => { const q = b.createRadialGradient(x, y, 0, x, y, 620); q.addColorStop(0, c + '38'); q.addColorStop(1, c + '00'); b.fillStyle = q; b.fillRect(0, 0, W, H); });
    for (let i = 0; i < 60; i++) { const x = rand(0, W), y = rand(120, H), r = rand(60, 200); gr = b.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#9dc0e07a'); gr.addColorStop(1, '#9dc0e000'); b.fillStyle = gr; b.fillRect(x - r, y - r, r * 2, r * 2); }
    // frozen pond across the middle
    b.save(); b.beginPath(); b.ellipse(800, 470, 200, 330, 0, 0, Math.PI * 2); gr = b.createLinearGradient(600, 150, 1000, 800);
    gr.addColorStop(0, '#bfe6f8'); gr.addColorStop(.5, '#e3f6ff'); gr.addColorStop(1, '#a9d8f0'); b.fillStyle = gr; b.fill();
    b.lineWidth = 6; b.strokeStyle = '#ffffffcc'; b.stroke(); b.clip(); b.strokeStyle = '#ffffff99'; b.lineWidth = 2;
    for (let i = 0; i < 9; i++) { b.beginPath(); let x = rand(640, 960), y = rand(160, 780); b.moveTo(x, y); for (let k = 0; k < 4; k++) b.lineTo(x += rand(-40, 40), y += rand(-40, 40)); b.stroke(); }
    b.fillStyle = '#ffffff55'; for (let i = 0; i < 6; i++) { b.beginPath(); b.ellipse(rand(680, 920), rand(200, 740), rand(30, 70), 6, -0.5, 0, 7); b.fill(); }
    b.restore();
    for (let i = 0; i < 500; i++) { b.fillStyle = Math.random() < .5 ? '#ffffff' : '#a8cff0'; b.globalAlpha = rand(.3, .9); b.fillRect(rand(0, W), rand(110, H), 2, 2); } b.globalAlpha = 1;
    // snow-brick forts behind each team
    [[18, 1], [W - 58, -1]].forEach(([x]) => { for (let r = 0; r < 18; r++) for (let c = 0; c < 2; c++) {
      const y = 140 + r * 40, bx = x + c * 20 + (r % 2) * 10; b.fillStyle = '#ffffff'; b.strokeStyle = '#a9c8e2'; b.lineWidth = 2;
      b.beginPath(); b.roundRect(bx, y, 30, 36, 8); b.fill(); b.stroke(); } });
    // pine trees along the top and bottom edges
    const pine = (x, y, s) => {
      b.fillStyle = '#00000014'; b.beginPath(); b.ellipse(x, y + 4, 26 * s, 8 * s, 0, 0, 7); b.fill();
      b.fillStyle = '#6b4a35'; b.fillRect(x - 5 * s, y - 14 * s, 10 * s, 16 * s);
      [['#1f5a43', 0], ['#2a7457', 1], ['#3a8f68', 2]].forEach(([c, k]) => {
        const w = (46 - k * 11) * s, top = y - (40 + k * 26) * s, base = y - (10 + k * 24) * s;
        b.fillStyle = c; b.beginPath(); b.moveTo(x, top - 26 * s); b.lineTo(x + w, base); b.lineTo(x - w, base); b.fill();
        b.fillStyle = '#ffffff'; b.beginPath(); b.moveTo(x, top - 26 * s); b.lineTo(x + w * .45, top + 4 * s); b.quadraticCurveTo(x, top + 12 * s, x - w * .45, top + 4 * s); b.fill(); });
    };
    for (let x = -20; x < W + 40; x += rand(60, 95)) pine(x, rand(100, 125), rand(.7, 1.05));
    for (let x = -10; x < W + 40; x += rand(70, 110)) pine(x, H + rand(20, 50), rand(.8, 1.15));
  })(bg.getContext('2d'));

  // ---------- players ----------
  function teamCount(t) { let n = 0; players.forEach(p => n += p.team === t); return n; }
  function place(p) {
    const k = [...players.values()].filter(q => q.team === p.team).indexOf(p), lane = k % 5;
    p.x = p.team ? W - 110 - lane * 95 : 110 + lane * 95; p.y = 180 + Math.floor(k / 5) * 130 + lane * 26;
  }
  function addPlayer(id, conn, name, bot) {
    const team = teamCount(0) <= teamCount(1) ? 0 : 1;
    const p = { id, conn, name: (name || 'Elf').slice(0, 12), team, mv: 0, fw: 0, ammo: 3, regen: 0, stun: 0, throwT: 0, hits: 0, bot, cool: rand(1, 3), bob: rand(0, 6) };
    players.set(id, p); place(p); lobbyList(); SFX.play('join'); KIT.lobby.set(players.size, p.name);
    send(p, { t: 'hello', team, name: TEAMS[team].name, color: TEAMS[team].c, ammo: p.ammo, state });
    if (state === 'count') send(p, { t: 'go' }); if (KIT.paused) send(p, { t: 'pause', on: true });   // joined during the 3-2-1 or a pause: same messages everyone else got
  }
  const send = (p, m) => p.conn && net && net.send(p.conn, m);
  function lobbyList() {
    [0, 1].forEach(t => { const list = [...players.values()].filter(p => p.team === t);
      $(t ? 'cF' : 'cH').innerHTML = list.map(p => `<span class="chip">${esc(p.name)}</span>`).join('') || '<p class="wait">Waiting for players...</p>'; $(t ? 'nF' : 'nH').textContent = list.length; });
    $('start').disabled = !(teamCount(0) && teamCount(1));
    KIT.fitChips($('lobby'), '.team');   // names shrink so 50 players still leave the Start button on screen
  }

  // ---------- network ----------
  net = NET.host({
    nameOf: id => (players.get(id) || {}).name,   // so the big screen can say who is reconnecting
    ready: code => { KIT.showJoin($('qr'), $('code'), $('link'), 'phone.html', code); KIT.lobby.open($('net')); },
    error: e => { $('net').textContent = 'Could not open a room (' + e.type + '). Check the internet and reload.'; },
    data: (conn, d) => {
      let p = players.get(conn.peer);
      if (d.t === 'name') { if (!p) { if (players.size >= 50) return net.send(conn, { t: 'full' }); addPlayer(conn.peer, conn, d.name); } else resync(p); return; }
      if (!p) return;
      if (d.t === 'in') { p.mv = clamp(+d.mv || 0, -1, 1); p.fw = clamp(+d.fw || 0, -1, 1); }
      if (d.t === 'throw' && !KIT.paused) throwBall(p, +d.x || 0, +d.y || 0, clamp(+d.p || 0, 0, 1));
      if (d.t === 'start' && state === 'lobby' && !$('start').disabled) begin();
    },
    away: conn => { const p = players.get(conn.peer); if (p) { p.mv = 0; p.fw = 0; } },     // a dropped phone stops walking
    leave: conn => { players.delete(conn.peer); lobbyList(); KIT.lobby.set(players.size); },
  });
  // a phone that dropped and came back: send it everything it needs to carry on
  function resync(p) {
    send(p, { t: 'hello', team: p.team, name: TEAMS[p.team].name, color: TEAMS[p.team].c, ammo: p.ammo, state });
    if (state === 'count') send(p, { t: 'go' });
    if (state === 'end') send(p, { t: 'end', win: won === p.team, draw: won < 0 });
    if (KIT.paused) send(p, { t: 'pause', on: true });
  }
  const bots = +new URLSearchParams(location.search).get('bots') || 0;
  for (let i = 0; i < bots; i++) addPlayer('bot' + i, null, ['Jingle', 'Pip', 'Tinsel', 'Sprout', 'Clove', 'Holly', 'Fizz', 'Nutmeg'][i % 8] + (i > 7 ? i : ''), true);

  // ---------- game ----------
  // Throw aiming. The phone sends the pull vector; "up the pad" = straight at the other team.
  // Limited to a 75 degree wedge each side, plus a small aim assist: if an opponent is within about 9 degrees of
  // where you are aiming (and in range), the snowball bends 70% of the way towards them.
  const CONE = 75 * Math.PI / 180, ASSIST = 9 * Math.PI / 180;
  function throwBall(p, tx, ty, pw) {
    if (state !== 'play' || p.stun > 0 || p.ammo < 1) return;
    const m = Math.hypot(tx, ty); if (m < .05) return; tx /= m; ty /= m;
    const dir = p.team ? -1 : 1, sp = 650 + 700 * pw, range = 380 + 950 * pw, ox = p.x + dir * 20, oy = p.y - 18;
    let a = clamp(Math.atan2(tx, -ty), -CONE, CONE);        // angle from "straight at the other team"; + = to your right
    let best = ASSIST;
    players.forEach(q => {
      if (q.team === p.team || q.stun > 0) return;
      const ex = q.x - ox, ey = q.y - 24 - oy, dist = Math.hypot(ex, ey); if (dist < 60 || dist > range * 1.05) return;
      const diff = Math.atan2(ey * dir, ex * dir) - a;
      if (Math.abs(diff) < best) { best = Math.abs(diff); p._assist = diff; }
    });
    if (best < ASSIST) a += p._assist * .7;
    const fx = Math.cos(a) * dir, fy = Math.sin(a) * dir;
    balls.push({ x: ox, y: oy, vx: fx * sp, vy: fy * sp, life: range / sp, t: 0, h: 40 + 60 * pw, team: p.team, owner: p });
    p.ammo--; p.throwT = .3; send(p, { t: 'ammo', n: p.ammo }); SFX.play('throw');
  }
  function splat(x, y, n = 10, c = '#ffffff') { for (let i = 0; i < n; i++) { const a = rand(0, 7), s = rand(60, 260); fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(3, 8), life: rand(.35, .7), t: 0, c }); } }
  function banner(txt, ms) { const b = $('banner'); b.textContent = txt; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms); }
  function begin() { KIT.track('snowball-round');
    SFX.unlock(); state = 'count'; score = [0, 0]; timeLeft = ROUND; balls.length = 0; $('lobby').classList.add('off'); $('end').classList.remove('on'); $('hud').classList.add('on'); $('clock').classList.remove('hurry'); $('clock').textContent = ROUND;
    players.forEach(p => { p.hits = 0; p.ammo = 3; p.stun = 0; place(p); send(p, { t: 'go' }); send(p, { t: 'ammo', n: 3 }); });
    mounds.forEach(m => { m.hp = 6; m.re = 0; }); updateHud();
    [3, 2, 1].forEach((n, i) => KIT.after(i * 900, () => { banner(n, 700); SFX.play('tick'); }));
    KIT.after(2700, () => { banner('THROW!', 800); state = 'play'; SFX.play('start'); MUSIC.speed = 1; MUSIC.play('carol'); });
  }
  let won = -1;   // the last round's winner (-1 = draw), for phones that rejoin on the results screen
  function finish() {
    state = 'end'; MUSIC.stop(); SFX.play('win'); $('clock').classList.remove('hurry');
    balls.length = 0;   // snowballs still in the air at the whistle don't count
    const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1; won = w;
    $('winner').innerHTML = w < 0 ? 'It\'s a draw!' : `<span style="color:${TEAMS[w].c}">${TEAMS[w].name}</span> win!`;
    $('mvp').innerHTML = '<li><b>Top throwers</b><b>Hits</b></li>' + [...players.values()].sort((a, b) => b.hits - a.hits).slice(0, 5)
      .map(p => `<li><span style="color:${TEAMS[p.team].c}">${esc(p.name)}</span><span>${p.hits}</span></li>`).join('');
    $('end').classList.add('on'); players.forEach(p => send(p, { t: 'end', win: w === p.team, draw: w < 0 }));
    $('certs').onclick = () => KIT.awards([...players.values()].filter(p => p.hits).sort((a, b) => b.hits - a.hits).slice(0, 3).map((p, i) => ({ award: ['Snowball Sharpshooter', 'Silver Snowball', 'Bronze Snowball'][i], name: p.name, detail: `${p.hits} hits for ${TEAMS[p.team].name}`, tier: i })), 'Snowball Fight');
    for (let i = 0; i < 160; i++) fx.push({ x: rand(0, W), y: rand(-200, 0), vx: rand(-40, 40), vy: rand(120, 260), r: rand(4, 8), life: 4, t: 0, c: ['#e8384f', '#12b3c8', '#ffd34d', '#ffffff'][i % 4], conf: true });
  }
  function updateHud() { ['sH', 'sF'].forEach((id, i) => { if ($(id).textContent != score[i]) { $(id).textContent = score[i]; KIT.bump($(id).parentNode, 1.15); } }); }
  const go = () => { KIT.lobby.close(); $('end').classList.remove('on'); KIT.intro('Snowball Fight', 'HOLLY VS FROST', '#e8384f').then(begin); };
  $('start').onclick = go; $('again').onclick = go; lobbyList();
  KIT.muteButton($('mute'));
  KIT.gameMenu({ howTo: '<ol><li>Scan the code on your phone and type your name.</li><li>You join Team Holly or Team Frost. Your phone shows which.</li><li>Slide the joystick with one thumb to walk around.</li><li>Pull back on the big pad with the other thumb and let go to throw a snowball.</li><li>Straight up the pad throws at the other team. Hit them to score!</li></ol>', players: () => [...players.values()].map(p => ({ id: p.id, name: p.name })), kick: id => { const p = players.get(id); if (!p) return; if (p.conn && net) net.kick(p.conn); else { players.delete(id); lobbyList(); KIT.lobby.set(players.size); } }, state: () => state === 'count' || state === 'play' ? 'live' : state === 'end' ? 'done' : 'idle', onPause: on => players.forEach(p => send(p, { t: 'pause', on })), restart: begin });

  function step(dt) {
    T += dt;
    if (state === 'play') {
      const before = Math.ceil(timeLeft); timeLeft -= dt; const now = Math.ceil(timeLeft);
      if (now !== before) { $('clock').textContent = Math.max(0, now); if (now <= 10) { $('clock').classList.add('hurry'); SFX.play('tick'); MUSIC.speed = 1.25; } }
      if (timeLeft <= 0) finish();
    }
    players.forEach(p => {
      p.stun = Math.max(0, p.stun - dt); p.throwT = Math.max(0, p.throwT - dt);
      if (p.bot && state === 'play') { if ((p.cool -= dt) < 0) { p.cool = rand(1.2, 3); p.mv = [-1, 0, 1][Math.floor(rand(0, 3))]; p.fw = [-1, 0, 1][Math.floor(rand(0, 3))]; throwBall(p, rand(-.4, .4), -1, rand(.4, 1)); } }
      // phone up = towards the other team, phone right = the player's right (flipped for Team Frost, who face left)
      const s = p.team ? -1 : 1, dx = p.fw * s, dy = p.mv * s, len = Math.hypot(dx, dy), sp = (p.stun ? 120 : 300) * dt;
      if (len) { p.x = clamp(p.x + dx / len * sp, p.team ? 960 : 70, p.team ? 1530 : 640); p.y = clamp(p.y + dy / len * sp, 165, 800); p.ang = Math.atan2(dy, dx); }
      if (len && (p.pt = (p.pt || 0) + dt) > .14) { p.pt = 0; p.foot = !p.foot; const o = p.foot ? 6 : -6; prints.push({ x: p.x - Math.sin(p.ang) * o, y: p.y + 2 + Math.cos(p.ang) * o, a: p.ang, t: 0 }); if (prints.length > 600) prints.shift(); }
      if (p.ammo < 3 && (p.regen += dt) > 1) { p.regen = 0; p.ammo++; send(p, { t: 'ammo', n: p.ammo }); }
    });
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; let gone = b.t >= b.life || b.x < 0 || b.x > W || b.y < 120 || b.y > H;
      for (const sm of snowmen) if (!sm.down && Math.hypot(b.x - sm.x, b.y - sm.y + 30) < 30) { sm.down = .01; sm.re = 6; sm.dir = Math.sign(b.vx) || 1; gone = true; splat(sm.x, sm.y - 40, 22); SFX.play('hit'); fx.push({ x: sm.x, y: sm.y - 90, vx: 0, vy: -40, t: 0, life: .8, txt: 'TIMBER!', c: '#ffffff' }); break; }
      if (!gone) for (const m of mounds) if (m.hp > 0 && Math.hypot(b.x - m.x, b.y - m.y) < 22 + m.hp * 6) { m.hp--; if (!m.hp) m.re = 8; gone = true; SFX.play('splat'); break; }
      if (!gone) for (const p of players.values()) if (p.team !== b.team && p.stun <= 0 && Math.hypot(b.x - p.x, b.y - p.y + 24) < 34) {
        p.stun = 1.6; score[b.team]++; b.owner.hits++; updateHud(); gone = true; splat(p.x, p.y - 26, 18); SFX.play('hit'); shakeT = .25; fx.push({ x: p.x, y: p.y - 70, vx: 0, vy: -40, t: 0, life: .7, txt: ['POW!', 'BOOF!', 'SPLAT!'][Math.floor(rand(0, 3))], c: TEAMS[b.team].c });
        send(p, { t: 'hit' }); send(b.owner, { t: 'got', hits: b.owner.hits }); break; }
      if (gone) { if (b.t >= b.life) splat(b.x, b.y, 6); balls.splice(i, 1); }
    }
    mounds.forEach(m => { if (!m.hp && (m.re -= dt) <= 0) m.hp = 6; });
    snowmen.forEach(sm => { if (sm.down) { sm.down = Math.min(1, sm.down + dt * 3); if ((sm.re -= dt) <= 0) sm.down = 0; } });
    for (let i = prints.length - 1; i >= 0; i--) if ((prints[i].t += dt) > 8) prints.splice(i, 1);
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.conf) { f.vx *= .9; f.vy *= .9; } if (f.t > f.life) fx.splice(i, 1); }
    flakes.forEach(f => { f.y += f.s * dt; f.x += Math.sin(T + f.w) * 12 * dt; if (f.y > H) { f.y = -5; f.x = rand(0, W); } });
  }

  // ---------- drawing ----------
  function star(x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  function elf(p) {
    const T0 = TEAMS[p.team], dir = p.team ? -1 : 1, bob = Math.sin(T * 6 + p.bob) * (p.mv || p.fw ? 2.5 : 1), sq = p.stun ? .82 : 1, x = p.x, y = p.y + bob;
    g.fillStyle = '#16324f2e'; g.beginPath(); g.ellipse(x, p.y + 4, 30, 10, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.scale(1.3, 1.3 * sq);
    let gr = g.createRadialGradient(-6, -24, 4, 0, -16, 26); gr.addColorStop(0, T0.c); gr.addColorStop(1, T0.d);
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, -16, 19, 20, 0, 0, 7); g.fill();                         // body
    g.fillStyle = '#2b1d14'; g.fillRect(-19, -14, 38, 5); g.fillStyle = '#ffd34d'; g.fillRect(-4, -15, 8, 7); // belt
    g.strokeStyle = T0.d; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();                              // throwing arm
    if (p.throwT > 0) { g.moveTo(dir * 12, -24); g.lineTo(dir * 26, -46); } else { g.moveTo(dir * 14, -20); g.lineTo(dir * 20, -6); } g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(dir * (p.throwT > 0 ? 27 : 21), p.throwT > 0 ? -48 : -4, 6, 0, 7); g.fill();
    g.fillStyle = '#ffdcc0'; g.beginPath(); g.arc(0, -42, 14, 0, 7); g.fill();                               // head
    g.fillStyle = '#ff9aa266'; g.beginPath(); g.arc(dir * 8, -38, 4, 0, 7); g.fill();
    g.fillStyle = '#16324f'; if (p.stun) { g.font = '800 11px "Baloo 2"'; g.fillText('x', dir * 3 - 3, -40); g.fillText('x', dir * 10 - 3, -40); }
    else { g.beginPath(); g.arc(dir * 4, -44, 2.2, 0, 7); g.arc(dir * 10, -44, 2.2, 0, 7); g.fill(); }
    g.fillStyle = T0.c; g.beginPath(); g.moveTo(-14, -50); g.quadraticCurveTo(-dir * 6, -80, -dir * 22, -70); g.lineTo(14, -50); g.fill(); // hat
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-15, -55, 30, 8, 4); g.fill(); g.beginPath(); g.arc(-dir * 23, -70, 5, 0, 7); g.fill();
    g.restore();
    if (p.stun) for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1; star(x + Math.cos(a) * 24, y - 86 + Math.sin(a) * 6, 7, '#ffd34d'); }
    g.font = '800 26px "Baloo 2", sans-serif'; g.textAlign = 'center'; const w = g.measureText(p.name).width + 22;
    g.fillStyle = '#ffffffdd'; g.beginPath(); g.roundRect(x - w / 2, p.y + 6, w, 36, 18); g.fill(); g.fillStyle = '#16324f'; g.fillText(p.name, x, p.y + 33);
  }
  function snowman(sm) {
    g.fillStyle = '#16324f22'; g.beginPath(); g.ellipse(sm.x, sm.y + 4, 30, 9, 0, 0, 7); g.fill();
    g.save(); g.translate(sm.x, sm.y); g.rotate((sm.dir || 1) * sm.down * 1.45);
    [[0, -16, 22], [0, -46, 16], [0, -70, 12]].forEach(([x, y, r]) => { const q = g.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(1, '#c9dff0'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.strokeStyle = '#6b4a35'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -48); g.lineTo(-34, -62); g.moveTo(14, -48); g.lineTo(34, -64); g.stroke();
    g.fillStyle = '#e8384f'; g.fillRect(-14, -60, 28, 6); g.fillRect(6, -60, 6, 16);
    g.fillStyle = '#16324f'; g.beginPath(); g.arc(-4, -73, 1.8, 0, 7); g.arc(5, -73, 1.8, 0, 7); g.fill(); [-50, -42, -34].forEach(y => { g.beginPath(); g.arc(0, y, 2, 0, 7); g.fill(); });
    g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(0, -69); g.lineTo(14, -67); g.lineTo(0, -65); g.fill();
    g.fillStyle = '#1c1c28'; g.fillRect(-12, -84, 24, 4); g.fillRect(-8, -100, 16, 16); g.fillStyle = '#e8384f'; g.fillRect(-8, -88, 16, 3);
    g.restore();
  }
  function mound(m) {
    const s = m.hp ? .55 + m.hp * .075 : .35; g.fillStyle = '#16324f1c'; g.beginPath(); g.ellipse(m.x, m.y + 22 * s, 62 * s, 16 * s, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(m.x - 18 * s, m.y - 20 * s, 4, m.x, m.y, 64 * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bcd8ef');
    g.fillStyle = gr; g.beginPath(); g.ellipse(m.x, m.y, 60 * s, 38 * s, 0, Math.PI, 0); g.quadraticCurveTo(m.x + 60 * s, m.y + 22 * s, m.x, m.y + 22 * s); g.quadraticCurveTo(m.x - 60 * s, m.y + 22 * s, m.x - 60 * s, m.y); g.fill();
    if (m.hp) { g.fillStyle = '#e8384f'; g.beginPath(); g.arc(m.x + 14 * s, m.y - 28 * s, 6 * s, 0, 7); g.fill(); g.fillStyle = '#2a7457'; g.beginPath(); g.ellipse(m.x + 5 * s, m.y - 32 * s, 8 * s, 4 * s, -.4, 0, 7); g.fill(); }
  }
  function lights() {
    const pts = 22; g.strokeStyle = '#1f3b2d'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 120; i++) { const x = i / 120 * W, y = 10 + Math.abs(Math.sin(i / 120 * Math.PI * 4)) * 34; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const cols = ['#ff4d5e', '#ffd34d', '#3fd17a', '#4fb3ff', '#ff8fd8'];
    for (let i = 0; i < pts; i++) { const u = (i + .5) / pts, x = u * W, y = 14 + Math.abs(Math.sin(u * Math.PI * 4)) * 34, on = (Math.floor(T * 2) + i) % 3 !== 0, c = cols[i % 5];
      if (on) { const gr = g.createRadialGradient(x, y + 8, 0, x, y + 8, 22); gr.addColorStop(0, c + 'aa'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - 22, y - 14, 44, 44); }
      g.fillStyle = on ? c : '#3a4a5a'; g.beginPath(); g.ellipse(x, y + 8, 5, 8, 0, 0, 7); g.fill(); }
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#cfe8fb'; g.fillRect(0, 0, cv.width, cv.height);
    shakeT = Math.max(0, shakeT - 1 / 60); const sk = shakeT * 40 * sc; g.setTransform(sc, 0, 0, sc, ox + rand(-sk, sk), oy + rand(-sk, sk)); g.drawImage(bg, 0, 0);
    prints.forEach(p => { g.fillStyle = `rgba(140,180,220,${.6 * (1 - p.t / 8)})`; g.beginPath(); g.ellipse(p.x, p.y, 6, 3.6, p.a || 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(p.x + Math.cos(p.a || 0) * 7, p.y + Math.sin(p.a || 0) * 7, 3, 2.6, 0, 0, 7); g.fill(); });
    mounds.forEach(mound); snowmen.forEach(snowman);
    [...players.values()].sort((a, b) => a.y - b.y).forEach(elf);
    balls.forEach(b => { const u = b.t / b.life, z = 4 * b.h * u * (1 - u);
      for (let k = 3; k > 0; k--) { g.fillStyle = `rgba(255,255,255,${.5 - k * .14})`; g.beginPath(); g.arc(b.x - b.vx * k * .018, b.y - z - b.vy * k * .018, 9 - k * 1.8, 0, 7); g.fill(); }
      g.fillStyle = '#16324f26'; g.beginPath(); g.ellipse(b.x, b.y + 16, 9, 4, 0, 0, 7); g.fill();
      const gr = g.createRadialGradient(b.x - 3, b.y - z - 3, 1, b.x, b.y - z, 10); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#bcd8ef'); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y - z, 9, 0, 7); g.fill(); });
    fx.forEach(f => { g.globalAlpha = f.conf ? 1 : 1 - f.t / f.life; g.fillStyle = f.c;
      if (f.txt) { const k = Math.min(1, f.t * 8); g.save(); g.translate(f.x, f.y); g.scale(.5 + k * .7, .5 + k * .7); g.rotate(-.12); g.font = '800 40px "Baloo 2"'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#16324f'; g.strokeText(f.txt, 0, 0); g.fillText(f.txt, 0, 0); g.restore(); return; }
      if (f.conf) { g.save(); g.translate(f.x, f.y); g.rotate(f.t * 6 + f.r); g.fillRect(-f.r, -f.r / 2, f.r * 2, f.r); g.restore(); } else { g.beginPath(); g.arc(f.x, f.y, f.r * (1 + f.t * 2), 0, 7); g.fill(); } });
    g.globalAlpha = 1; g.drawImage(vig, 0, 0); lights();
    g.fillStyle = '#ffffff'; flakes.forEach(f => { g.globalAlpha = .55 + f.r / 9; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  }
  (function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; step(KIT.paused ? 0 : dt); draw(); requestAnimationFrame(loop); })(last);
  window.__sb = { players, balls, get state() { return state; }, begin, get score() { return score; } };
})();
