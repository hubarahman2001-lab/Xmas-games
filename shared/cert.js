/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Winner certificates: KIT.awards([{ award, name, detail, tier: 0|1|2 }], 'Game name') opens a panel to download or print each one.
(() => {
  const W = 1600, H = 1131, TIER = [['#f7d774', '#c99a2e'], ['#eef1f5', '#9aa3ad'], ['#f0b98a', '#a8642f']];
  const fonts = [['CertSerif', 'instrument-serif-latin-400-italic.woff2', { style: 'italic' }], ['CertSans', 'plus-jakarta-sans-latin-800-normal.woff2', { weight: '800' }], ['CertSans', 'plus-jakarta-sans-latin-700-normal.woff2', { weight: '700' }]];
  const ready = Promise.all(fonts.map(([f, file, d]) => new FontFace(f, `url(../fonts/${file})`, d).load().then(ff => document.fonts.add(ff)).catch(() => {})));
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  function holly(g, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    [[-1, '#1f5a43'], [1, '#2a7457']].forEach(([s, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 30, -40, s * 80, -30, s * 100, -6); g.bezierCurveTo(s * 70, 0, s * 60, 18, s * 40, 14); g.bezierCurveTo(s * 30, 26, s * 10, 20, 0, 0); g.fill(); });
    [[-8, 6], [8, 8], [0, -6]].forEach(([bx, by]) => { g.fillStyle = '#c8243b'; g.beginPath(); g.arc(bx, by, 11, 0, 7); g.fill(); g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(bx - 3, by - 3, 3, 0, 7); g.fill(); });
    g.restore();
  }
  function draw(a, game) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let gr = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f3e6c8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c9a13b'; g.lineWidth = 12; g.strokeRect(40, 40, W - 80, H - 80); g.strokeStyle = '#1f5a43'; g.lineWidth = 3; g.strokeRect(66, 66, W - 132, H - 132);
    [[110, 110, .8], [W - 110, 110, 2.35], [110, H - 110, -.8], [W - 110, H - 110, -2.35]].forEach(([x, y, r]) => holly(g, x, y, r));
    const txt = (t, y, font, col, sp = 0) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.letterSpacing = sp + 'px'; g.fillText(t, W / 2, y); g.letterSpacing = '0px'; };
    txt('CHRISTMAS PARTY ' + new Date().getFullYear(), 190, '800 30px CertSans', '#1f5a43', 10);
    txt('Certificate of achievement', 260, 'italic 400 46px CertSerif', '#6b5a3a');
    txt(a.award.toUpperCase(), 380, '800 104px CertSans', '#b3203a', 4);
    txt('proudly presented to', 470, 'italic 400 40px CertSerif', '#6b5a3a');
    g.font = 'italic 400 170px CertSerif'; const nw = Math.min(1100, g.measureText(a.name).width);
    txt(a.name, 640, `italic 400 ${Math.min(170, 170 * 1100 / Math.max(nw, 1))}px CertSerif`, '#2b1d1a');
    g.strokeStyle = '#c9a13b'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 420, 680); g.lineTo(W / 2 + 420, 680); g.stroke();
    txt(a.detail, 750, '700 40px CertSans', '#3a2c24');
    const [lt, dk] = TIER[a.tier || 0], sx = W / 2, sy = 860;
    g.fillStyle = dk; [[-1], [1]].forEach(([s]) => { g.beginPath(); g.moveTo(sx + s * 20, sy + 40); g.lineTo(sx + s * 60, sy + 150); g.lineTo(sx + s * 36, sy + 132); g.lineTo(sx + s * 26, sy + 160); g.lineTo(sx + s * -4, sy + 50); g.fill(); });
    gr = g.createRadialGradient(sx - 20, sy - 20, 10, sx, sy, 90); gr.addColorStop(0, lt); gr.addColorStop(1, dk); g.fillStyle = gr;
    g.beginPath(); for (let i = 0; i < 48; i++) { const r = i % 2 ? 82 : 92, t = i * Math.PI / 24; g.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } g.fill();
    g.fillStyle = '#ffffffcc'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 42, t = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } g.fill();
    g.font = '700 30px CertSans'; g.fillStyle = '#3a2c24'; g.textAlign = 'left'; g.fillText(date, 170, 905); g.textAlign = 'right'; g.fillText(game, W - 170, 905);
    g.fillStyle = '#c9a13b'; g.fillRect(170, 865, 300, 2); g.fillRect(W - 470, 865, 300, 2);
    g.font = '700 16px CertSans'; g.fillStyle = '#9a8a6a'; g.textAlign = 'center'; g.fillText('© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.', W / 2, H - 78);
    return c;
  }
  const css = `.cert-ov{position:fixed;inset:0;z-index:50;background:#1b120ddd;display:grid;place-items:center;font-family:CertSans,system-ui,sans-serif;animation:certIn .35s cubic-bezier(.32,.72,0,1)}
    @keyframes certIn{from{opacity:0}} .cert-box{width:min(94vw,1200px);max-height:90vh;overflow:auto;background:#fbf5e6;border-radius:26px;padding:24px 28px;box-shadow:0 30px 80px #000a}
    .cert-box h3{margin:0 0 14px;font:800 1.6rem CertSans,sans-serif;color:#1f5a43;display:flex;justify-content:space-between;align-items:center}
    .cert-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
    .cert-item{min-width:0} .cert-item canvas{width:100%;height:auto;border-radius:10px;box-shadow:0 8px 20px #0003;display:block;animation:certIn .5s cubic-bezier(.32,.72,0,1) backwards}
    .cert-row{display:flex;gap:8px;margin-top:10px}
    .cert-b{flex:1;font:800 .95rem CertSans,sans-serif;padding:10px;border-radius:999px;border:2px solid #1f5a43;cursor:pointer;background:#1f5a43;color:#fff;transition:transform .14s cubic-bezier(.32,.72,0,1)}
    .cert-b.alt{background:none;color:#1f5a43} .cert-b:active{transform:scale(.96)} .cert-x{flex:none;width:44px;height:44px;border-radius:50%;padding:0;font-size:1.4rem;line-height:1}`;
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
    ov.querySelector('[data-close]').onclick = () => ov.remove(); ov.querySelector('[data-all]').onclick = () => made.forEach(([a, c], i) => setTimeout(() => save(c, a.name + ' ' + a.award), i * 400));
    document.body.appendChild(ov);
  };
})();
