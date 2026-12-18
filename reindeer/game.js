/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
window.KIT_LOBBY_SONG = 'jingle'; // lobby music = this game's own carol
// Reindeer Race: big-screen side. Up to 60 phones in 4 teams; every tap moves your team's reindeer.
(() => {
  window.KIT_MAX = 60;
  const { SFX, MUSIC, esc, clamp, rand } = KIT, $ = id => document.getElementById(id);
  const W = 1600, H = 900, START_TAPS = 150, START = 290, FINISH = 1440;   // taps per team member to finish; a bigger party gets a longer track (see taps())
  const TEAMS = [['Dasher', '#ff4d6a'], ['Comet', '#3fa9ff'], ['Blitzen', '#2fc27a'], ['Cupid', '#ffae2b']].map(([name, c], i) => ({ name, c, i, p: 0, v: 0, place: 0, phase: rand(0, 6) }));
  const players = new Map(), dust = [], flakes = [];
  const cv = $('cv'), g = cv.getContext('2d');
  let state = 'lobby', net, sc = 1, ox = 0, oy = 0, T = 0, last = performance.now(), scroll = 0, raceT = 0, finished = 0, posT = 0, stretch = false, rounds = [];   // rounds: one record per finished race, for the totals

  function resize() { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; sc = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * sc) / 2; oy = (cv.height - H * sc) / 2; }
  addEventListener('resize', resize); resize();
  for (let i = 0; i < 120; i++) flakes.push({ x: rand(0, W), y: rand(0, H), r: rand(1, 3), s: rand(20, 50), w: rand(0, 6) });
  const laneY = i => 470 + i * 112;

  // ---------- painted layers (drawn once): sky, 3 mountain ranges, pines, track ----------
  const layer = (w, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = H; fn(c.getContext('2d')); return c; };
  const sky = layer(W, b => {
    const gr = b.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, '#2a1748'); gr.addColorStop(.45, '#7a3b7e'); gr.addColorStop(.75, '#ff7e8e'); gr.addColorStop(1, '#ffd2a6');
    b.fillStyle = gr; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { b.globalAlpha = rand(.3, 1) * (1 - i / 200); b.fillStyle = '#fff'; b.fillRect(rand(0, W), rand(0, 220), 2, 2); } b.globalAlpha = 1;
    const s = b.createRadialGradient(1180, 380, 10, 1180, 380, 260); s.addColorStop(0, '#fff3d6'); s.addColorStop(.25, '#ffd9a8aa'); s.addColorStop(1, '#ffd9a800'); b.fillStyle = s; b.fillRect(900, 120, 560, 520);
  });
  const range = (col, cap, base, amp, seed) => layer(W * 2, b => {
    b.fillStyle = col; b.beginPath(); b.moveTo(0, H); const pts = [];
    for (let x = 0; x <= W * 2; x += 80) { const y = base - Math.abs(Math.sin(x / 3200 * Math.PI * 8 + seed)) * amp - Math.sin(x / 3200 * Math.PI * 22 + seed) * amp * .2; pts.push([x, y]); b.lineTo(x, y); }
    b.lineTo(W * 2, H); b.fill();
    if (cap) { b.fillStyle = cap; pts.forEach(([x, y], i) => { if (i && y < base - amp * .55) { b.beginPath(); b.moveTo(x - 34, y + 26); b.lineTo(x, y); b.lineTo(x + 34, y + 26); b.lineTo(x + 12, y + 20); b.lineTo(x, y + 30); b.lineTo(x - 12, y + 20); b.fill(); } }); }
  });
  const vig = layer(W, v => { const q = v.createRadialGradient(W / 2, H * .55, H * .4, W / 2, H / 2, W * .62); q.addColorStop(0, '#2a174800'); q.addColorStop(1, '#2a174870'); v.fillStyle = q; v.fillRect(0, 0, W, H); });
  const far = range('#6a3f85', '#f3d9ef', 400, 170, 1), mid = range('#4e2d6e', '#e9d3f2', 430, 120, 4);
  const pines = layer(W * 2, b => { for (let x = 0; x < W * 2; x += rand(26, 60)) { const h = rand(40, 90), y = 452;
    b.fillStyle = '#2f1d4d'; b.beginPath(); b.moveTo(x, y - h); b.lineTo(x + h * .32, y); b.lineTo(x - h * .32, y); b.fill();
    if (Math.random() < .3) { ['#ff4d6a', '#ffd34d', '#3fa9ff', '#2fc27a'].forEach((c, k) => { b.fillStyle = c; b.beginPath(); b.arc(x + rand(-h * .2, h * .2), y - h * (.25 + k * .15), 2.6, 0, 7); b.fill(); }); b.fillStyle = '#ffe27a'; b.beginPath(); b.arc(x, y - h - 2, 4, 0, 7); b.fill(); } } });
  const track = layer(W, b => {
    let gr = b.createLinearGradient(0, 440, 0, H); gr.addColorStop(0, '#fbe9f2'); gr.addColorStop(1, '#d9d4f2'); b.fillStyle = gr; b.fillRect(0, 440, W, H - 440);
    for (let i = 0; i < 4; i++) { const y = laneY(i); const lg = b.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, TEAMS[i].c + '40'); lg.addColorStop(.5, TEAMS[i].c + '14'); lg.addColorStop(1, TEAMS[i].c + '30'); b.fillStyle = lg; b.fillRect(0, y - 46, W, 98); b.fillStyle = '#c9bfe6'; b.fillRect(0, y + 52, W, 3); }
    for (let r = 0; r < 18; r++) for (let c = 0; c < 2; c++) { b.fillStyle = (r + c) % 2 ? '#2a1748' : '#fff'; b.fillRect(FINISH + 26 + c * 14, 424 + r * 26, 14, 26); }
    b.fillStyle = '#ff4d7a'; b.fillRect(START - 4, 424, 6, 470);
    for (let i = 0; i < 700; i++) { b.fillStyle = Math.random() < .5 ? '#fff' : '#cdbfe8'; b.globalAlpha = rand(.3, .8); b.fillRect(rand(0, W), rand(450, H), 2, 2); } b.globalAlpha = 1;
  });

  // ---------- teams + lobby ----------
  const size = t => { let n = 0; players.forEach(p => n += p.team === t); return n; };
  const taps = () => START_TAPS + 6 * Math.round(players.size / 4);   // 8 players: 162 each, 60 players: 240 each, so a crowd races about as long as a few
  function lobby() {
    const card = t => `<div class="team" style="--c:${t.c}"><h3>${t.name}<b>${size(t.i)}</b></h3><div class="chips">${[...players.values()].filter(p => p.team === t.i).map(p => `<span class="chip">${esc(p.name)}</span>`).join('') || '<p class="wait">Waiting for players...</p>'}</div></div>`;
    $('tl').innerHTML = TEAMS.slice(0, 2).map(card).join(''); $('tr').innerHTML = TEAMS.slice(2).map(card).join('');
    KIT.fitChips($('lobby'), '.team');   // names shrink to fit whatever the screen size and player count
    $('start').disabled = players.size < 2;
  }
  const send = (p, m) => p.conn && net && net.send(p.conn, m);
  function add(id, conn, name, bot) {
    const team = [0, 1, 2, 3].sort((a, b) => size(a) - size(b))[0];
    const p = { id, conn, name: String(name || 'Elf').slice(0, 12), team, taps: 0, bot, rate: rand(4, 8) }; players.set(id, p);
    if (state === 'count' || state === 'race') TEAMS[team].n = (TEAMS[team].n || 0) + 1;   // a late joiner adds to the distance their team must cover, so it stays fair
    hello(p); SFX.play('join'); lobby(); KIT.lobby.set(players.size, p.name);
  }
  // (also sent again to a phone that dropped and came back; live = the race is already running)
  function hello(p) { send(p, { t: 'hello', team: TEAMS[p.team].name, color: TEAMS[p.team].c, live: state === 'race' }); if (state === 'count') send(p, { t: 'go' }); if (KIT.paused) send(p, { t: 'pause', on: true }); }
  net = NET.host({
    nameOf: id => (players.get(id) || {}).name,   // so the big screen can say who is reconnecting
    ready: code => { KIT.showJoin($('qr'), $('code'), $('link'), 'phone.html', code); KIT.lobby.open($('net')); },
    error: e => { $('net').textContent = 'Could not open a room (' + e.type + '). Check the internet and reload.'; },
    data: (conn, d) => {
      const p = players.get(conn.peer);
      if (d.t === 'name') { if (!p) { if (players.size >= 60) return net.send(conn, { t: 'full' }); add(conn.peer, conn, d.name); } else hello(p); return; }
      if (p && d.t === 'tap' && state === 'race' && !KIT.paused) tap(p, clamp(Math.floor(+d.n) || 0, 0, 6));
    },
    leave: conn => { players.delete(conn.peer); lobby(); KIT.lobby.set(players.size); },
  });
  const bots = +new URLSearchParams(location.search).get('bots') || 0;
  for (let i = 0; i < bots; i++) add('bot' + i, null, ['Jingle', 'Pip', 'Tinsel', 'Sprout', 'Clove', 'Fizz', 'Nutmeg', 'Holly'][i % 8] + (i > 7 ? i : ''), true);

  // ---------- race ----------
  function tap(p, n) {
    const t = TEAMS[p.team]; if (!n) return; p.taps += n;   // every tap until the race ends counts for Fastest fingers (the phone counts them too)
    if (t.place) return; t.p = Math.min(1, t.p + n / (taps() * Math.max(1, t.n || size(p.team)))); t.v += n;
    if (t.p >= 1) { t.place = ++finished; if (finished === 1) fireworks(); for (let k = 0; k < 40; k++) { const a = rand(0, 7), v = rand(80, 340); dust.push({ x: FINISH + 30, y: laneY(t.i) - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(3, 6), t: 0, life: rand(.6, 1.2), c: k % 2 ? t.c : '#ffe27a' }); } SFX.play(finished === 1 ? 'gold' : 'catch'); if (finished === 1) banner(t.name + ' wins!', 1600); if (finished === 1) KIT.after(2600, end); }
  }
  function fireworks() { for (let k = 0; k < 12; k++) setTimeout(() => { const x = rand(180, 1420), y = rand(70, 260), c = ['#ff4d6a', '#ffd34d', '#3fa9ff', '#2fc27a', '#ff8fd8', '#fff'][k % 6]; SFX.play('dab');
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = rand(150, 260); dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(2, 3.5), t: 0, life: rand(.8, 1.3), c }); } }, k * 260); }
  function banner(txt, ms) { const b = $('banner'); b.textContent = txt; b.style.fontSize = String(txt).length > 4 ? '6.5rem' : ''; b.style.whiteSpace = 'nowrap'; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms); }
  const PTS = [0, 4, 3, 2, 1], ord = k => ['', '1st', '2nd', '3rd', '4th'][k] || '', rname = i => (rounds.length > 4 ? 'R' : 'Round ') + (i + 1);
  // totals over every finished race: 4/3/2/1 points for 1st to 4th; equal points go to more wins, then to more distance covered
  const standings = () => TEAMS.filter(t => rounds.some(r => r.pl[t.i])).map(t => ({ ...t, tot: rounds.reduce((s, r) => s + PTS[r.pl[t.i]], 0), wins: rounds.filter(r => r.pl[t.i] === 1).length, dist: rounds.reduce((s, r) => s + r.d[t.i], 0) })).sort((a, b) => b.tot - a.tot || b.wins - a.wins || b.dist - a.dist);
  function begin() {
    KIT.track('reindeer-race'); SFX.unlock(); KIT.clearAfter(); state = 'count'; finished = 0; raceT = 0; stretch = false;
    TEAMS.forEach(t => { t.p = 0; t.v = 0; t.place = 0; t.n = size(t.i); t.top = []; });   // track length fixed at the start, so someone joining or leaving mid-race changes nothing
    players.forEach(p => { p.taps = 0; send(p, { t: 'go' }); });
    $('lobby').classList.add('off'); $('end').classList.remove('on'); $('final').classList.remove('on'); $('board').classList.add('on'); $('brnd').textContent = 'Round ' + (rounds.length + 1);
    [3, 2, 1].forEach((n, i) => KIT.after(i * 900, () => { banner(n, 700); SFX.play('tick'); }));
    KIT.after(2700, () => { banner('GO!', 700); state = 'race'; SFX.play('start'); MUSIC.speed = 1; MUSIC.play('jingle'); });
  }
  function end() {
    state = 'end'; MUSIC.stop(); SFX.play('win');
    const order = [...TEAMS].sort((a, b) => (a.place || 9) - (b.place || 9) || b.p - a.p);
    $('winner').innerHTML = `<span style="color:${order[0].c}">${order[0].name}</span> wins!`;
    $('podium').innerHTML = [order[1], order[0], order[2]].map((t, k) => `<div style="background:${t.c};height:${[110, 150, 80][k]}px"><b>${[2, 1, 3][k]}</b>${t.name}</div>`).join('');
    $('fingers').innerHTML = '<li class="lilita" style="font-size:1.4rem">Fastest fingers</li>' + top(3).map(p => `<li><span style="color:${TEAMS[p.team].c}">${esc(p.name)}</span>: ${p.taps} taps</li>`).join('');
    const live = order.filter(t => t.n || size(t.i));   // places count only teams with players
    rounds.push({ pl: TEAMS.map(t => live.indexOf(t) + 1), d: TEAMS.map(t => Math.min(1, t.p)), p: [...players.values()].map(p => ({ id: p.id, name: p.name, team: p.team, v: p.taps })) });
    $('roundLbl').textContent = 'Round ' + rounds.length; $('again').textContent = 'Race round ' + (rounds.length + 1);
    $('totals').innerHTML = 'Points after ' + rounds.length + (rounds.length > 1 ? ' rounds: ' : ' round: ') + standings().map(t => `<span style="color:${t.c}">${t.name} ${t.tot}</span>`).join(', ');
    $('end').classList.add('on'); players.forEach(p => send(p, { t: 'end', place: order.indexOf(TEAMS[p.team]) + 1, taps: p.taps }));
    for (let i = 0; i < 150; i++) dust.push({ x: rand(0, W), y: rand(-300, 0), vx: rand(-30, 30), vy: rand(150, 280), r: rand(4, 8), t: 0, life: 4, c: TEAMS[i % 4].c, conf: true });
  }
  const top = n => [...players.values()].sort((a, b) => b.taps - a.taps).slice(0, n);
  function final() {
    state = 'final'; $('end').classList.remove('on'); $('board').classList.remove('on'); SFX.play('win');
    const st = standings(), top = st.filter(t => t.tot === st[0].tot && t.wins === st[0].wins && t.dist === st[0].dist), R = rounds.length, rs = R > 1 ? ' rounds' : ' round';
    $('fwin').innerHTML = top.length > 1 ? 'A tie: ' + top.map(t => `<span style="color:${t.c}">${t.name}</span>`).join(' and ') + '!' : `<span style="color:${st[0].c}">${st[0].name}</span> wins the game!`;
    $('fsub').textContent = 'Points after ' + R + rs + ': 1st 4, 2nd 3, 3rd 2, 4th 1';
    $('fpod').innerHTML = [st[1], st[0], st[2]].map((t, k) => t ? `<div style="background:${t.c};height:${[110, 150, 80][k]}px"><b>${t.tot}</b>${t.name}</div>` : '').join('');
    $('tteams').innerHTML = '<tr><th>Team</th>' + rounds.map((_, i) => `<th>${rname(i)}</th>`).join('') + '<th>Points</th></tr>' + st.map(t => `<tr><td><i class="tdot" style="background:${t.c}"></i>${t.name}</td>` + rounds.map(r => `<td class="${r.pl[t.i] === 1 ? 'won' : ''}">${r.pl[t.i] ? ord(r.pl[t.i]) : '–'}</td>`).join('') + `<td class="tot">${t.tot}</td></tr>`).join('');
    const ppl = new Map(); rounds.forEach((r, i) => r.p.forEach(q => { const e = ppl.get(q.id) || { name: q.name, v: [] }; e.team = q.team; e.v[i] = q.v; ppl.set(q.id, e); }));   // everyone who raced any round
    const rows = [...ppl.values()].map(e => ({ ...e, tot: e.v.reduce((s, x) => s + (x || 0), 0) })).sort((a, b) => b.tot - a.tot);
    $('tplayers').innerHTML = '<tr><th>Player (taps)</th>' + rounds.map((_, i) => `<th>${rname(i)}</th>`).join('') + '<th>Total</th></tr>' + rows.map(e => `<tr><td><i class="tdot" style="background:${TEAMS[e.team].c}"></i>${esc(e.name)}</td>` + rounds.map((_, i) => `<td>${e.v[i] === undefined ? '–' : e.v[i]}</td>`).join('') + `<td class="tot">${e.tot}</td></tr>`).join('');
    $('certs').onclick = () => KIT.awards(top.map(t => ({ award: 'Champion Team', name: 'Team ' + t.name, detail: `Winners of Reindeer Race with ${t.tot} points over ${R}${rs}`, tier: 0 })).concat(rows.filter(e => e.tot > 0).slice(0, 3).map((e, i) => ({ award: ['Fastest Fingers', 'Silver Hooves', 'Bronze Hooves'][i], name: e.name, detail: `${e.tot} taps over ${R}${rs} for Team ${TEAMS[e.team].name}`, tier: i }))), 'Reindeer Race');
    $('final').classList.add('on'); for (let i = 0; i < 150; i++) dust.push({ x: rand(0, W), y: rand(-300, 0), vx: rand(-30, 30), vy: rand(150, 280), r: rand(4, 8), t: 0, life: 4, c: st[i % st.length].c, conf: true });
    players.forEach(p => { const k = st.findIndex(t => t.i === p.team); send(p, { t: 'final', place: top.some(t => t.i === p.team) ? 1 : k + 1 }); });
  }
  const go = () => { KIT.lobby.close(); $('end').classList.remove('on'); $('final').classList.remove('on'); KIT.intro('Reindeer Race', 'TAP TAP TAP!', '#ff4d7a').then(begin); };
  $('start').onclick = go; $('again').onclick = go; $('finish').onclick = final; $('newgame').onclick = () => { rounds = []; go(); }; KIT.muteButton($('mute'));
  KIT.gameMenu({ voice: 'reindeer', howTo: "<ol><li>Scan the code and type your name. You join one of 4 reindeer teams.</li><li>When the race starts, tap your phone as fast as you can!</li><li>Every tap pushes your team's reindeer forward.</li><li>The race takes about half a minute, longer with more players. The first reindeer to the finish wins.</li></ol>", players: () => [...players.values()].map(p => ({ id: p.id, name: p.name })), kick: id => { const p = players.get(id); if (!p) return; if (p.conn && net) net.kick(p.conn); else { players.delete(id); lobby(); KIT.lobby.set(players.size); } }, state: () => state === 'count' || state === 'race' ? 'live' : state === 'end' || state === 'final' ? 'done' : 'idle', onPause: on => players.forEach(p => send(p, { t: 'pause', on })), restart: () => { if (state === 'final') rounds = []; begin(); } });

  function step(dt) {
    T += dt;
    if (state === 'race') {
      raceT += dt;
      players.forEach(p => { if (p.bot && Math.random() < p.rate * dt) tap(p, 1); });
      if (!stretch && !finished && TEAMS.some(t => t.p > .75)) { stretch = true; banner('Final stretch!', 1400); SFX.play('dab'); }
      if ((posT -= dt) < 0) { posT = .25; TEAMS.forEach(t => t.top = [...players.values()].filter(p => p.team === t.i && p.taps).sort((a, b) => b.taps - a.taps).slice(0, 3).map(p => ({ name: p.name, taps: p.taps }))); $('top').innerHTML = top(5).map(p => `<li><span style="color:${TEAMS[p.team].c}">${esc(p.name)}</span><span>${p.taps}</span></li>`).join('');
        const rank = [...TEAMS].sort((a, b) => b.p - a.p); players.forEach(p => { const r = rank.indexOf(TEAMS[p.team]) + 1; if (p.rank !== r) { p.rank = r; send(p, { t: 'pos', r }); } }); }
    }
    let avg = 0; TEAMS.forEach(t => { t.speed = (t.speed || 0) * Math.exp(-dt * 3) + t.v * (1 - Math.exp(-dt * 3)) / Math.max(dt, .001) * .5 / Math.max(1, size(t.i)); t.v = 0; avg += t.speed / 4;
      if (t.speed > .5 && Math.random() < t.speed * dt * 3) dust.push({ x: START + t.p * (FINISH - START) - 40, y: laneY(t.i) + 40, vx: rand(-160, -60), vy: rand(-80, -20), r: rand(3, 7), t: 0, life: .6, c: '#ffffff' }); });
    scroll += Math.min(avg, 8) * 40 * dt;
    const lead = leader(); if (lead && Math.random() < 30 * dt) dust.push({ x: START + lead.p * (FINISH - START) + rand(-50, 30), y: laneY(lead.i) + rand(-60, 20), vx: rand(-90, -40), vy: rand(-20, 20), r: rand(2, 4), t: 0, life: .7, c: '#ffe27a' });
    for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.t > d.life) dust.splice(i, 1); }
    flakes.forEach(f => { f.y += f.s * dt; f.x += Math.sin(T + f.w) * 12 * dt; if (f.y > H) { f.y = -4; f.x = rand(0, W); } });
  }

  // ---------- drawing ----------
  const leader = () => state === 'race' ? TEAMS.reduce((a, t) => !t.place && t.p > .02 && (!a || t.p > a.p) ? t : a, null) : null;
  function crown(x, y) { g.fillStyle = '#ffd34d'; g.strokeStyle = '#b8860b'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 16, y + 10); g.lineTo(x - 18, y - 8); g.lineTo(x - 8, y); g.lineTo(x, y - 12); g.lineTo(x + 8, y); g.lineTo(x + 18, y - 8); g.lineTo(x + 16, y + 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff4d6a'; g.beginPath(); g.arc(x, y + 3, 3, 0, 7); g.fill(); }
  function reindeer(t) {
    const x = START + t.p * (FINISH - START), y = laneY(t.i), run = Math.min(1, t.speed / 3), ph = T * (4 + run * 14) + t.phase, bob = Math.sin(ph * 2) * 4 * run;
    g.fillStyle = '#2a174822'; g.beginPath(); g.ellipse(x, y + 44, 58, 9, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y - bob); g.lineCap = 'round';
    g.strokeStyle = '#5a3520'; g.lineWidth = 3; g.beginPath(); g.moveTo(-88, -2); g.lineTo(-30, 0); g.stroke();
    g.strokeStyle = '#c9a13b'; g.lineWidth = 4; g.beginPath(); g.moveTo(-160, 36); g.lineTo(-84, 36); g.quadraticCurveTo(-70, 36, -72, 22); g.stroke();
    g.fillStyle = t.c; g.beginPath(); g.moveTo(-156, -24); g.lineTo(-120, -14); g.lineTo(-90, -16); g.quadraticCurveTo(-80, 10, -96, 26); g.lineTo(-150, 26); g.quadraticCurveTo(-162, 0, -156, -24); g.fill();
    g.strokeStyle = '#ffe27a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffffff44'; g.fillRect(-148, -10, 50, 5);
    g.fillStyle = '#ffe27a'; g.fillRect(-140, -40, 22, 18); g.fillStyle = '#fff'; g.fillRect(-131, -40, 4, 18); g.fillStyle = '#7d8bff'; g.fillRect(-116, -34, 16, 12);
    const leg = (lx, off, back) => { const a = Math.sin(ph + off) * .7 * (run + .15); g.strokeStyle = back ? '#6b4128' : '#7d4d30'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(lx, 8); const kx = lx + Math.sin(a) * 18, ky = 26; g.lineTo(kx, ky); g.lineTo(kx + Math.sin(a * 1.4) * 10, 42); g.stroke(); g.fillStyle = '#2a1748'; g.beginPath(); g.arc(kx + Math.sin(a * 1.4) * 10, 43, 5, 0, 7); g.fill(); };
    leg(-30, 3.1, 1); leg(22, 0, 1);
    let gr = g.createLinearGradient(0, -30, 0, 20); gr.addColorStop(0, '#a86a43'); gr.addColorStop(1, '#7d4d30');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, -2, 46, 24, 0, 0, 7); g.fill();                              // body
    g.fillStyle = '#e8c9a8'; g.beginPath(); g.ellipse(4, 12, 30, 9, 0, 0, 7); g.fill();                          // belly
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-46, -12, 9, 7, -.5, 0, 7); g.fill();                        // tail
    g.fillStyle = t.c; g.beginPath(); g.roundRect(-20, -26, 36, 30, 8); g.fill(); g.fillStyle = '#ffffff66'; g.fillRect(-20, -20, 36, 4);   // team blanket
    leg(-20, 0, 0); leg(32, 3.1, 0);
    g.fillStyle = '#8f5a39'; g.beginPath(); g.moveTo(30, -14); g.quadraticCurveTo(50, -40, 52, -52); g.lineTo(66, -46); g.quadraticCurveTo(56, -20, 42, 0); g.fill();   // neck
    g.fillStyle = t.c; g.beginPath(); g.roundRect(34, -26, 24, 10, 5); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(46, -14, 5, 0, 7); g.fill();          // scarf + bell
    g.fillStyle = '#a86a43'; g.beginPath(); g.ellipse(64, -54, 20, 13, .25, 0, 7); g.fill();                    // head
    g.fillStyle = '#e8c9a8'; g.beginPath(); g.ellipse(78, -48, 10, 8, .3, 0, 7); g.fill();
    g.fillStyle = t.i === 0 ? '#ff3b4f' : '#2a1748'; g.beginPath(); g.arc(87, -47, t.i === 0 ? 6 : 4, 0, 7); g.fill();
    if (t.i === 0) { const n = g.createRadialGradient(87, -47, 0, 87, -47, 18); n.addColorStop(0, '#ff3b4f88'); n.addColorStop(1, '#ff3b4f00'); g.fillStyle = n; g.fillRect(69, -65, 36, 36); }
    g.fillStyle = '#2a1748'; g.beginPath(); g.arc(66, -58, 2.6, 0, 7); g.fill();
    g.fillStyle = '#7d4d30'; g.beginPath(); g.ellipse(52, -64, 8, 4, -.8, 0, 7); g.fill();                       // ear
    g.strokeStyle = '#5a3520'; g.lineWidth = 4; g.beginPath();                                                    // antlers
    [[58, -64, 46, -96], [52, -82, 36, -88], [50, -90, 56, -104], [66, -66, 70, -98], [68, -84, 82, -92], [69, -92, 64, -106]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.lineTo(c, d); });
    g.stroke(); g.restore();
    g.font = '400 38px Lilita, sans-serif'; g.textAlign = 'left'; const lw = Math.max(g.measureText(t.name).width, 120) + 28;
    g.fillStyle = '#2a1748e6'; g.beginPath(); g.roundRect(8, y - 44, lw, 84, 16); g.fill(); g.fillStyle = t.c; g.beginPath(); g.roundRect(8, y - 44, 10, 84, [16, 0, 0, 16]); g.fill();
    g.fillStyle = '#fff'; g.fillText(t.name, 30, y - 8);
    g.font = '800 22px Jakarta, sans-serif'; g.fillStyle = '#ffd2a6'; g.fillText(size(t.i) + ' players', 30, y + 26);
    // the team's three best tappers trail behind the sleigh, with their tap counts
    if (t.top && t.top.length) { g.font = '800 24px Jakarta, sans-serif'; g.textAlign = 'right'; const wd = Math.max(...t.top.map(p => g.measureText(p.name + '   ' + p.taps).width)) + 16, rx = x - 178;
      if (rx - wd > lw + 22) t.top.forEach((p, k) => { const ty = y - 18 + k * 30; g.globalAlpha = k ? .85 : 1; g.fillStyle = '#2a1748cc'; g.beginPath(); g.roundRect(rx - wd - 14, ty - 22, wd + 24, 28, 14); g.fill();
        g.fillStyle = t.c; g.beginPath(); g.arc(rx - wd - 2, ty - 8, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(p.name, rx - wd + 8, ty); g.fillStyle = '#ffd2a6'; g.textAlign = 'right'; g.fillText(String(p.taps), rx + 2, ty); }); g.globalAlpha = 1; }
    if (t === leader()) crown(x + 62, y - 122 + Math.sin(T * 6) * 5 - bob);
    if (t.place) { g.font = '400 30px Lilita'; g.fillStyle = t.c; g.textAlign = 'center'; g.fillText(['', '1st', '2nd', '3rd', '4th'][t.place], FINISH + 120, y + 10); }
  }
  function tile(c, f, y = 0) { const o = -((scroll * f) % (W * 2)); g.drawImage(c, o, y); g.drawImage(c, o + W * 2, y); }
  function arch() {
    g.fillStyle = '#2a1748'; g.fillRect(FINISH + 18, 330, 8, 120); g.fillRect(FINISH + 62, 330, 8, 120);
    g.fillStyle = '#ff4d7a'; g.beginPath(); g.roundRect(FINISH - 20, 300, 128, 44, 12); g.fill();
    g.font = '400 30px Lilita'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('FINISH', FINISH + 44, 333);
    for (let i = 0; i < 7; i++) { const on = (Math.floor(T * 3) + i) % 2; g.fillStyle = on ? '#ffe27a' : '#ffffff66'; g.beginPath(); g.arc(FINISH - 10 + i * 18, 296, 4, 0, 7); g.fill(); }
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1748'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(sc, 0, 0, sc, ox, oy); g.drawImage(sky, 0, 0); tile(far, .15); tile(mid, .35); tile(pines, .7); g.drawImage(track, 0, 0); arch();
    for (let i = 0; i < 28; i++) { const u = (i + .5) / 28, x = u * W, y = 18 + Math.sin(u * Math.PI * 5) ** 2 * 40, on = (Math.floor(T * 2.5) + i) % 3, c = ['#ff4d6a', '#ffd34d', '#2fc27a', '#3fa9ff'][i % 4];
      if (i) { const pu = (i - .5) / 28; g.strokeStyle = '#1b0f30'; g.lineWidth = 2; g.beginPath(); g.moveTo(pu * W, 18 + Math.sin(pu * Math.PI * 5) ** 2 * 40); g.lineTo(x, y); g.stroke(); }
      if (on) { const gl = g.createRadialGradient(x, y + 9, 0, x, y + 9, 24); gl.addColorStop(0, c + 'aa'); gl.addColorStop(1, c + '00'); g.fillStyle = gl; g.fillRect(x - 24, y - 15, 48, 48); }
      g.fillStyle = on ? c : '#4a3a5a'; g.beginPath(); g.ellipse(x, y + 9, 5, 9, 0, 0, 7); g.fill(); }
    TEAMS.forEach(reindeer);
    dust.forEach(d => { g.globalAlpha = d.conf ? 1 : 1 - d.t / d.life; g.fillStyle = d.c; if (d.conf) { g.save(); g.translate(d.x, d.y); g.rotate(d.t * 5 + d.r); g.fillRect(-d.r, -d.r / 2, d.r * 2, d.r); g.restore(); } else { g.beginPath(); g.arc(d.x, d.y, d.r * (1 + d.t * 2), 0, 7); g.fill(); } });
    g.globalAlpha = 1; g.drawImage(vig, 0, 0);
    g.globalAlpha = 1; g.fillStyle = '#fff'; flakes.forEach(f => { g.globalAlpha = .4 + f.r / 6; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  }
  lobby();
  (function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; step(KIT.paused ? 0 : dt); draw(); requestAnimationFrame(loop); })(last);
  window.__rr = { TEAMS, players, begin, get state() { return state; }, get rounds() { return rounds; } };
})();
