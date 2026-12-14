/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Jingle Jam brand: bell mark, wordmark, favicon, tab titles and the footer badge on every page.
(() => {
  const base = new URL('../', document.currentScript.src).href;
  const BELL = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="jjG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#b07d1e"/></linearGradient></defs>
    <path d="M32 12c-11 0-17 9-17 21 0 7-3 11-6 14h46c-3-3-6-7-6-14 0-12-6-21-17-21z" fill="url(#jjG)" stroke="#8a6418" stroke-width="2"/><path d="M12 47h40" stroke="#8a6418" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="53" r="6" fill="#c8243b"/><path d="M23 22q4-6 10-7" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M32 12c-6-8-16-6-18-1 6 0 8 3 12 4 2-1 4-2 6-3z" fill="#1f5a43"/><path d="M32 12c6-8 16-6 18-1-6 0-8 3-12 4-2-1-4-2-6-3z" fill="#2a7457"/>
    <path d="M32 12l-9-5v9zM32 12l9-5v9z" fill="#e2384f"/><circle cx="32" cy="12" r="3.4" fill="#c8243b"/></svg>`;
  const css = `@font-face{font-family:'JJ';src:url(${base}fonts/lilita-one-latin-400-normal.woff2) format('woff2');font-display:swap}
    .jj-mark{display:inline-flex;align-items:center;gap:.35em;font-family:'JJ',sans-serif;line-height:1;letter-spacing:.04em;white-space:nowrap}
    .jj-mark svg{width:1.5em;height:1.5em;flex:none;filter:drop-shadow(0 2px 2px #0005)} .jj-mark b{font-weight:400;color:#fff6e4;text-shadow:0 2px 0 #c8243b,0 3px 6px #0006}
    .copy .jj-mark{font-size:13px;margin-right:8px;vertical-align:middle;opacity:1} .copy .jj-mark b{color:inherit;text-shadow:none} .copy{display:flex;align-items:center;opacity:.85!important}`;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const fav = document.createElement('link'); fav.rel = 'icon'; fav.href = 'data:image/svg+xml,' + encodeURIComponent(BELL.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); document.head.appendChild(fav);
  if (!/Jingle Jam/.test(document.title)) document.title += ' · Jingle Jam';
  const mark = (size = '') => `<span class="jj-mark"${size ? ` style="font-size:${size}"` : ''}>${BELL}<b>JINGLE JAM</b></span>`;
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('.copy').forEach(c => c.insertAdjacentHTML('afterbegin', mark())));
  window.BRAND = { name: 'Jingle Jam', BELL, mark };
})();
