/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Cookie Rush: the oven pops out a random shape; only players holding that shape tap. 3 teams race to 20.
(() => {
  const { SFX, MUSIC, esc, rand } = KIT, $ = id => document.getElementById(id), GOAL = 15, OPEN = 2.5;
  const TEAMS = [['Gingerbread', '#c8742f'], ['Sugarplum', '#b45cc7'], ['Peppermint', '#e2384f']].map(([name, c], i) => ({ name, c, i, score: 0 }));
  const players = new Map(); let net, state = 'lobby', phase = 'wait', cur = null, showAt = 0, round = 0, n = 0, timer = 0;
  const size = t => [...players.values()].filter(p => p.team === t).length;
  const icon = (shape, fill = '#ffe9b8') => `<path d="${shapePath(shape)}" fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
  const cookie = shape => `<defs><radialGradient id="cg" cx="40%" cy="35%"><stop offset="0" stop-color="#f8d596"/><stop offset="1" stop-color="#c98a3e"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#cg)" stroke="#a8692c" stroke-width="2.5"/>${[[24, 30], [70, 26], [76, 66], [30, 74], [52, 86], [14, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#a8692c99"/>`).join('')}
    <g transform="translate(14 14) scale(.72)">${icon(shape, '#ffe0a3')}</g>`;
  const burnt = `<circle cx="50" cy="50" r="48" fill="#2a1a12" stroke="#120a06" stroke-width="3"/><path d="M26 34l14 10-6 12 14 8M72 30l-8 16 12 10M60 74l-12-6-10 10" stroke="#5a3a28" stroke-width="3" fill="none"/>
    <path d="M38 10c-6-10 6-14 0-24M54 12c-6-10 6-14 0-24M70 12c-6-10 6-14 0-24" stroke="#9a9a9a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7" transform="translate(0 6)"/>`;
  const runner = c => `<svg viewBox="0 0 80 90"><g fill="#c8742f" stroke="#8a4a1c" stroke-width="2"><circle cx="40" cy="18" r="14"/><path d="M28 32h24l20 6-2 10-16-2 2 18 10 18-10 4-16-18-16 18-10-4 10-18 2-18-16 2-2-10z"/></g>
    <circle cx="35" cy="16" r="2.2" fill="#3b2418"/><circle cx="45" cy="16" r="2.2" fill="#3b2418"/><path d="M34 23q6 5 12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M30 34q10 6 20 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="40" cy="46" r="3" fill="${c}"/><circle cx="40" cy="56" r="3" fill="${c}"/><path d="M10 44l6-2M64 42l6 2" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`;

  function lobby() {
    $('trays').innerHTML = TEAMS.map(t => `<div class="tray"><h2><span><span class="dot" style="--c:${t.c}"></span>${t.name}</span><em>${size(t.i)} bakers</em></h2><div class="chips">${[...players.values()].filter(p => p.team === t.i)
      .map(p => `<span class="chip"><svg viewBox="0 0 100 100">${icon(p.shape)}</svg>${esc(p.name)}</span>`).join('') || '<p class="wait">Waiting for bakers...</p>'}</div></div>`).join('');
    $('start').disabled = players.size < 2;
  }
  function track() {
    $('track').innerHTML = TEAMS.map(t => `<div class="lane" style="--c:${t.c}"><div class="fill" id="fl${t.i}"></div><div class="road"></div>${[.25, .5, .75].map(k => `<i class="candy" style="left:calc(16px + (100% - 150px) * ${k} + 40px)"></i>`).join('')}<h3><span><span class="dot" style="--c:${t.c}"></span>${t.name}</span><b id="s${t.i}">0</b></h3><div class="finish"></div><div class="feed" id="f${t.i}"></div><div class="runner" id="r${t.i}" style="left:12px">${runner(t.c)}</div></div>`).join('');
  }
  const send = (p, m) => p.conn && net.send(p.conn, m);
  function add(id, conn, name, bot) {
    const team = [0, 1, 2].sort((a, b) => size(a) - size(b))[0], shape = SHAPE_NAMES[size(team) % 5];
    const p = { id, conn, name: String(name || 'Baker').slice(0, 12), team, shape, bot, best: 0 }; players.set(id, p);
    send(p, { t: 'hello', team: TEAMS[team].name, color: TEAMS[team].c, shape }); SFX.play('join'); lobby();
  }
  net = NET.host({
    ready: code => { KIT.showJoin($('qr'), $('code'), $('link'), 'phone.html', code); $('net').textContent = 'Up to 50 phones can join.'; },
    error: e => { $('net').textContent = 'Could not open a room (' + e.type + '). Check the internet and reload.'; },
    data: (conn, d) => {
      const p = players.get(conn.peer);
      if (d.t === 'name') { if (!p) { if (players.size >= 50) return net.send(conn, { t: 'full' }); add(conn.peer, conn, d.name); } return; }
      if (p && d.t === 'tap') tap(p);
    },
    leave: conn => { players.delete(conn.peer); lobby(); },
  });
  for (let i = 0, b = +new URLSearchParams(location.search).get('bots') || 0; i < b; i++) add('bot' + i, null, ['Jingle', 'Pip', 'Tinsel', 'Sprout', 'Clove', 'Fizz', 'Nutmeg', 'Holly'][i % 8] + (i > 7 ? i : ''), true);

  // ---------- rounds ----------
  function tap(p) {
    if (state !== 'play' || p.tapped || (phase !== 'show' && p.shape === cur)) return; p.tapped = true;
    const ok = phase === 'show' && cur && cur !== 'burnt' && p.shape === cur, rt = (performance.now() - showAt) / 1000;
    p.pts = ok ? (rt < .8 ? 3 : rt < 1.5 ? 2 : 1) : -1; if (ok && (!p.best || rt < p.best)) p.best = rt;
    send(p, { t: 'res', ok, pts: p.pts }); SFX.play(ok ? 'catch' : 'coal');
  }
  function pick() {
    const live = TEAMS.filter(t => size(t.i)).map(t => new Set([...players.values()].filter(p => p.team === t.i).map(p => p.shape)));
    let pool = SHAPE_NAMES.filter(s => live.every(set => set.has(s))); if (!pool.length) pool = SHAPE_NAMES.filter(s => live.some(set => set.has(s)));
    pool = pool.filter(s => s !== cur); return round > 3 && Math.random() < .15 ? 'burnt' : pool[Math.floor(Math.random() * pool.length)] || 'Star';
  }
  function wait() {
    phase = 'wait'; cur = cur === 'burnt' ? null : cur; $('window').classList.add('off'); $('big').classList.remove('on'); $('shapeName').textContent = '';
    players.forEach(p => { p.tapped = false; p.pts = 0; }); timer = setTimeout(show, rand(1200, 2300));
  }
  function show() {
    round++; cur = pick(); phase = 'show'; showAt = performance.now(); $('roundTxt').textContent = 'Cookie ' + round;
    $('big').innerHTML = cur === 'burnt' ? burnt : cookie(cur); $('shapeName').textContent = cur === 'burnt' ? 'Burnt! Do not tap!' : cur;
    $('window').classList.remove('off'); $('big').classList.add('on'); SFX.play(cur === 'burnt' ? 'coal' : 'dab'); if (cur === 'burnt') setTimeout(() => KIT.shake(document.querySelector('.oven'), 12), 300);
    const bar = $('timeBar'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; requestAnimationFrame(() => { bar.style.transition = `transform ${OPEN}s linear`; bar.style.transform = 'scaleX(0)'; });
    players.forEach(p => { if (!p.bot) return; if (p.shape === cur && Math.random() < .9) setTimeout(() => tap(p), rand(350, 2200)); else if (Math.random() < .04) setTimeout(() => tap(p), rand(200, 2000)); });
    timer = setTimeout(result, OPEN * 1000);
  }
  function result() {
    phase = 'result'; let won = null;
    TEAMS.forEach(t => {
      const m = [...players.values()].filter(p => p.team === t.i), holders = m.filter(p => p.shape === cur);
      const gain = holders.length ? holders.reduce((a, p) => a + Math.max(0, p.pts), 0) / holders.length : 0, loss = Math.min(2, m.filter(p => p.pts < 0).length * .5);
      const d = Math.round((gain - loss) * 10) / 10; t.score = Math.max(0, Math.round((t.score + d) * 10) / 10);
      if (d > 0) { const r = $('r' + t.i); r.classList.remove('jump'); void r.offsetWidth; r.classList.add('jump'); KIT.bump($('s' + t.i)); }
      $('s' + t.i).textContent = t.score; $('r' + t.i).style.left = `calc(12px + (100% - 150px) * ${Math.min(1, t.score / GOAL)})`; $('fl' + t.i).style.width = `calc(60px + (100% - 150px) * ${Math.min(1, t.score / GOAL)})`;
      const f = $('f' + t.i); f.textContent = d > 0 ? '+' + d : d < 0 ? String(d) : ''; f.style.color = d >= 0 ? '#9ff0c4' : '#ff8fa3'; f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 900);
      if (t.score >= GOAL && (!won || t.score > won.score)) won = t;
    });
    timer = setTimeout(won ? end : wait, 1000);
  }
  function banner(t, ms) { const b = $('banner'); b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms); }
  function begin() {
    KIT.track('cookie-round'); SFX.unlock(); clearTimeout(timer); round = 0; cur = null; TEAMS.forEach(t => t.score = 0); players.forEach(p => { p.best = 0; send(p, { t: 'go' }); });
    track(); $('lobby').classList.remove('on'); $('end').classList.remove('on'); $('play').classList.add('on'); state = 'count'; $('roundTxt').textContent = '';
    [3, 2, 1].forEach((k, i) => setTimeout(() => { banner(k, 700); SFX.play('tick'); }, i * 900));
    setTimeout(() => { banner('Bake!', 700); state = 'play'; SFX.play('start'); MUSIC.play('silent'); wait(); }, 2700);
  }
  function end() {
    state = 'end'; MUSIC.stop(); SFX.play('win'); const order = [...TEAMS].sort((a, b) => b.score - a.score);
    $('winner').innerHTML = `Team <span style="color:${order[0].c}">${order[0].name}</span> wins!`;
    $('podium').innerHTML = [order[1], order[0], order[2]].map((t, k) => `<div style="background:${t.c};height:${[110, 150, 80][k]}px"><b>${t.score}</b>${t.name}</div>`).join('');
    const best = [...players.values()].filter(p => p.best).sort((a, b) => a.best - b.best).slice(0, 3);
    $('best').innerHTML = '<li><b>Fastest fingers</b></li>' + best.map(p => `<li><span style="color:${TEAMS[p.team].c}">${esc(p.name)}</span> (${p.shape}): ${p.best.toFixed(2)}s</li>`).join('');
    $('certs').onclick = () => KIT.awards(best.map((p, i) => ({ award: ['Best Baker', 'Silver Spatula', 'Bronze Whisk'][i], name: p.name, detail: `${p.best.toFixed(2)}s reaction with the ${p.shape} for Team ${TEAMS[p.team].name}`, tier: i })), 'Cookie Rush');
    $('end').classList.add('on'); KIT.confetti([order[0].c, '#ffe0a3', '#ff8fb1', '#fff']); players.forEach(p => send(p, { t: 'end', win: p.team === order[0].i }));
  }
  $('lights').innerHTML = '<path d="' + Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${i * 66.7} ${8 + (i % 2) * 22}`).join('') + '" stroke="#1c0d07" stroke-width="3" fill="none"/>' + Array.from({ length: 24 }, (_, i) => `<circle cx="${i * 66.7 + 33}" cy="${30}" r="8" fill="${['#ff4d6a', '#ffd34d', '#3fd17a', '#4fb3ff'][i % 4]}" style="filter:drop-shadow(0 0 6px ${['#ff4d6a', '#ffd34d', '#3fd17a', '#4fb3ff'][i % 4]})"/>`).join('');
  const go = () => { $('end').classList.remove('on'); KIT.intro('Cookie Rush', 'WATCH THE OVEN', '#c8742f').then(begin); };
  $('start').onclick = go; $('again').onclick = go; KIT.muteButton($('mute')); lobby();
  window.__ck = { players, TEAMS, begin, get state() { return state; } };
})();
