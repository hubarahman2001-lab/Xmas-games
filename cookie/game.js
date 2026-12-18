/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
window.KIT_LOBBY_SONG = 'wish'; // lobby music = this game's own carol
// Cookie Rush: the oven pops out a random shape; only players holding that shape tap. 3 teams race to 15 (3 rounds) or to 50 (1 round).
(() => {
  window.KIT_MAX = 60;
  const { SFX, MUSIC, esc, rand } = KIT, $ = id => document.getElementById(id), OPEN = 2;   // a cookie stays out 2s; with the result (0.7s) and the gap (0.6-1.2s) a new cookie comes every 3.3-3.9s
  const TEAMS = [['Gingerbread', '#c8742f'], ['Sugarplum', '#b45cc7'], ['Peppermint', '#e2384f']].map(([name, c], i) => ({ name, c, i, score: 0 }));
  const players = new Map(); let net, popN = 0, shown = new Set(), state = 'lobby', phase = 'wait', cur = null, showAt = 0, round = 0, n = 0, timer = 0, bag = [], rounds = [];   // rounds: one record per finished round, for the totals
  const MODES = { a: { goal: 15, rounds: 3 }, b: { goal: 50, rounds: 1 } }; let mode = MODES.a, GOAL = 15;   // the two ways to play, picked in the lobby
  const size = t => [...players.values()].filter(p => p.team === t).length;
  const r1 = x => Math.round(x * 10) / 10, rname = i => (rounds.length > 4 ? 'R' : 'Round ') + (i + 1), rlabel = k => mode.rounds > 1 ? 'Round ' + k + ' of ' + mode.rounds : 'Race to ' + mode.goal;
  // totals over every finished round: points added up; equal points go to the team that won more rounds
  const standings = () => TEAMS.filter(t => rounds.some(r => r.n[t.i])).map(t => ({ ...t, tot: r1(rounds.reduce((s, r) => s + r.t[t.i], 0)), wins: rounds.filter(r => r.w === t.i).length })).sort((a, b) => b.tot - a.tot || b.wins - a.wins);
  const icon = (shape, fill = '#ffe9b8') => `<path d="${shapePath(shape)}" fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
  const cookie = shape => `<defs><radialGradient id="cg" cx="40%" cy="35%"><stop offset="0" stop-color="#f8d596"/><stop offset="1" stop-color="#c98a3e"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#cg)" stroke="#a8692c" stroke-width="2.5"/>${[[24, 30], [70, 26], [76, 66], [30, 74], [52, 86], [14, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#a8692c99"/>`).join('')}
    <g transform="translate(14 14) scale(.72)">${icon(shape, '#ffe0a3')}</g>`;
  const burnt = `<circle cx="50" cy="50" r="48" fill="#2a1a12" stroke="#120a06" stroke-width="3"/><path d="M26 34l14 10-6 12 14 8M72 30l-8 16 12 10M60 74l-12-6-10 10" stroke="#5a3a28" stroke-width="3" fill="none"/>
    <path d="M38 10c-6-10 6-14 0-24M54 12c-6-10 6-14 0-24M70 12c-6-10 6-14 0-24" stroke="#9a9a9a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7" transform="translate(0 6)"/>`;
  const runner = c => { const id = 'gb' + c.slice(1), limb = (d, w) => `<path d="${d}" stroke="#7a3f17" stroke-width="${w + 4}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="url(#${id})" stroke-width="${w}" stroke-linecap="round" fill="none"/>`, zig = (x, y, r) => `<path d="M${x - 6} ${y}l3 -3l3 3l3 -3l3 3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${r} ${x} ${y})"/>`;
    return `<svg viewBox="0 0 80 96"><defs><radialGradient id="${id}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#e9a25c"/><stop offset=".6" stop-color="#c8742f"/><stop offset="1" stop-color="#9c5422"/></radialGradient></defs>
    <ellipse cx="40" cy="92" rx="22" ry="4" fill="#0004"/>${limb('M33 60L24 84', 13)}${limb('M47 60L56 84', 13)}${limb('M28 40L10 50', 12)}${limb('M52 40L70 50', 12)}
    <rect x="24" y="31" width="32" height="34" rx="14" fill="url(#${id})" stroke="#7a3f17" stroke-width="2"/><circle cx="40" cy="19" r="15" fill="url(#${id})" stroke="#7a3f17" stroke-width="2"/>
    <circle cx="40" cy="19" r="11.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".9"/>${zig(12, 50, 60)}${zig(68, 50, -60)}${zig(24, 80, -20)}${zig(56, 80, 20)}
    <circle cx="35" cy="17" r="2.6" fill="#fff"/><circle cx="45" cy="17" r="2.6" fill="#fff"/><circle cx="35.6" cy="17.4" r="1.4" fill="#2b1608"/><circle cx="45.6" cy="17.4" r="1.4" fill="#2b1608"/>
    <circle cx="31" cy="22" r="2.6" fill="#ff7a8a" opacity=".55"/><circle cx="49" cy="22" r="2.6" fill="#ff7a8a" opacity=".55"/><path d="M35 23q5 5 10 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M40 32l-8-5v10zM40 32l8-5v10z" fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="40" cy="32" r="2.8" fill="${c}" stroke="#fff" stroke-width="1.6"/>
    <circle cx="40" cy="44" r="3.8" fill="${c}" stroke="#fff" stroke-width="1.4"/><circle cx="39" cy="43" r="1.1" fill="#fff8"/><circle cx="40" cy="55" r="3.6" fill="#fff"/><circle cx="39" cy="54" r="1.1" fill="#fff"/>
    <path d="M28 36q-2 10 0 22" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="2.5 3" opacity=".8"/><path d="M52 36q2 10 0 22" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="2.5 3" opacity=".8"/></svg>`; };

  function lobby() {
    const card = t => `<div class="tray"><h2><span><span class="dot" style="--c:${t.c}"></span>${t.name}</span><em>${size(t.i)} ${size(t.i) === 1 ? "baker" : "bakers"}</em></h2><div class="chips">${[...players.values()].filter(p => p.team === t.i)
      .map(p => `<span class="chip"><svg viewBox="0 0 100 100">${icon(p.shape)}</svg>${esc(p.name)}</span>`).join('') || '<p class="wait">Waiting for bakers...</p>'}</div></div>`;
    $('tl').innerHTML = TEAMS.slice(0, 2).map(card).join(''); $('tr').innerHTML = TEAMS.slice(2).map(card).join('');
    KIT.fitChips($('lobby'), '.tray');
    $('start').disabled = players.size < 2;
  }
  function track() {
    $('track').innerHTML = TEAMS.map(t => `<div class="lane" style="--c:${t.c}"><div class="fill" id="fl${t.i}"></div><div class="road"></div>${[.25, .5, .75].map(k => `<i class="candy" style="left:calc(16px + (100% - 150px) * ${k} + 40px)"></i>`).join('')}<h3><span><span class="dot" style="--c:${t.c}"></span>${t.name}</span><b id="s${t.i}">0</b></h3><div class="finish"></div><div class="feed" id="f${t.i}"></div><div class="runner" id="r${t.i}" style="left:12px">${runner(t.c)}</div></div>`).join('');
  }
  const send = (p, m) => p.conn && net.send(p.conn, m);
  // Fair shapes: every team holds exactly the same set of shapes, as many as the smallest team has players (up to 8).
  // So every shape that is in play comes out of the oven, and a team with one more person does not get more chances.
  let inUse = [];
  function assign() {
    const teams = TEAMS.map(t => [...players.values()].filter(p => p.team === t.i)).filter(m => m.length);
    inUse = SHAPE_NAMES.slice(0, Math.max(1, Math.min(SHAPE_NAMES.length, ...teams.map(m => m.length))));
    teams.forEach(m => m.forEach((p, i) => { const sh = inUse[i % inUse.length]; if (p.shape !== sh) { p.shape = sh; if (p.conn) hello(p); } }));
  }
  function add(id, conn, name, bot) {
    const team = [0, 1, 2].sort((a, b) => size(a) - size(b))[0], mates = [...players.values()].filter(p => p.team === team), held = s => mates.filter(p => p.shape === s).length,
      shape = (inUse.length ? inUse : SHAPE_NAMES).slice().sort((a, b) => held(a) - held(b))[0];
    const p = { id, conn, name: String(name || 'Baker').slice(0, 12), team, shape, bot, best: 0 }; players.set(id, p);
    if (state === 'lobby') assign();
    hello(p); SFX.play('join'); lobby(); KIT.lobby.set(players.size, p.name);
  }
  // (also sent again to a phone that dropped and came back; live = a round is already running)
  function hello(p) { send(p, { t: 'hello', team: TEAMS[p.team].name, color: TEAMS[p.team].c, shape: p.shape, live: state === 'play' }); if (state === 'count') send(p, { t: 'go' }); if (KIT.paused) send(p, { t: 'pause', on: true }); }
  net = NET.host({
    nameOf: id => (players.get(id) || {}).name,   // so the big screen can say who is reconnecting
    ready: code => { KIT.showJoin($('qr'), $('code'), $('link'), 'phone.html', code); KIT.lobby.open($('net')); },
    error: e => { $('net').textContent = 'Could not open a room (' + e.type + '). Check the internet and reload.'; },
    data: (conn, d) => {
      const p = players.get(conn.peer);
      if (d.t === 'name') { if (!p) { if (players.size >= 60) return net.send(conn, { t: 'full' }); add(conn.peer, conn, d.name); } else hello(p); return; }
      if (p && d.t === 'tap') tap(p);
    },
    leave: conn => { players.delete(conn.peer); if (state === 'lobby') assign(); lobby(); KIT.lobby.set(players.size); },
  });
  for (let i = 0, b = +new URLSearchParams(location.search).get('bots') || 0; i < b; i++) add('bot' + i, null, ['Jingle', 'Pip', 'Tinsel', 'Sprout', 'Clove', 'Fizz', 'Nutmeg', 'Holly'][i % 8] + (i > 7 ? i : ''), true);

  // ---------- rounds ----------
  // what one mistake really costs the team (half a point, a little less in a bigger team so team size stays fair)
  const loseOf = p => { const sm = Math.max(1, Math.min(...TEAMS.map(t => size(t.i)).filter(Boolean))); return Math.round(.5 * sm / Math.max(1, size(p.team)) * 10) / 10; };
  function tap(p) {
    if (state !== 'play' || KIT.paused || p.tapped || phase === 'result' || (phase !== 'show' && p.shape === cur)) return; p.tapped = true;
    const ok = phase === 'show' && cur && cur !== 'burnt' && p.shape === cur, rt = (KIT.now() - showAt) / 1000;
    p.pts = ok ? (rt < .8 ? 3 : rt < 1.5 ? 2 : 1) : -1; if (ok && (!p.best || rt < p.best)) p.best = rt;
    // Everyone sees who just scored or lost a point: the player's name in their team colour, on the oven
    { const w = $('window'), n = document.createElement('div'); n.className = 'pop ' + (p.pts > 0 ? 'up' : 'down'); n.style.setProperty('--c', TEAMS[p.team].c);
      n.style.left = '50%'; n.style.top = (14 + (popN++ % 6) * 11) + '%'; n.innerHTML = esc(p.name) + ' <b>' + (p.pts > 0 ? '+' + p.pts : '\u2212' + loseOf(p)) + '</b>';
      const live = w.querySelectorAll('.pop'); if (live.length > 6) { const old = [...live].find(e => e.classList.contains('up')) || live[0]; old.remove(); }
      w.appendChild(n); setTimeout(() => n.remove(), 1700); }
    send(p, { t: 'res', ok, pts: p.pts }); SFX.score(p.pts);
  }
  // At least one burnt cookie every game, at a random moment: a random round and a random cookie (4th to 9th) are picked when the game
  // starts, and if no burnt cookie has come out by then, that one is burnt. It also comes before any team can reach the goal, so it can't be missed.
  let due = null, bn = 0;   // due: { r: round, c: cookie }; bn: burnt cookies so far this round
  const owed = () => !!due && !bn && !rounds.some(r => r.b) && rounds.length + 1 === due.r && (round >= due.c || Math.max(...TEAMS.map(t => t.score)) + 3 >= GOAL);
  function pick() {
    // A shuffled bag of the shapes in play: each one comes out once before any repeats, so nobody's shape is skipped.
    if (round > 3 && cur !== 'burnt' && (Math.random() < .15 || owed())) { bn++; return 'burnt'; }   // decided first, so a burnt cookie never uses up a shape from the bag
    const heldNow = new Set([...players.values()].map(p => p.shape));   // never pull out a shape nobody holds any more
    bag = bag.filter(x => heldNow.has(x));
    if (!bag.length) bag = inUse.filter(x => heldNow.has(x)).sort(() => Math.random() - .5);
    if (!bag.length) bag = [...heldNow];
    let k = bag.findIndex(s => s !== cur); if (k < 0) k = 0;
    const s = bag.splice(k, 1)[0] || 'Star';
    return s;
  }
  function wait() {
    phase = 'wait'; cur = cur === 'burnt' ? null : cur; $('window').classList.add('off'); $('big').classList.remove('on'); $('shapeName').textContent = '';
    players.forEach(p => { p.tapped = false; p.pts = 0; }); timer = KIT.after(rand(600, 1200), show);
  }
  function show() {
    round++; cur = pick(); if (cur !== 'burnt') shown.add(cur); phase = 'show'; showAt = KIT.now(); $('roundTxt').textContent = rlabel(rounds.length + 1) + ' · Cookie ' + round;
    $('big').innerHTML = cur === 'burnt' ? burnt : cookie(cur); $('shapeName').textContent = cur === 'burnt' ? '' : cur;
    $('window').classList.remove('off'); $('big').classList.add('on'); SFX.play(cur === 'burnt' ? 'coal' : 'dab'); if (cur === 'burnt') setTimeout(() => KIT.shake(document.querySelector('.oven'), 12), 300);
    const bar = $('timeBar'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; requestAnimationFrame(() => { bar.style.transition = `transform ${OPEN}s linear`; bar.style.transform = 'scaleX(0)'; });
    players.forEach(p => { if (!p.bot) return; if (p.shape === cur && Math.random() < .9) KIT.after(rand(350, 2200), () => tap(p)); else if (Math.random() < .04) KIT.after(rand(200, 2000), () => tap(p)); });
    timer = KIT.after(OPEN * 1000, result);
  }
  function result() {
    phase = 'result'; let won = null; players.forEach(p => { if (p.pts > 0) p.rp = (p.rp || 0) + p.pts; else if (p.pts < 0) p.rp = (p.rp || 0) - .5; });   // each player's own points, for the results table
    const smallest = Math.max(1, Math.min(...TEAMS.map(t => size(t.i)).filter(Boolean)));
    TEAMS.forEach(t => {
      const m = [...players.values()].filter(p => p.team === t.i), holders = m.filter(p => p.shape === cur);
      const gain = holders.length ? holders.reduce((a, p) => a + Math.max(0, p.pts), 0) / holders.length : 0, loss = Math.min(2, m.filter(p => p.pts < 0).length * .5 * smallest / Math.max(1, m.length));   // a bigger team is not punished more for having more people
      const d = Math.round((gain - loss) * 10) / 10; t.score = Number.isFinite(d) ? Math.max(0, Math.round((t.score + d) * 10) / 10) : t.score;
      if (d > 0) { const r = $('r' + t.i); r.classList.remove('jump'); void r.offsetWidth; r.classList.add('jump'); KIT.bump($('s' + t.i)); }
      $('s' + t.i).textContent = t.score; $('r' + t.i).style.left = `calc(12px + (100% - 150px) * ${Math.min(1, t.score / GOAL)})`; $('fl' + t.i).style.width = `calc(60px + (100% - 150px) * ${Math.min(1, t.score / GOAL)})`;
      const f = $('f' + t.i); f.innerHTML = d ? `<i class="dot" style="--c:${t.c}"></i><b class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' + d : d}</b>` : ''; f.classList.toggle('on', !!d); setTimeout(() => f.classList.remove('on'), 1800);
      if (size(t.i) > 0 && t.score >= GOAL && (!won || t.score > won.score)) won = t;
    });
    if (won && TEAMS.some(t => t !== won && size(t.i) > 0 && t.score === won.score)) { won = null; banner('Tie! Keep baking!', 1600); }   // a tie at the top: the next cookies decide
    if (won && inUse.some(x => !shown.has(x) && [...players.values()].some(p => p.shape === x))) won = null;   // nobody wins before every shape in play has come out of the oven once
    timer = KIT.after(700, won ? end : wait);
  }
  function banner(t, ms) { const b = $('banner'); b.textContent = t; b.style.fontSize = String(t).length > 5 ? '6.5rem' : ''; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms); }
  function begin() {
    bn = 0; if (!rounds.length) due = { r: 1 + Math.floor(Math.random() * mode.rounds), c: 4 + Math.floor(Math.random() * 6) };   // a new game: pick when its sure burnt cookie comes
    KIT.track('cookie-round'); SFX.unlock(); KIT.clearAfter(); assign(); shown = new Set(); round = 0; cur = null; bag = []; TEAMS.forEach(t => t.score = 0); players.forEach(p => { p.best = 0; p.rp = 0; send(p, { t: 'go' }); });
    track(); $('lobby').classList.remove('on'); $('end').classList.remove('on'); $('final').classList.remove('on'); $('play').classList.add('on'); state = 'count'; GOAL = mode.goal; $('roundTxt').textContent = rlabel(rounds.length + 1);
    [3, 2, 1].forEach((k, i) => KIT.after(i * 900, () => { banner(k, 700); SFX.play('tick'); }));
    KIT.after(2700, () => { banner('Bake!', 700); state = 'play'; SFX.play('start'); MUSIC.play('wish'); wait(); });
  }
  function end() {
    state = 'end'; MUSIC.stop(); SFX.play('win'); const rank = t => size(t.i) > 0 ? (t.score || 0) : -1, order = [...TEAMS].sort((a, b) => rank(b) - rank(a));   // a team with nobody left can never place first
    $('winner').innerHTML = `Team <span style="color:${order[0].c}">${order[0].name}</span> wins!`;
    $('podium').innerHTML = [order[1], order[0], order[2]].map((t, k) => `<div style="background:${t.c};height:${[110, 150, 80][k]}px"><b>${t.score}</b>${t.name}</div>`).join('');
    const best = [...players.values()].filter(p => p.best).sort((a, b) => a.best - b.best).slice(0, 3);
    $('best').innerHTML = '<li><b>Fastest fingers</b></li>' + best.map(p => `<li><span style="color:${TEAMS[p.team].c}">${esc(p.name)}</span> (${p.shape}): ${p.best.toFixed(2)}s</li>`).join('');
    rounds.push({ w: order[0].i, b: bn, t: TEAMS.map(t => t.score), n: TEAMS.map(t => size(t.i)), p: [...players.values()].map(p => ({ id: p.id, name: p.name, team: p.team, v: r1(p.rp || 0) })) });
    const more = rounds.length < mode.rounds; $('roundLbl').textContent = rlabel(rounds.length); $('again').textContent = 'Bake round ' + (rounds.length + 1); $('again').style.display = more ? '' : 'none';
    $('finish').textContent = more ? 'End game' : 'Final results'; $('totals').style.display = mode.rounds > 1 ? '' : 'none';
    $('totals').innerHTML = 'Total after ' + rounds.length + (rounds.length > 1 ? ' rounds: ' : ' round: ') + standings().map(t => `<span style="color:${t.c}">${t.name} ${t.tot}</span>`).join(', ');
    $('end').classList.add('on'); KIT.confetti([order[0].c, '#ffe0a3', '#ff8fb1', '#fff']); players.forEach(p => send(p, { t: 'end', win: p.team === order[0].i, more: rounds.length < mode.rounds }));
  }
  $('lights').innerHTML = '<path d="' + Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${i * 66.7} ${8 + (i % 2) * 22}`).join('') + '" stroke="#1c0d07" stroke-width="3" fill="none"/>' + Array.from({ length: 24 }, (_, i) => `<circle cx="${i * 66.7 + 33}" cy="${30}" r="8" fill="${['#ff4d6a', '#ffd34d', '#3fd17a', '#4fb3ff'][i % 4]}" style="filter:drop-shadow(0 0 6px ${['#ff4d6a', '#ffd34d', '#3fd17a', '#4fb3ff'][i % 4]})"/>`).join('');
  function final() {
    state = 'final'; $('end').classList.remove('on'); SFX.play('win');
    const st = standings(), top = st.filter(t => t.tot === st[0].tot && t.wins === st[0].wins), R = rounds.length, rs = R > 1 ? ' rounds' : ' round';
    $('fwin').innerHTML = top.length > 1 ? 'A tie: ' + top.map(t => `<span style="color:${t.c}">${t.name}</span>`).join(' and ') + '!' : `Team <span style="color:${st[0].c}">${st[0].name}</span> wins the game!`;
    $('fsub').textContent = mode.rounds > 1 ? 'Total points after ' + R + rs : 'One round to ' + mode.goal + ' points';
    $('fpod').innerHTML = [st[1], st[0], st[2]].map((t, k) => t ? `<div style="background:${t.c};height:${[110, 150, 80][k]}px"><b>${t.tot}</b>${t.name}</div>` : '').join('');
    $('tteams').innerHTML = '<tr><th>Team</th>' + rounds.map((_, i) => `<th>${rname(i)}</th>`).join('') + '<th>Total</th></tr>' + st.map(t => `<tr><td><i class="tdot" style="background:${t.c}"></i>${t.name}</td>` + rounds.map(r => `<td class="${r.w === t.i ? 'won' : ''}">${r.n[t.i] ? r.t[t.i] : '–'}</td>`).join('') + `<td class="tot">${t.tot}</td></tr>`).join('');
    const ppl = new Map(); rounds.forEach((r, i) => r.p.forEach(q => { const e = ppl.get(q.id) || { name: q.name, v: [] }; e.team = q.team; e.v[i] = q.v; ppl.set(q.id, e); }));   // everyone who played any round
    const rows = [...ppl.values()].map(e => ({ ...e, tot: r1(e.v.reduce((s, x) => s + (x || 0), 0)) })).sort((a, b) => b.tot - a.tot);
    $('tplayers').innerHTML = '<tr><th>Player</th>' + rounds.map((_, i) => `<th>${rname(i)}</th>`).join('') + '<th>Total</th></tr>' + rows.map(e => `<tr><td><i class="tdot" style="background:${TEAMS[e.team].c}"></i>${esc(e.name)}</td>` + rounds.map((_, i) => `<td>${e.v[i] === undefined ? '–' : e.v[i]}</td>`).join('') + `<td class="tot">${e.tot}</td></tr>`).join('');
    $('certs').onclick = () => KIT.awards(top.map(t => ({ award: 'Champion Team', name: 'Team ' + t.name, detail: `Winners of Cookie Rush with ${t.tot} points over ${R}${rs}`, tier: 0 })).concat(rows.filter(e => e.tot > 0).slice(0, 3).map((e, i) => ({ award: ['Best Baker', 'Silver Spatula', 'Bronze Whisk'][i], name: e.name, detail: `${e.tot} points over ${R}${rs} for Team ${TEAMS[e.team].name}`, tier: i }))), 'Cookie Rush');
    $('final').classList.add('on'); KIT.confetti([st[0].c, '#ffe0a3', '#ff8fb1', '#fff']);
    players.forEach(p => { const k = st.findIndex(t => t.i === p.team); send(p, { t: 'final', place: top.some(t => t.i === p.team) ? 1 : k + 1 }); });
  }
  const go = () => { KIT.lobby.close(); $('end').classList.remove('on'); $('final').classList.remove('on'); KIT.intro('Cookie Rush', 'WATCH THE OVEN', '#c8742f').then(begin); };
  $('start').onclick = go; $('again').onclick = go; $('finish').onclick = final; $('newgame').onclick = () => { rounds = []; state = 'lobby'; $('final').classList.remove('on'); $('play').classList.remove('on'); $('lobby').classList.add('on'); lobby(); };   // back to the lobby: same players and teams, pick a game again
  document.querySelectorAll('.mode').forEach(b => b.onclick = () => { mode = MODES[b.dataset.m]; document.querySelectorAll('.mode').forEach(x => x.classList.toggle('on', x === b)); SFX.play('tick'); }); KIT.muteButton($('mute')); lobby();
  let barAt = null;   // the countdown bar freezes while paused
  KIT.gameMenu({ voice: 'cookie', howTo: '<ol><li>Scan the code and type your name. You get a cookie shape, and every team gets the same shapes.</li><li>The oven on the big screen pops out one shape at a time.</li><li>Tap your phone only when YOUR shape comes out.</li><li>Points: tap within 0.8 seconds for 3, within 1.5 seconds for 2, later for 1. Your team gets the average of everyone holding that shape.</li><li>A wrong tap, or a tap on a burnt cookie, costs your team half a point, and everyone sees your name.</li><li>Two ways to play, picked in the lobby: 3 rounds where the first team to 15 points wins each round, or 1 big round to 50 points.</li></ol>', players: () => [...players.values()].map(p => ({ id: p.id, name: p.name })), kick: id => { const p = players.get(id); if (!p) return; if (p.conn && net) net.kick(p.conn); else { players.delete(id); lobby(); KIT.lobby.set(players.size); } }, state: () => state === 'count' || state === 'play' ? 'live' : state === 'end' || state === 'final' ? 'done' : 'idle',
    onPause: on => { players.forEach(p => send(p, { t: 'pause', on })); const bar = $('timeBar');
      if (on && phase === 'show') { barAt = new DOMMatrix(getComputedStyle(bar).transform).a; bar.style.transition = 'none'; bar.style.transform = `scaleX(${barAt})`; }
      else if (!on && barAt !== null) { void bar.offsetWidth; bar.style.transition = `transform ${OPEN * barAt}s linear`; bar.style.transform = 'scaleX(0)'; barAt = null; } },
    restart: () => { if (state === 'final' || (state === 'end' && rounds.length >= mode.rounds)) rounds = []; barAt = null; phase = 'wait'; cur = null; $('window').classList.add('off'); $('big').classList.remove('on'); $('shapeName').textContent = ''; begin(); } });
  window.__ck = { players, TEAMS, begin, get state() { return state; }, get rounds() { return rounds; } };
})();
