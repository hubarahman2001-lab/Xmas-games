/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
window.KIT_LOBBY_SONG = 'deck'; // lobby music = this game's own carol
// Gift Grab: webcam hand tracking (MediaPipe), 1 or 2 players per 30-second turn, shared leaderboard.
// No camera (blocked or none)? Mouse / touch moves the sacks instead.
const { SFX, MUSIC, esc, clamp, rand } = window.KIT;
const W = 1600, H = 900, ROUND = 30, $ = id => document.getElementById(id);
const cv = $('cv'), g = cv.getContext('2d'), cam = $('cam');
let sc = 1, ox = 0, oy = 0, T = 0, last = performance.now(), state = 'menu', nPlayers = 2, timeLeft = ROUND, spawnT = 0, sleighT = 6;
let hands = null, camOn = false, lastVid = -1;
const items = [], fx = [], flakes = [], sleigh = { x: -400, on: false };
const P = [{ c: '#ffcf5a', d: '#c98a1c', x: 560, y: 720, tx: 560, ty: 720, s: 0, stun: 0, wob: 0 }, { c: '#5ff0c4', d: '#1d9c7c', x: 1040, y: 720, tx: 1040, ty: 720, s: 0, stun: 0, wob: 0 }];

function resize() { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; sc = Math.max(cv.width / W, cv.height / H); ox = (cv.width - W * sc) / 2; oy = (cv.height - H * sc) / 2; }
addEventListener('resize', resize); resize();
for (let i = 0; i < 140; i++) flakes.push({ x: rand(0, W), y: rand(0, H), r: rand(1, 3.4), s: rand(18, 60), w: rand(0, 6) });

// ---------- painted night scene (drawn once) ----------
const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
(b => {
  let gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#070523'); gr.addColorStop(.55, '#22165a'); gr.addColorStop(.8, '#4a2c78'); gr.addColorStop(1, '#6b3d86');
  b.fillStyle = gr; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 380; i++) { b.globalAlpha = rand(.2, 1); b.fillStyle = '#fff'; const r = rand(.4, 1.6); b.beginPath(); b.arc(rand(0, W), rand(0, H * .6), r, 0, 7); b.fill(); } b.globalAlpha = 1;
  gr = b.createRadialGradient(1300, 150, 10, 1300, 150, 220); gr.addColorStop(0, '#fff8e0aa'); gr.addColorStop(1, '#fff8e000'); b.fillStyle = gr; b.fillRect(1080, -70, 440, 440);
  b.fillStyle = '#fff6dc'; b.beginPath(); b.arc(1300, 150, 54, 0, 7); b.fill(); b.fillStyle = '#e9dcbc66'; [[1285, 140, 10], [1316, 168, 7], [1308, 130, 5]].forEach(([x, y, r]) => { b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); });
  const hill = (y, amp, col, seed) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W; x += 20) b.lineTo(x, y + Math.sin(x / 260 + seed) * amp + Math.sin(x / 90 + seed * 2) * amp * .25); b.lineTo(W, H); b.fill(); };
  hill(610, 40, '#3b2a6e', 1); hill(650, 30, '#5a4592', 3);
  // village: little houses with warm windows
  for (let x = 30; x < W; x += rand(90, 150)) {
    const w = rand(60, 100), h = rand(50, 90), y = 700 - rand(0, 30);
    b.fillStyle = '#2a1f52'; b.fillRect(x, y - h, w, h); b.beginPath(); b.moveTo(x - 10, y - h); b.lineTo(x + w / 2, y - h - rand(34, 50)); b.lineTo(x + w + 10, y - h); b.fill();
    b.fillStyle = '#f4f1ff'; b.beginPath(); b.moveTo(x - 12, y - h + 2); b.lineTo(x + w / 2, y - h - 46); b.lineTo(x + w + 12, y - h + 2); b.lineTo(x + w + 4, y - h + 8); b.lineTo(x + w / 2, y - h - 34); b.lineTo(x - 4, y - h + 8); b.fill();
    for (let k = 0; k < 2; k++) { const wx = x + 12 + k * (w - 40), wy = y - h + 18; gr = b.createRadialGradient(wx + 8, wy + 9, 0, wx + 8, wy + 9, 30); gr.addColorStop(0, '#ffc86b88'); gr.addColorStop(1, '#ffc86b00'); b.fillStyle = gr; b.fillRect(wx - 22, wy - 21, 60, 60); b.fillStyle = '#ffd98a'; b.fillRect(wx, wy, 16, 18); }
  }
  { const tx = 1480, ty = 712; b.fillStyle = '#4a2c1a'; b.fillRect(tx - 9, ty - 24, 18, 24); [0, 1, 2, 3].forEach(k => { b.fillStyle = ['#0f3d2c', '#14523a', '#1a6447', '#20775a'][k]; b.beginPath(); b.moveTo(tx, ty - 250 + k * 46); b.lineTo(tx + 40 + k * 14, ty - 20 - (3 - k) * 50); b.lineTo(tx - 40 - k * 14, ty - 20 - (3 - k) * 50); b.fill(); });
    for (let i = 0; i < 26; i++) { const yy = ty - 30 - rand(0, 200), half = (yy - (ty - 250)) * .3, x = tx + rand(-half, half), col = ['#ff6b8b', '#ffcf5a', '#5ff0c4', '#7db8ff'][i % 4]; const gl = b.createRadialGradient(x, yy, 0, x, yy, 12); gl.addColorStop(0, col); gl.addColorStop(1, col + '00'); b.fillStyle = gl; b.fillRect(x - 12, yy - 12, 24, 24); }
    const sg = b.createRadialGradient(tx, ty - 256, 0, tx, ty - 256, 60); sg.addColorStop(0, '#fff6c0'); sg.addColorStop(1, '#ffcf5a00'); b.fillStyle = sg; b.fillRect(tx - 60, ty - 316, 120, 120);
    b.fillStyle = '#ffe27a'; b.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 20, t = -Math.PI / 2 + i * Math.PI / 5; b.lineTo(tx + Math.cos(t) * r, ty - 256 + Math.sin(t) * r); } b.fill(); }
  gr = b.createLinearGradient(0, 700, 0, H); gr.addColorStop(0, '#e9e4ff'); gr.addColorStop(1, '#b9b0e6'); b.fillStyle = gr; b.beginPath(); b.moveTo(0, H);
  for (let x = 0; x <= W; x += 20) b.lineTo(x, 705 + Math.sin(x / 200) * 12); b.lineTo(W, H); b.fill();
})(bg.getContext('2d'));

// ---------- camera + hand tracking ----------
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
    cam.srcObject = stream; await cam.play();
    const v = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const files = await v.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    hands = await v.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 2 });
    camOn = true; note('');
  } catch (e) { camOn = false; note('No camera here, so use the mouse or touch the screen to move the sacks.'); }
}
function note(t) { const n = $('camNote'); n.textContent = t; n.style.display = t ? 'block' : 'none'; }
function track() {
  if (!camOn || !hands || cam.readyState < 2 || cam.currentTime === lastVid) return;
  lastVid = cam.currentTime; const r = hands.detectForVideo(cam, performance.now());
  const pts = (r.landmarks || []).map(l => { const ids = [0, 5, 9, 13, 17]; let x = 0, y = 0; ids.forEach(i => { x += l[i].x; y += l[i].y; }); return { x: (1 - x / 5) * W, y: y / 5 * H }; }).sort((a, b) => a.x - b.x);
  if (nPlayers === 1 && pts[0]) aim(0, pts[0]);
  if (nPlayers === 2) { if (pts.length === 2) { aim(0, pts[0]); aim(1, pts[1]); } else if (pts[0]) aim(Math.abs(pts[0].x - P[0].x) < Math.abs(pts[0].x - P[1].x) ? 0 : 1, pts[0]); }
}
const aim = (i, p) => { P[i].tx = p.x; P[i].ty = p.y; };
// mouse / touch fallback: each pointer drives the nearest sack
cv.addEventListener('pointermove', e => { if (camOn || state !== 'play' || KIT.paused) return; const x = ((e.clientX * devicePixelRatio) - ox) / sc, y = ((e.clientY * devicePixelRatio) - oy) / sc;
  const i = nPlayers === 1 ? 0 : (Math.abs(x - P[0].x) <= Math.abs(x - P[1].x) ? 0 : 1); aim(i, { x, y }); });

// ---------- items ----------
const KINDS = [['gift', 10, 62], ['cane', 5, 16], ['star', 15, 10], ['gold', 50, 3], ['coal', -20, 14]];
function spawn(x) {
  let r = rand(0, 105), k = KINDS[0]; for (const q of KINDS) { if ((r -= q[2]) < 0) { k = q; break; } }
  items.push({ kind: k[0], pts: k[1], x: x ?? rand(80, W - 80), y: -40, vy: rand(150, 230) + (ROUND - timeLeft) * 6, rot: rand(-.5, .5), vr: rand(-1.5, 1.5), hue: ['#ff6b8b', '#7d8bff', '#5ff0c4', '#ff9f5a', '#c58bff'][Math.floor(rand(0, 5))] });
}
function burst(x, y, c, n = 14) { for (let i = 0; i < n; i++) { const a = rand(0, 7), s = rand(80, 300); fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: rand(.4, .9), t: 0, c, r: rand(2, 5) }); } }
function pop(x, y, txt, c) { fx.push({ x, y, vx: 0, vy: -70, life: 1, t: 0, c, txt }); }

// ---------- round flow ----------
const names = () => [$('n1').value.trim() || 'Player 1', $('n2').value.trim() || 'Player 2'];
document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { nPlayers = +b.dataset.n; document.querySelectorAll('.seg button').forEach(q => q.classList.toggle('on', q === b)); $('n2').style.display = nPlayers === 2 ? '' : 'none'; });
$('goBtn').onclick = async () => {
  SFX.unlock(); $('start').classList.remove('on'); KIT.track('giftgrab-round');
  await KIT.intro('Gift Grab', 'CATCH THE PRESENTS', '#ffcf5a');
  if (!camOn) { note('Turning on the camera...'); await startCamera(); }
  const [a, b] = names(); $('l1').textContent = a; $('l2').textContent = b; $('hud').querySelector('.p2').style.visibility = nPlayers === 2 ? '' : 'hidden';
  startTurn();
};
function startTurn() {
  P.forEach((p, i) => { p.s = 0; p.stun = 0; p.x = p.tx = nPlayers === 1 ? 800 : [560, 1040][i]; p.y = p.ty = 720; }); items.length = 0; fx.length = 0; sleigh.on = false; sleigh.x = -400;
  timeLeft = ROUND; spawnT = 0; sleighT = 5; $('s1').textContent = 0; $('s2').textContent = 0; $('time').textContent = ROUND; $('time').classList.remove('hurry'); $('hud').classList.add('on');
  $('done').classList.remove('on'); state = 'play'; SFX.play('start'); MUSIC.speed = 1; MUSIC.play('deck');
}
function finish() {
  state = 'done'; MUSIC.stop(); SFX.play('win'); $('hud').classList.remove('on');
  const nm = names(), res = P.slice(0, nPlayers).map((p, i) => ({ name: nm[i], score: p.s, at: Date.now() + i }));
  const board = load(); board.push(...res); board.sort((a, b) => b.score - a.score); save(board.slice(0, 50));
  const win = nPlayers === 2 ? (res[0].score === res[1].score ? 'A tie!' : (res[0].score > res[1].score ? res[0] : res[1]).name + ' wins!') : 'Nice catching!';
  $('result').innerHTML = `<p class="big">${esc(win)}</p>` + res.map((r, i) => `<p class="lede"><b style="color:${P[i].c}">${esc(r.name)}</b>: ${r.score} points</p>`).join('') +
    '<button id="next" class="go">Next players</button><button id="same" class="ghost">Same players again</button><button id="cert" class="ghost">Certificates</button>';
  renderBoard($('board2'), res.map(r => r.at)); $('done').classList.add('on');
  $('next').onclick = () => { $('done').classList.remove('on'); $('n1').value = ''; $('n2').value = ''; renderBoard($('board')); $('start').classList.add('on'); };
  $('cert').onclick = () => KIT.awards([...res].sort((a, b) => b.score - a.score).map((r, i) => ({ award: i ? 'Gift Grab Star' : 'Gift Grabber', name: r.name, detail: `${r.score} points in 30 seconds`, tier: i })), 'Gift Grab');
  $('same').onclick = () => { $('done').classList.remove('on'); $('goBtn').onclick(); };
  for (let i = 0; i < 120; i++) fx.push({ x: rand(0, W), y: rand(-300, 0), vx: rand(-30, 30), vy: rand(140, 260), life: 4, t: 0, c: ['#ffcf5a', '#5ff0c4', '#ff6b8b', '#fff'][i % 4], r: rand(3, 7), conf: true });
}
const load = () => { try { return JSON.parse(localStorage.getItem('giftGrabBoard') || '[]'); } catch (_) { return []; } };
const save = b => { try { localStorage.setItem('giftGrabBoard', JSON.stringify(b)); } catch (_) {} };
function renderBoard(el, fresh = []) {
  const b = load().slice(0, 10);
  el.innerHTML = b.length ? b.map(r => `<li class="${fresh.includes(r.at) ? 'new' : ''}"><span>${esc(r.name)}</span><b>${r.score}</b></li>`).join('') : '<li class="empty">No scores yet. Be the first!</li>';
}
$('clear').onclick = () => { if (confirm('Clear the whole leaderboard?')) { save([]); renderBoard($('board')); } };
renderBoard($('board')); KIT.muteButton($('mute'));
KIT.keepAwake();
KIT.gameMenu({ howTo: '<ol><li>Stand in front of the webcam. Two players play each 30-second turn.</li><li>Move your hands left and right to move your sack. No camera? Use the mouse or your finger.</li><li>Catch presents (+10), stars (+15), candy canes (+5) and gold presents (+50).</li><li>Dodge the coal! It costs you 20 points.</li></ol>', state: () => state === 'play' ? 'live' : state === 'done' ? 'done' : 'idle', restart: startTurn });

// ---------- update ----------
function step(dt) {
  T += dt; track();
  if (state === 'play') {
    const b4 = Math.ceil(timeLeft); timeLeft -= dt; const now = Math.ceil(timeLeft);
    if (now !== b4) { $('time').textContent = Math.max(0, now); if (now <= 10) { $('time').classList.add('hurry'); SFX.play('tick'); MUSIC.speed = 1.3; } }
    if (timeLeft <= 0) finish();
    if ((spawnT -= dt) < 0) { spawnT = 1 / (1.6 + (ROUND - timeLeft) * .09); spawn(); }
    if ((sleighT -= dt) < 0) { sleighT = rand(8, 11); sleigh.on = true; sleigh.x = -360; sleigh.drop = 0; }
  }
  if (sleigh.on) { sleigh.x += 520 * dt; if (state === 'play' && sleigh.x > 100 && sleigh.x < W - 100 && (sleigh.drop -= dt) < 0) { sleigh.drop = .18; spawn(sleigh.x); } if (sleigh.x > W + 400) sleigh.on = false; }
  P.forEach(p => { p.stun = Math.max(0, p.stun - dt); p.ty = clamp(p.ty, 380, 820); const k = 1 - Math.exp(-dt * 14); p.x += (clamp(p.tx, 80, W - 80) - p.x) * k; p.y += (p.ty - p.y) * k; p.wob *= Math.exp(-dt * 6); });
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]; it.y += it.vy * dt; it.rot += it.vr * dt; let gone = it.y > H + 60;
    if (state === 'play') for (let j = 0; j < nPlayers; j++) { const p = P[j];
      if (Math.abs(it.x - p.x) < 64 && it.y > p.y - 70 && it.y < p.y - 20) {
        if (it.pts < 0) { p.stun = .7; SFX.play('coal'); burst(it.x, it.y, '#444', 18); } else { SFX.play(it.kind === 'gold' ? 'gold' : 'catch'); burst(it.x, it.y, it.kind === 'gold' ? '#ffcf5a' : p.c, it.kind === 'gold' ? 30 : 12); }
        p.s = Math.max(0, p.s + it.pts); p.wob = 1; $('s' + (j + 1)).textContent = p.s; KIT.bump($('s' + (j + 1)).parentNode, it.kind === 'gold' ? 1.3 : 1.12); pop(it.x, it.y - 30, (it.pts > 0 ? '+' : '') + it.pts, it.pts > 0 ? p.c : '#ff6b8b'); gone = true; break; } }
    if (gone) items.splice(i, 1);
  }
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.conf && !f.txt) f.vy += 400 * dt; if (f.t > f.life) fx.splice(i, 1); }
  flakes.forEach(f => { f.y += f.s * dt; f.x += Math.sin(T + f.w) * 14 * dt; if (f.y > H) { f.y = -5; f.x = rand(0, W); } });
}

// ---------- drawing ----------
function aurora() {
  g.save(); g.globalCompositeOperation = 'lighter';
  [['#3dffb0', 170, 0], ['#5ad7ff', 230, 1.7], ['#c86bff', 120, 3.1]].forEach(([c, y0, ph]) => {
    for (let k = 0; k < 3; k++) { const gr = g.createLinearGradient(0, y0 - 120, 0, y0 + 80); gr.addColorStop(0, c + '00'); gr.addColorStop(.6, c + '28'); gr.addColorStop(1, c + '00');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, y0 + 80);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, y0 - 60 + Math.sin(x / 300 + T * .35 + ph + k) * 50 + Math.sin(x / 120 - T * .5 + k) * 14);
      for (let x = W; x >= 0; x -= 40) g.lineTo(x, y0 + 80 + Math.sin(x / 260 + T * .3 + ph) * 30); g.fill(); } });
  g.restore();
}
function gift(x, y, s, c, gold) {
  g.fillStyle = gold ? '#ffcf5a' : c; g.beginPath(); g.roundRect(-26 * s, -18 * s, 52 * s, 40 * s, 5 * s); g.fill();
  g.fillStyle = '#ffffff30'; g.fillRect(-26 * s, -18 * s, 52 * s, 8 * s);
  g.fillStyle = gold ? '#fff2b8' : '#ffe08a'; g.fillRect(-4 * s, -18 * s, 8 * s, 40 * s); g.fillStyle = gold ? '#ffe680' : '#ffffffdd'; g.beginPath(); g.roundRect(-30 * s, -26 * s, 60 * s, 12 * s, 4 * s); g.fill();
  g.strokeStyle = gold ? '#fff2b8' : '#ffe08a'; g.lineWidth = 4 * s; g.beginPath(); g.ellipse(-9 * s, -32 * s, 9 * s, 6 * s, -.4, 0, 7); g.ellipse(9 * s, -32 * s, 9 * s, 6 * s, .4, 0, 7); g.stroke();
}
function starShape(r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); }
function item(it) {
  g.save(); g.translate(it.x, it.y); g.rotate(it.rot);
  if (it.kind === 'gift' || it.kind === 'gold') { if (it.kind === 'gold') { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70); gr.addColorStop(0, '#ffcf5a88'); gr.addColorStop(1, '#ffcf5a00'); g.fillStyle = gr; g.fillRect(-70, -70, 140, 140); } gift(0, 0, 1, it.hue, it.kind === 'gold'); }
  if (it.kind === 'star') { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 50); gr.addColorStop(0, '#fff6c066'); gr.addColorStop(1, '#fff6c000'); g.fillStyle = gr; g.fillRect(-50, -50, 100, 100); g.rotate(T * 2); starShape(26, '#ffe27a'); starShape(13, '#fff8dc'); }
  if (it.kind === 'cane') { g.lineCap = 'round'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(0, 28); g.lineTo(0, -10); g.arc(-12, -10, 12, 0, Math.PI, true); g.stroke();
    g.strokeStyle = '#ff4d6d'; g.lineWidth = 12; g.setLineDash([6, 7]); g.stroke(); g.setLineDash([]); }
  if (it.kind === 'coal') { g.fillStyle = '#26232f'; g.beginPath(); g.moveTo(-24, 6); g.lineTo(-14, -18); g.lineTo(8, -22); g.lineTo(24, -4); g.lineTo(18, 18); g.lineTo(-8, 22); g.fill();
    g.fillStyle = '#4a4658'; g.beginPath(); g.moveTo(-10, -12); g.lineTo(6, -16); g.lineTo(2, -4); g.fill(); g.fillStyle = '#ff6b3a55'; g.beginPath(); g.arc(4, 6, 6, 0, 7); g.fill(); }
  g.restore();
}
function sack(p, i) {
  if (i >= nPlayers || state !== 'play') return;
  const w = Math.sin(T * 30) * p.wob * 6, x = p.x + (p.stun ? Math.sin(T * 50) * 5 : 0), y = p.y;
  const gr = g.createRadialGradient(x, y + 40, 10, x, y + 40, 120); gr.addColorStop(0, p.c + '44'); gr.addColorStop(1, p.c + '00'); g.fillStyle = gr; g.fillRect(x - 120, y - 80, 240, 240);
  g.save(); g.translate(x, y); g.rotate(w * .02);
  const body = g.createLinearGradient(-60, 0, 60, 0); body.addColorStop(0, p.stun ? '#3a3a44' : '#b02a3e'); body.addColorStop(.5, p.stun ? '#55525f' : '#e2475e'); body.addColorStop(1, p.stun ? '#2a2a33' : '#8c1f31');
  g.fillStyle = body; g.beginPath(); g.moveTo(-58, -38); g.bezierCurveTo(-82, 40, -60, 86, 0, 88); g.bezierCurveTo(60, 86, 82, 40, 58, -38); g.fill();
  g.fillStyle = '#ffffff22'; g.beginPath(); g.ellipse(-24, 20, 12, 30, -.2, 0, 7); g.fill();
  g.fillStyle = p.c; g.beginPath(); g.roundRect(-64, -46, 128, 18, 9); g.fill();
  g.fillStyle = '#1b1240'; g.beginPath(); g.ellipse(0, -46, 58, 12, 0, 0, 7); g.fill();
  g.fillStyle = p.d; g.beginPath(); g.ellipse(0, -44, 50, 8, 0, 0, Math.PI); g.fill();
  g.restore();
  g.font = '800 22px Jakarta, sans-serif'; g.textAlign = 'center'; g.fillStyle = p.c; g.fillText(i ? $('l2').textContent : $('l1').textContent, x, y + 118);
}
function sleighDraw() {
  if (!sleigh.on) return; const x = sleigh.x, y = 110 + Math.sin(sleigh.x / 180) * 20;
  g.save(); g.fillStyle = '#ffcf5a'; g.globalAlpha = .5; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(x - 160 - i * 16, y + 20 + Math.sin(i + T * 6) * 6, 3 - i * .14, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#100b2c';
  [0, 1].forEach(k => { const rx = x + 70 + k * 70, ry = y + 4 + Math.sin(T * 8 + k) * 4; g.beginPath(); g.ellipse(rx, ry, 26, 11, 0, 0, 7); g.fill(); g.beginPath(); g.arc(rx + 26, ry - 10, 9, 0, 7); g.fill();
    g.fillRect(rx - 18, ry, 4, 20); g.fillRect(rx + 12, ry, 4, 20); g.strokeStyle = '#100b2c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(rx + 28, ry - 16); g.lineTo(rx + 34, ry - 30); g.moveTo(rx + 31, ry - 24); g.lineTo(rx + 40, ry - 28); g.stroke(); });
  g.strokeStyle = '#100b2c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 30, y + 4); g.lineTo(x + 60, y + 4); g.stroke();
  g.beginPath(); g.moveTo(x - 50, y - 6); g.lineTo(x + 30, y - 6); g.lineTo(x + 24, y + 16); g.lineTo(x - 44, y + 16); g.closePath(); g.fill();
  g.lineWidth = 3; g.beginPath(); g.moveTo(x - 56, y + 24); g.lineTo(x + 30, y + 24); g.quadraticCurveTo(x + 42, y + 24, x + 40, y + 14); g.stroke();
  g.beginPath(); g.arc(x - 20, y - 18, 10, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 30, y - 24); g.lineTo(x - 18, y - 46); g.lineTo(x - 8, y - 24); g.fill();
  g.restore();
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#070523'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(sc, 0, 0, sc, ox, oy); g.drawImage(bg, 0, 0); aurora(); sleighDraw();
  if (camOn && state === 'play') { g.save(); g.globalAlpha = .55; g.beginPath(); g.roundRect(W - 230, H - 190, 200, 150, 16); g.clip(); g.translate(W - 30, H - 190); g.scale(-1, 1); g.drawImage(cam, 0, 0, 200, 150); g.restore(); }
  items.forEach(item); P.forEach(sack);
  fx.forEach(f => { g.globalAlpha = f.conf ? 1 : 1 - f.t / f.life;
    if (f.txt) { g.font = '800 34px Jakarta, sans-serif'; g.textAlign = 'center'; g.fillStyle = f.c; g.fillText(f.txt, f.x, f.y); }
    else if (f.conf) { g.save(); g.translate(f.x, f.y); g.rotate(f.t * 5 + f.r); g.fillStyle = f.c; g.fillRect(-f.r, -f.r / 2, f.r * 2, f.r); g.restore(); }
    else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); } });
  g.globalAlpha = 1; g.fillStyle = '#fff'; flakes.forEach(f => { g.globalAlpha = .4 + f.r / 7; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
}
(function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; step(KIT.paused ? 0 : dt); draw(); requestAnimationFrame(loop); })(last);
window.__gg = { P, items, get state() { return state; } };
