/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Winner certificates: KIT.awards([{ award, name, detail, tier: 0|1|2 }], 'Game name') opens a panel to download or print each one.
(() => {
  const W = 1600, H = 1131, TIER = [['#f7d774', '#c99a2e'], ['#eef1f5', '#9aa3ad'], ['#f0b98a', '#a8642f']];
  const fonts = [['CertSerif', 'instrument-serif-latin-400-italic.woff2', { style: 'italic' }], ['CertSans', 'plus-jakarta-sans-latin-800-normal.woff2', { weight: '800' }], ['CertSans', 'plus-jakarta-sans-latin-700-normal.woff2', { weight: '700' }]];
  const bell = new Image(); const bellReady = new Promise(r => { bell.onload = bell.onerror = r; }); addEventListener('DOMContentLoaded', () => { if (window.BRAND) bell.src = 'data:image/svg+xml,' + encodeURIComponent(BRAND.BELL.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ')); });
  const ready = Promise.all([bellReady, ...fonts.map(([f, file, d]) => new FontFace(f, `url(../fonts/${file})`, d).load().then(ff => document.fonts.add(ff)).catch(() => {}))]);
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  function holly(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    [[-1, '#1f5a43'], [1, '#2a7457']].forEach(([s, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 30, -40, s * 80, -30, s * 100, -6); g.bezierCurveTo(s * 70, 0, s * 60, 18, s * 40, 14); g.bezierCurveTo(s * 30, 26, s * 10, 20, 0, 0); g.fill(); });
    [[-8, 6], [8, 8], [0, -6]].forEach(([bx, by]) => { g.fillStyle = '#c8243b'; g.beginPath(); g.arc(bx, by, 11, 0, 7); g.fill(); g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(bx - 3, by - 3, 3, 0, 7); g.fill(); });
    g.restore();
  }
  function draw(a, game) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const gold = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); [['#8a6418', 0], ['#f7e08a', .25], ['#c99a2e', .5], ['#fff2b0', .72], ['#a87a22', 1]].forEach(([cl, o]) => q.addColorStop(o, cl)); return q; };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const flake = (x, y, r, col) => { g.strokeStyle = col; g.lineWidth = r / 6; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3, ex = x + Math.cos(t) * r, ey = y + Math.sin(t) * r; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey);
      const mx = x + Math.cos(t) * r * .6, my = y + Math.sin(t) * r * .6; g.moveTo(mx, my); g.lineTo(mx + Math.cos(t + .7) * r * .3, my + Math.sin(t + .7) * r * .3); g.moveTo(mx, my); g.lineTo(mx + Math.cos(t - .7) * r * .3, my + Math.sin(t - .7) * r * .3); g.stroke(); } };
    const twinkle = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
    // emerald backdrop with gold stars and snowflakes
    let gr = g.createRadialGradient(W / 2, H * .4, 100, W / 2, H / 2, 1000); gr.addColorStop(0, '#2a7457'); gr.addColorStop(1, '#0b2a1f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H; if (x > 70 && x < W - 70 && y > 70 && y < H - 70) continue; rnd() < .5 ? flake(x, y, 8 + rnd() * 10, '#ffffff55') : twinkle(x, y, 5 + rnd() * 8, '#f7e08acc'); }
    // parchment card with gold foil frame
    rr(60, 60, W - 120, H - 120, 34); g.fillStyle = gold(60, 60, W, H); g.fill();
    rr(76, 76, W - 152, H - 152, 26); gr = g.createRadialGradient(W / 2, H * .42, 80, W / 2, H / 2, 900); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, '#f1e2bf'); g.fillStyle = gr; g.fill();
    rr(96, 96, W - 192, H - 192, 18); g.strokeStyle = '#c99a2e'; g.lineWidth = 2; g.setLineDash([2, 8]); g.stroke(); g.setLineDash([]);
    // snowy village along the bottom of the card
    g.save(); rr(76, 76, W - 152, H - 152, 26); g.clip();
    g.fillStyle = '#dfe9f2'; g.beginPath(); g.moveTo(76, H); for (let x = 76; x <= W; x += 20) g.lineTo(x, H - 150 + Math.sin(x / 140) * 18); g.lineTo(W, H); g.fill();
    for (let x = 120; x < W - 100; x += 0) { const s = .6 + rnd() * .5, y = H - 140 + Math.sin(x / 140) * 18; if (Math.abs(x - W / 2) < 230) { x += 60; continue; }
      if (rnd() < .5) { g.fillStyle = '#1f5a43'; [0, 1, 2].forEach(k => { g.beginPath(); g.moveTo(x, y - (70 - k * 18) * s); g.lineTo(x + (26 - k * 4) * s, y - (34 - k * 16) * s); g.lineTo(x - (26 - k * 4) * s, y - (34 - k * 16) * s); g.fill(); }); }
      else { g.fillStyle = '#7a3b2e'; g.fillRect(x - 24 * s, y - 40 * s, 48 * s, 40 * s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 32 * s, y - 38 * s); g.lineTo(x, y - 66 * s); g.lineTo(x + 32 * s, y - 38 * s); g.fill(); g.fillStyle = '#ffd36b'; g.fillRect(x - 8 * s, y - 28 * s, 16 * s, 14 * s); }
      x += 50 + rnd() * 60; }
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(76, H); for (let x = 76; x <= W; x += 20) g.lineTo(x, H - 110 + Math.sin(x / 110 + 1) * 12); g.lineTo(W, H); g.fill();
    g.restore();
    // hanging baubles
    [[260, 150, '#c8243b'], [380, 110, '#c99a2e'], [W - 380, 120, '#1f7a56'], [W - 260, 160, '#c8243b']].forEach(([x, y, col]) => {
      g.strokeStyle = '#a87a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 60); g.lineTo(x, y - 34); g.stroke(); g.fillStyle = gold(x - 8, 0, x + 8, 0); g.fillRect(x - 9, y - 40, 18, 12);
      const bg = g.createRadialGradient(x - 10, y - 10, 3, x, y, 34); bg.addColorStop(0, '#ffffffcc'); bg.addColorStop(.25, col); bg.addColorStop(1, '#00000088'); g.fillStyle = bg; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
      g.strokeStyle = '#ffffff55'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 30, 8, 0, 0, Math.PI); g.stroke(); });
    holly(g, 150, 150, .8); holly(g, W - 150, 150, 2.35);
    const txt = (t, y, font, col, sp = 0) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.letterSpacing = sp + 'px'; g.fillText(t, W / 2, y); g.letterSpacing = '0px'; };
    if (bell.naturalWidth) g.drawImage(bell, W / 2 - 30, 92, 60, 60);
    txt('JINGLE JAM  \u00b7  CHRISTMAS PARTY ' + new Date().getFullYear(), 178, '800 26px CertSans', '#1f5a43', 6);
    txt('Certificate of achievement', 232, 'italic 400 44px CertSerif', '#7a6440');
    // red ribbon banner with the award
    g.font = '800 78px CertSans'; g.letterSpacing = '4px'; const bw = Math.min(1100, g.measureText(a.award.toUpperCase()).width + 140), bx = W / 2 - bw / 2, by = 268; g.letterSpacing = '0px';
    [[-1, bx], [1, bx + bw]].forEach(([s, ex]) => { g.fillStyle = '#7e1426'; g.beginPath(); g.moveTo(ex - s * 10, by + 26); g.lineTo(ex + s * 70, by + 26); g.lineTo(ex + s * 44, by + 74); g.lineTo(ex + s * 70, by + 122); g.lineTo(ex - s * 10, by + 122); g.fill(); });
    gr = g.createLinearGradient(0, by, 0, by + 110); gr.addColorStop(0, '#e2384f'); gr.addColorStop(1, '#a51d33'); g.fillStyle = gr; rr(bx, by, bw, 110, 8); g.fill();
    g.fillStyle = '#ffffff30'; g.fillRect(bx, by + 8, bw, 6); g.strokeStyle = '#f7e08a'; g.lineWidth = 3; g.setLineDash([10, 8]); rr(bx + 10, by + 10, bw - 20, 90, 4); g.stroke(); g.setLineDash([]);
    txt(a.award.toUpperCase(), by + 84, '800 72px CertSans', '#fff6e4', 4);
    txt('proudly presented to', 462, 'italic 400 40px CertSerif', '#7a6440');
    // gold foil name with sparkles
    g.font = 'italic 400 170px CertSerif'; const nw = g.measureText(a.name).width, fs = Math.min(170, 170 * 1050 / Math.max(nw, 1)); g.font = `italic 400 ${fs}px CertSerif`;
    const w2 = g.measureText(a.name).width / 2; g.textAlign = 'center'; g.fillStyle = '#5a3a0e44'; g.fillText(a.name, W / 2 + 4, 628); g.fillStyle = gold(W / 2 - w2, 500, W / 2 + w2, 640); g.fillText(a.name, W / 2, 622);
    g.strokeStyle = '#8a6418'; g.lineWidth = 1.5; g.strokeText(a.name, W / 2, 622);
    [[-w2 - 40, 530, 22], [w2 + 36, 560, 16], [-w2 + 20, 640, 12], [w2 - 10, 500, 14]].forEach(([dx, y, r]) => twinkle(W / 2 + dx, y, r, '#e8b93a'));
    g.fillStyle = gold(W / 2 - 400, 0, W / 2 + 400, 0); g.fillRect(W / 2 - 400, 662, 800, 4); twinkle(W / 2, 664, 14, '#c99a2e');
    txt(a.detail, 728, '700 38px CertSans', '#3a2c24');
    // rosette seal
    const [lt, dk] = TIER[a.tier || 0], sx = W / 2, sy = 850;
    [[-1, '#a51d33'], [1, '#1f5a43']].forEach(([s, col]) => { g.fillStyle = col; g.beginPath(); g.moveTo(sx + s * 10, sy + 30); g.lineTo(sx + s * 64, sy + 150); g.lineTo(sx + s * 40, sy + 136); g.lineTo(sx + s * 28, sy + 162); g.lineTo(sx - s * 14, sy + 44); g.fill(); });
    g.fillStyle = dk; g.beginPath(); for (let i = 0; i < 64; i++) { const r = i % 2 ? 88 : 100, t = i * Math.PI / 32; g.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } g.fill();
    gr = g.createRadialGradient(sx - 24, sy - 24, 8, sx, sy, 84); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, lt); gr.addColorStop(1, dk); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, 80, 0, 7); g.fill();
    g.strokeStyle = '#ffffffaa'; g.lineWidth = 3; g.setLineDash([4, 6]); g.beginPath(); g.arc(sx, sy, 66, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffffffee'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 42, t = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } g.fill();
    g.fillStyle = '#3a2408'; rr(sx - 72, sy + 34, 144, 34, 17); g.fill();   // dark label so the words never sit on the busy medal
    g.font = '800 18px CertSans'; g.fillStyle = '#fff2b0'; g.letterSpacing = '2px'; g.fillText(['1ST PLACE', '2ND PLACE', '3RD PLACE'][a.tier || 0], sx, sy + 58); g.letterSpacing = '0px';
    // date and game, on small gold plaques
    [[330, date], [W - 330, game]].forEach(([x, t]) => { g.font = '800 28px CertSans'; const w = g.measureText(t).width + 50; g.fillStyle = gold(x - w / 2, 0, x + w / 2, 0); rr(x - w / 2, 840, w, 56, 28); g.fill(); g.fillStyle = '#3a2408'; g.textAlign = 'center'; g.fillText(t, x, 878); });
    g.font = '700 16px CertSans'; g.fillStyle = '#6b7a88'; g.textAlign = 'center'; g.fillText('© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.', W / 2, H - 92);
    return c;
  }
  const css = `.cert-ov{position:fixed;inset:0;z-index:100;background:#1b120ddd;display:grid;place-items:center;font-family:Fredoka,CertSans,system-ui,sans-serif;animation:certIn .35s cubic-bezier(.32,.72,0,1)}
    @keyframes certIn{from{opacity:0}} .cert-box{width:min(94vw,1200px);max-height:90vh;overflow:auto;color:#3a2c24;background:#fbf5e6;border-radius:26px;padding:24px 28px;box-shadow:0 30px 80px #000a}
    .cert-box h3{margin:0 0 14px;font:600 1.8rem Fredoka,CertSans,sans-serif;color:#4a2a1c;display:flex;justify-content:space-between;align-items:center}
    .cert-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
    .cert-item{min-width:0} .cert-item canvas{position:static;inset:auto;max-width:100%;width:100%;height:auto;border-radius:10px;box-shadow:0 8px 20px #0003;display:block;animation:certIn .5s cubic-bezier(.32,.72,0,1) backwards}
    .cert-row{display:flex;gap:8px;margin-top:10px}
    .cert-b{flex:1;font:600 1.05rem Fredoka,CertSans,sans-serif;padding:11px;border-radius:999px;border:0;cursor:pointer;background:linear-gradient(#ffc2d4,#ff9fbb);color:#3b1f14;box-shadow:0 5px 0 #c45d80,inset 0 3px 0 #fff8;transition:transform .14s cubic-bezier(.32,.72,0,1)}
    .cert-b.alt{background:linear-gradient(#fff6e4,#f3e2bd);color:#3b1f14;box-shadow:0 5px 0 #cdb184,inset 0 3px 0 #fffc} .cert-b:active{transform:translateY(4px);box-shadow:0 1px 0 #c45d80} .cert-x{flex:none;width:44px;height:44px;border-radius:50%;padding:0;font-size:1.4rem;line-height:1}`;
  function print(c) {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.appendChild(f);
    f.contentDocument.write(`<style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100vw;height:100vh;object-fit:contain}</style><img src="${c.toDataURL('image/png')}">`); f.contentDocument.close();
    f.contentWindow.onload = () => { f.contentWindow.print(); setTimeout(() => f.remove(), 1000); };
  }
  const save = (c, name) => { const a = document.createElement('a'); a.download = name.replace(/[^\w ]+/g, '').trim() + ' certificate.png'; a.href = c.toDataURL('image/png'); a.click(); };
  window.KIT.awards = async (list, game) => {
    await ready; if (!document.getElementById('certCss')) { const s = document.createElement('style'); s.id = 'certCss'; s.textContent = css; document.head.appendChild(s); }
    const ov = document.createElement('div'); ov.className = 'cert-ov';
    ov.innerHTML = `<div class="cert-box"><h3>Certificates<span class="cert-row" style="margin:0"><button class="cert-b alt" data-all>Download all</button><button class="cert-b cert-x" data-close aria-label="Close">&times;</button></span></h3><div class="cert-grid"></div></div>`;
    const grid = ov.querySelector('.cert-grid'), made = list.map(a => [a, draw(a, game)]);
    made.forEach(([a, c], i) => { const d = document.createElement('div'); d.className = 'cert-item'; c.style.animationDelay = i * 60 + 'ms'; d.appendChild(c);
      const r = document.createElement('div'); r.className = 'cert-row'; r.innerHTML = '<button class="cert-b">Download</button><button class="cert-b alt">Print</button>';
      r.children[0].onclick = () => save(c, a.name + ' ' + a.award); r.children[1].onclick = () => print(c); d.appendChild(r); grid.appendChild(d); });
    if (!list.length) grid.innerHTML = '<p>No winners yet. Play a round first!</p>';
    // Esc closes the certificates (before the pause menu sees the key)
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } }, shut = () => { ov.remove(); removeEventListener('keydown', key, true); };
    addEventListener('keydown', key, true); ov.querySelector('[data-close]').onclick = shut; ov.querySelector('[data-all]').onclick = () => made.forEach(([a, c], i) => setTimeout(() => save(c, a.name + ' ' + a.award), i * 400));
    document.body.appendChild(ov);
  };
})();
