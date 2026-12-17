/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Pause / Restart / Exit for every game.
//  - Big screens call KIT.gameMenu({ state, onPause, restart }). A round button next to the home button (or Esc / P) opens the menu.
//  - KIT.paused is true while a game is paused. Game loops feed dt = 0 and ignore phone input while it is true.
//  - KIT.after(ms, fn) is setTimeout that stops counting while paused (used for countdowns and rounds). KIT.now() is the same for performance.now().
//  - Phones call KIT.phonePause(true/false) to show or hide the "Paused" cover.
const VB = (document.currentScript ? document.currentScript.src : '').replace(/gamemenu\.js.*$/, 'voice/'), VD = VB.replace(/shared\/voice\/$/, 'video/');
(() => {
  const K = window.KIT; if (!K) return;
  K.paused = false;

  // ---------- timers that stop while paused ----------
  const timers = new Set(); let pausedMs = 0, pausedAt = 0;
  K.now = () => performance.now() - pausedMs - (K.paused ? performance.now() - pausedAt : 0);
  K.after = (ms, fn) => { const t = { at: K.now() + ms, fn }; timers.add(t); return t; };
  K.after.clear = t => timers.delete(t);
  K.clearAfter = () => timers.clear();
  setInterval(() => {
    if (K.paused || !timers.size) return;
    const n = K.now();
    [...timers].forEach(t => { if (timers.has(t) && n >= t.at) { timers.delete(t); try { t.fn(); } catch (e) { console.error(e); } } });
  }, 40);
  const setPaused = on => {
    if (on === K.paused) return;
    if (on) pausedAt = performance.now(); else pausedMs += performance.now() - pausedAt;
    K.paused = on;
  };

  const css = document.createElement('style');
  css.textContent = `
    .gm-ov{position:fixed;inset:0;z-index:80;display:none;place-items:center;background:#050b14d9;backdrop-filter:blur(3px);font-family:Jakarta,system-ui,sans-serif}
    .gm-ov.on{display:grid}
    .gm-card{width:min(420px,88vw);padding:28px 26px 24px;border-radius:22px;background:linear-gradient(#17463a,#0f3b2e);border:3px solid #f2c14e;box-shadow:0 20px 60px #000a;text-align:center;color:#fff}
    .gm-card h2{margin:0 0 4px;font-size:2rem;color:#f2c14e;letter-spacing:.5px}
    .gm-card p{margin:0 0 18px;opacity:.8;font-size:.95rem}
    .gm-b{display:block;width:100%;margin-top:10px;padding:14px 16px;border-radius:14px;border:2px solid #f2c14e;background:transparent;color:#fff;font:800 1.1rem/1 Jakarta,system-ui,sans-serif;cursor:pointer}
    .gm-b:hover{background:#ffffff18}.gm-b:active{transform:scale(.97)}
    .gm-b.gold{background:#f2c14e;color:#3a2408}.gm-b.gold:hover{background:#ffd56b}
    .gm-b.warn{border-color:#ff8fa3;color:#ffb3c0}.gm-b.warn.sure{background:#c8243b;color:#fff;border-color:#c8243b}
    .gm-list{max-height:38vh;overflow:auto;text-align:left}.gm-row{display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid #ffffff22;font-weight:800}.gm-row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .gm-row button{border:2px solid #ff8fa3;background:transparent;color:#ffb3c0;border-radius:10px;padding:6px 12px;font:800 .9rem Jakarta,system-ui,sans-serif;cursor:pointer}.gm-row button:hover{background:#c8243b;color:#fff}.gm-empty{opacity:.7;padding:10px 4px}
    .gm-howbtn{position:fixed;bottom:18px;right:222px;z-index:9;height:54px;display:flex;align-items:center;gap:10px;padding:0 24px 0 12px;border-radius:999px;border:0;background:linear-gradient(#fff6e4,#f3e2bd);color:#3b1f14;font:600 1.2rem/1 Fredoka,Jakarta,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 0 #cdb184,inset 0 3px 0 #fffc;transition:transform .14s}.gm-howbtn svg{width:30px;height:30px;flex:none}.gm-howbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #cdb184}
    .gm-card.wide{max-height:94vh;overflow-y:auto}.gm-card.wide:has(.gm-hw){width:min(1120px,94vw)}.gm-card.wide .gm-b.warn{display:none}.gm-hw{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;align-items:start}.gm-hv .gm-vid{width:100%;max-height:none;aspect-ratio:16/9;margin:0;object-fit:contain}.gm-hr .gm-howbody{font-size:clamp(1rem,1.25vw,1.2rem);margin:.6rem 0}.gm-hr .gm-b{margin-top:8px}@media(max-width:820px){.gm-hw{grid-template-columns:1fr}.gm-card.wide:has(.gm-hw){width:min(420px,92vw)}}.gm-card.wide .gm-list{max-height:none;overflow:visible}.gm-vid{display:block;width:100%;max-height:36vh;border-radius:14px;background:#0d3328;margin:0 0 .8rem;border:3px solid #f2c14e}.gm-howbody{font-size:clamp(1.15rem,1.7vw,1.6rem);line-height:1.45;text-align:left}.gm-howbody ol{margin:0 0 6px;padding-left:1.4em}.gm-howbody li{margin:0 0 .55em}
    .gm-card.wide{width:min(760px,92vw)}
/* Storybook Christmas card: cream paper, hand-drawn red ribbon line, pine sprigs, bow, holly, candy cane, gingerbread (all drawn, no emoji) */
    .gm-card{position:relative;border:0;border-radius:24px;padding:68px 30px 104px;background:radial-gradient(120% 90% at 50% 40%,#fffaf0,#f8ecd4 70%,#efdcb8);color:#4a2a1c;box-shadow:0 20px 60px #000b,inset 0 0 0 1px #e6cfa2}
    .gm-card h2{color:#b3263a;text-shadow:none}
    .gm-card p{color:#6b4a38;opacity:1}
    .gm-card .gm-b{border-color:#b3263a;color:#8a1c2e;background:#fff8ea}.gm-card .gm-b:hover{background:#ffe9e4}
    .gm-card .gm-b.gold{background:#c8243b;color:#fff;border-color:#9d1d33}.gm-card .gm-b.gold:hover{background:#d8344a}
    .gm-card .gm-b.warn{border-color:#c8243b;color:#a51d33}.gm-card .gm-b.warn.sure{background:#c8243b;color:#fff}
    .gm-card .gm-row{border-bottom-color:#4a2a1c22}.gm-card .gm-row button{border-color:#c8243b;color:#a51d33}.gm-card .gm-row button:hover{background:#c8243b;color:#fff}
    .gm-card .gm-vid{border:3px solid #b3263a}.gm-hv{position:relative}.gm-play{position:absolute;left:50%;top:50%;width:min(16%,110px);aspect-ratio:1;transform:translate(-50%,-50%);padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 5px 0 #c45d80);transition:transform .14s}.gm-play:hover{transform:translate(-50%,-50%) scale(1.08)}.gm-play svg{width:100%;height:100%;display:block}
    .gm-card>*{position:relative;z-index:1}.gm-card>.gm-deco{position:absolute;inset:0;z-index:0;pointer-events:none}
    .gm-deco>*{position:absolute}.gm-deco svg{overflow:visible;display:block}
    .gm-deco .wt,.gm-deco .wb{left:20px;right:20px;height:14px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='14'%3E%3Cpath d='M0 7Q17 -2 35 7T70 7' fill='none' stroke='%23d8344a' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E") repeat-x}
    .gm-deco .wt{top:10px}.gm-deco .wb{bottom:10px}
    .gm-deco .wl,.gm-deco .wr{top:20px;bottom:20px;width:14px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='70'%3E%3Cpath d='M7 0Q-2 17 7 35T7 70' fill='none' stroke='%23d8344a' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E") repeat-y}
    .gm-deco .wl{left:10px}.gm-deco .wr{right:10px}
    .gm-deco .bow{top:0;left:50%;width:150px;margin-left:-75px}
    .gm-deco .spl{top:12px;left:44px;width:min(190px,27%)}.gm-deco .spr{top:12px;right:44px;width:min(190px,27%);transform:scaleX(-1)}
    .gm-deco .cl{left:18px;bottom:12px;width:170px}.gm-deco .cr{right:18px;bottom:12px;width:140px}
    .gm-deco .st{width:18px}
    @media(max-height:760px){.gm-card{padding:58px 26px 92px}.gm-deco .cl{width:150px}.gm-deco .cr{width:144px}.gm-deco .bow{width:124px;margin-left:-62px}.gm-hr .gm-howbody{font-size:.9rem;line-height:1.3;margin:.3rem 0}.gm-howbody li{margin:0 0 .3em}.gm-hr .gm-b{margin-top:5px;padding-top:9px;padding-bottom:9px}.gm-card.wide h2{font-size:1.6rem}}
    /* match the games: Fredoka, chocolate text, chunky pink pill buttons */
    .gm-card,.gm-card .gm-b,.gm-card .gm-row button{font-family:Fredoka,Jakarta,system-ui,sans-serif}
    .gm-card h2{font-weight:600}.gm-card .gm-howbody{font-weight:500;color:#4a2a1c}
    .gm-card .gm-b{border:0;border-radius:999px;background:linear-gradient(#fff6e4,#f3e2bd);color:#4a2a1c;font-weight:600;box-shadow:0 5px 0 #cdb184,inset 0 3px 0 #fffc;transition:transform .14s}.gm-card .gm-b:hover{background:linear-gradient(#fffaf0,#f8ebca)}
    .gm-card .gm-b:active{transform:translateY(4px);box-shadow:0 1px 0 #cdb184}
    .gm-card .gm-b.gold{background:linear-gradient(#ffc2d4,#ff9fbb);color:#4a2a1c;box-shadow:0 5px 0 #c45d80,inset 0 3px 0 #fff8}.gm-card .gm-b.gold:hover{background:linear-gradient(#ffd0de,#ffa9c2)}.gm-card .gm-b.gold:active{box-shadow:0 1px 0 #c45d80}
    .gm-card .gm-b.warn{background:#fff0ee;color:#a51d33;box-shadow:0 5px 0 #e3a5a5}.gm-card .gm-b.warn.sure{background:#c8243b;color:#fff;box-shadow:0 5px 0 #8a1526}
    .gm-rules{display:none}.gm-hw.open .gm-rules{display:block}
    /* How to play on a wide screen: the whole card is a painted Christmas picture frame (shared/img/xmas-frame.jpg); text sits in its empty middle. Sizes scale with --W so it looks the same on any screen. */
    @media(min-width:821px){.gm-card.wide:has(.gm-hw){--W:min(98vw,calc(98vh*1.7778),1800px);width:var(--W);aspect-ratio:16/9;max-height:none;overflow:hidden;box-sizing:border-box;padding:calc(var(--W)*.142) calc(var(--W)*.15) calc(var(--W)*.04) calc(var(--W)*.105);border-radius:10px;background:#fbf3df url(${VB.replace(/voice\/$/, "img/xmas-frame.jpg")}) center/100% 100% no-repeat;box-shadow:0 20px 60px #000b}
    .gm-card.wide:has(.gm-hw) .gm-deco,.gm-card.wide:has(.gm-hw) h2,.gm-card.wide:has(.gm-hw)>p{display:none}
    .gm-card.wide:has(.gm-hw) .gm-hw{grid-template-columns:56fr 26fr;column-gap:calc(var(--W)*.03);align-items:center}.gm-card.wide:has(.gm-hw) .gm-hw.open{grid-template-columns:50fr 38fr;align-items:start}
    .gm-card.wide:has(.gm-hw) .gm-hr .gm-howbody{font-size:calc(var(--W)*.0128);line-height:1.26;margin:calc(var(--W)*.003) 0}
    .gm-card.wide:has(.gm-hw) .gm-howbody li{margin:0 0 calc(var(--W)*.0015)}.gm-card.wide:has(.gm-hw) .gm-hv{width:90%;justify-self:end}.gm-card.wide:has(.gm-hw) .gm-hw.open .gm-hr .gm-b{font-size:calc(var(--W)*.0155);padding:calc(var(--W)*.0065) 8px;margin-top:calc(var(--W)*.007)}
    .gm-card.wide:has(.gm-hw) .gm-hr .gm-b{font-size:calc(var(--W)*.0158);padding:calc(var(--W)*.0085) 8px;margin-top:calc(var(--W)*.011);border-radius:999px}}
    @media(min-width:821px){.gm-card.wide:has(.gm-hw) .gm-hw:not(.open){grid-template-columns:1fr calc(var(--W)*.105);column-gap:calc(var(--W)*.012)}.gm-card.wide:has(.gm-hw) .gm-hw:not(.open) .gm-hv{width:100%;justify-self:start}.gm-card.wide:has(.gm-hw) .gm-hw:not(.open) .gm-hr .gm-b{font-size:calc(var(--W)*.0108);padding:calc(var(--W)*.0045) 4px;margin-top:calc(var(--W)*.006);box-shadow:0 3px 0 #cdb184,inset 0 2px 0 #fffc}.gm-card.wide:has(.gm-hw) .gm-hw:not(.open) .gm-hr .gm-b.gold{box-shadow:0 3px 0 #c45d80,inset 0 2px 0 #fff8}}
    @media(min-width:521px){.gm-card:not(.wide){padding-bottom:112px}.gm-card:not(.wide) .gm-deco .cl{width:130px}.gm-card:not(.wide) .gm-deco .cr{width:104px}}
    @media(max-width:820px){.gm-card.wide .gm-deco .cl,.gm-card.wide .gm-deco .cr,.gm-card.wide .gm-deco .st{display:none}.gm-card.wide{padding-bottom:30px}}
    @media(max-width:520px){.gm-deco .spl,.gm-deco .spr{width:26%;left:30px}.gm-deco .spr{left:auto;right:30px}.gm-deco .cl{width:120px}.gm-deco .cr{width:116px}.gm-card{padding:66px 22px 100px}}
    .gm-ph{position:fixed;inset:0;z-index:999;display:none;place-items:center;align-content:center;gap:6px;background:#050b14ee;color:#fff;text-align:center;font-family:Jakarta,system-ui,sans-serif;padding:24px;touch-action:none}
    .gm-ph.on{display:grid}.gm-ph b{font-size:2.2rem;color:#f2c14e}.gm-ph span{opacity:.85;font-size:1.05rem}
  `;
  document.head.appendChild(css);

  // ---------- fit the player names on any screen ----------
  // KIT.fitChips(box, '.card-selector') shrinks the names (--cs) until every team card holds all of them. Runs again when the window changes size.
  K.fitChips = (box, sel) => {
    const run = () => {
      if (!box.offsetParent && getComputedStyle(box).position !== 'fixed') return;
      const over = () => [...box.querySelectorAll(sel)].some(t => { const c = t.querySelector('.chips'), k = c && c.lastElementChild; if (!k) return false;
        // layout numbers only (offsets, clientHeight): the cards are tilted and the names drop in with an animation, and both throw off on-screen boxes
        if (k.offsetParent === c && c.offsetParent === t) return c.offsetTop + k.offsetTop + k.offsetHeight > t.clientHeight - 2;
        return k.getBoundingClientRect().bottom > t.getBoundingClientRect().bottom - 3; });
      let cs = 1; box.style.setProperty('--cs', 1);
      while (cs > .4 && over()) { cs = Math.round((cs - .03) * 100) / 100; box.style.setProperty('--cs', cs); }
    };
    if (!box._fit) { let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => box._fit(), 150); }); }
    box._fit = run; run(); try { document.fonts.ready.then(() => box._fit()); } catch (_) {}   // the fonts arrive after the first run and change the name sizes
  };

  // ---------- keep the screen awake (for pages that don't open a room, like Gift Grab) ----------
  K.keepAwake = () => {
    let wl = null;
    const lock = async () => { try { if (navigator.wakeLock && document.visibilityState === 'visible' && !(wl && !wl.released)) wl = await navigator.wakeLock.request('screen'); } catch (_) {} };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') lock(); });
    addEventListener('pointerdown', lock); lock();   // a tap also counts as a fresh chance if the browser refused the first time
  };

  // ---------- phone covers ----------
  let ph = null, kicked = false;
  const cover = (title, text, on) => {
    if (!ph) { ph = document.createElement('div'); ph.className = 'gm-ph'; document.body.appendChild(ph); }
    if (on) ph.innerHTML = `<b>${title}</b><span>${text}</span>`; ph.classList.toggle('on', !!on);
  };
  K.phonePause = on => { if (!kicked) cover('Paused', 'The host paused the game. Hang tight!', !!on); };
  K.phoneKicked = () => { kicked = true; cover('You were removed', 'The host removed you from this game. If that was a mistake, close this tab and scan the code again.', true); };

  // ---------- big-screen menu ----------
  // o.state(): 'idle' (lobby), 'live' (counting down or playing) or 'done' (results showing)
  // o.howTo: html (an <ol>) for the "How to play" screen, also shown by a button while in the lobby.
  // o.players(): [{id, name}] and o.kick(id) add a "Remove a player" screen.
  // o.onPause(on): game-specific extras (tell phones, freeze a bar...). o.restart(): start the round again from the top.
  K.gameMenu = o => {
    const btn = document.createElement('button');
    btn.className = 'icon-btn gm-btn'; btn.style.right = '150px'; btn.setAttribute('aria-label', 'Pause menu'); btn.title = 'Pause menu (Esc)';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
    document.body.appendChild(btn);

    const ov = document.createElement('div'); ov.className = 'gm-ov';
const XD = (function () {
      var G = '#3d7a44', G2 = '#2c6236', R = '#d8344a', RD = '#9d1d33';
      function sprig(n) { var o = '<path d="M2 34Q60 28 150 8" fill="none" stroke="#4a6b3a" stroke-width="3" stroke-linecap="round"/>';
        for (var i = 0; i < n; i++) { var t = i / (n - 1), x = 12 + t * 134, y = 33 - t * 25 - Math.sin(t * 3.1) * 2, l = 17 - t * 7, c = i % 2 ? G : G2;
          o += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (l * .7).toFixed(1) + ' -' + (l * .8).toFixed(1) + 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (l * .35).toFixed(1) + ' ' + (l * .95).toFixed(1) + '" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round" fill="none"/>'; }
        return o; }
      function berry(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#d62839" stroke="#8f1426" stroke-width="1.4"/><circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .28 + '" fill="#fff" opacity=".8"/>'; }
      function holly(x, y, rot, sc) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sc + ')"><path d="M0 0L5-6 9-2 15-8 21-3 29-7 40 0 29 7 21 3 15 8 9 2 5 6Z" fill="#2f7d46" stroke="#1d5a31" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 0H34" stroke="#bfe3b0" stroke-width="1.2" opacity=".7"/></g>'; }
      function star(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z" fill="#e8b53a"/>'; }
      var F = ' filter="url(#gmw)"';
      var defs = '<svg width="0" height="0" style="position:absolute"><filter id="gmw" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></svg>';
      var bow = '<svg class="bow" viewBox="0 0 160 76"><g' + F + ' stroke="' + RD + '" stroke-width="2.2" stroke-linejoin="round"><path d="M80 36C62 4 16 6 18 32C20 56 64 48 80 36Z" fill="' + R + '"/><path d="M80 36C98 4 144 6 142 32C140 56 96 48 80 36Z" fill="' + R + '"/><path d="M76 42C68 54 60 64 50 72L62 66 66 74C72 62 78 54 82 44Z" fill="#c42a40"/><path d="M84 42C92 54 100 64 110 72L98 66 94 74C88 62 82 54 78 44Z" fill="#c42a40"/><ellipse cx="80" cy="37" rx="9" ry="8" fill="#e84b60"/></g><path d="M30 28C42 20 56 24 68 34M130 28C118 20 104 24 92 34" stroke="#ff9aa8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
      var spl = '<svg class="spl" viewBox="0 0 160 52"><g' + F + '>' + sprig(14) + berry(30, 20, 5.5) + berry(40, 14, 5) + berry(35, 27, 5) + holly(52, 16, -35, .7) + '</g></svg>';
      var cane = '<g' + F + '><path d="M84 98V40C84 12 48 12 48 40" fill="none" stroke="#b3263a" stroke-width="16" stroke-linecap="round"/><path d="M84 98V40C84 12 48 12 48 40" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M84 98V40C84 12 48 12 48 40" fill="none" stroke="#d8344a" stroke-width="11" stroke-dasharray="7 8.5" stroke-linecap="butt"/><path d="M84 66l-12 -10 -4 12 8 4z M84 66l12 -10 4 12 -8 4z" fill="' + R + '" stroke="' + RD + '" stroke-width="1.8" stroke-linejoin="round"/><circle cx="84" cy="66" r="4.5" fill="#e84b60" stroke="' + RD + '" stroke-width="1.6"/></g>';
      var cr = '<svg class="cr" viewBox="34 4 116 108"><g' + F + '><path d="M60 104Q100 92 146 70" stroke="#4a6b3a" stroke-width="3" fill="none" stroke-linecap="round"/></g>' + (function () { var o = ''; for (var i = 0; i < 9; i++) { var t = i / 8, x = 70 + t * 70, y = 100 - t * 28; o += '<path d="M' + x + ' ' + y + 'l8 -12M' + x + ' ' + y + 'l3 12" stroke="' + (i % 2 ? G : G2) + '" stroke-width="3.6" stroke-linecap="round"/>'; } return o; })() + cane + '<g' + F + '>' + holly(92, 90, -150, .8) + holly(96, 96, -20, .8) + berry(96, 92, 5.5) + berry(106, 96, 5) + berry(100, 102, 5) + '</g>' + star(14, 54, .9) + star(130, 30, .7) + '</svg>';
      var tree = '<g' + F + '><path d="M30 8L8 44H52Z" fill="#2f7a44" stroke="#1d5a31" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 26L3 70H57Z" fill="#2f7a44" stroke="#1d5a31" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 50L-2 98H62Z" fill="#2f7a44" stroke="#1d5a31" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 8L20 24Q25 20 30 26Q35 20 40 24Z M30 28L17 48Q23 44 28 50Q34 44 40 48Q46 44 46 50L36 34Z M30 52L12 76Q19 72 24 78Q30 72 36 78Q42 72 49 77L36 56Z" fill="#fff" stroke="#b9d3e3" stroke-width="1.2" stroke-linejoin="round"/><rect x="26" y="98" width="8" height="8" fill="#8a5a2b"/></g>';
      var gb = '<g' + F + ' transform="translate(56 54)"><path d="M17 17L4 20C0 22 0 27 5 27L15 25 12 40 7 50C5 54 12 55 15 51L22 42 29 51C32 55 39 54 36 50L31 40 28 25 38 27C43 27 43 22 39 20L27 17Z" fill="#cf9552" stroke="#8a531f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="22" cy="9" r="10" fill="#cf9552" stroke="#8a531f" stroke-width="1.8"/><path d="M6 25L2 24M38 25L42 24M10 50L14 52M34 50L30 52M18 17Q22 21 26 17" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="18.5" cy="8" r="1.4" fill="#5a3010"/><circle cx="25.5" cy="8" r="1.4" fill="#5a3010"/><path d="M18 12Q22 15 26 12" stroke="#5a3010" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="14" cy="11" r="2" fill="#f08a80" opacity=".7"/><circle cx="30" cy="11" r="2" fill="#f08a80" opacity=".7"/><circle cx="22" cy="27" r="2" fill="#d8344a"/><circle cx="22" cy="34" r="2" fill="#d8344a"/><circle cx="22" cy="41" r="2" fill="#d8344a"/></g>';
      var snow = '<ellipse cx="62" cy="106" rx="60" ry="7" fill="#fff" stroke="#c4d8e6" stroke-width="1.5"/>';
      var cl = '<svg class="cl" viewBox="-6 0 140 112"><g transform="translate(6 0)">' + tree + '</g>' + snow + gb + star(120, 20, .8) + star(100, 52, .6) + '</svg>';
      var sts = star(0, 9, 1);
      function st(l, t, r, b) { return '<svg class="st" viewBox="-10 -10 20 20" style="' + (l ? 'left:' + l + ';' : '') + (r ? 'right:' + r + ';' : '') + (t ? 'top:' + t + ';' : '') + (b ? 'bottom:' + b + ';' : '') + '">' + star(0, 0, 1) + '</svg>'; }
      return defs + '<div class="wt"></div><div class="wb"></div><div class="wl"></div><div class="wr"></div>' + spl + '<svg class="spr" viewBox="0 0 160 52"><g' + F + '>' + sprig(14) + berry(30, 20, 5.5) + berry(40, 14, 5) + berry(35, 27, 5) + holly(52, 16, -35, .7) + '</g></svg>' + bow + cl + cr + st('38%', '', '', '14px') + st('', '', '36%', '16px');
    })();
    ov.innerHTML = '<div class="gm-card" role="dialog" aria-modal="true"><div class="gm-deco" aria-hidden="true">' + XD + '</div><h2></h2><p></p><div class="gm-main"><button class="gm-b gold" data-a="resume"></button><button class="gm-b" data-a="restart">Restart</button><button class="gm-b" data-a="how">How to play</button><button class="gm-b" data-a="players">Remove a player</button><button class="gm-b" data-a="full">Full screen</button></div><div class="gm-list" style="display:none"></div><button class="gm-b warn" data-a="exit">Exit to all games</button></div>';
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s), exitB = $('[data-a=exit]'); let wasLive = false, sure = 0;

    const open = () => {
      if (ov.classList.contains('on')) return;
      const s = o.state(); wasLive = s === 'live';
      if (wasLive) { setPaused(true); o.onPause && o.onPause(true); }
      $('h2').textContent = wasLive ? 'Paused' : 'Menu';
      $('p').textContent = wasLive ? 'The game is frozen. Phones show a Paused screen.' : 'Pick what to do next.';
      $('[data-a=resume]').textContent = wasLive ? 'Resume' : 'Close';
      $('[data-a=restart]').style.display = s === 'idle' ? 'none' : '';
      $('[data-a=restart]').textContent = s === 'done' ? 'Play again' : 'Restart';
      $('[data-a=players]').style.display = o.players && o.players().length ? '' : 'none'; showMain();
      $('[data-a=how]').style.display = o.howTo ? '' : 'none'; ov.querySelector('.gm-card').classList.remove('wide'); howFromMenu = true;
      resetExit(); ov.classList.add('on'); $('[data-a=resume]').focus();
    };
    const close = () => { hush(); giveBack(); ov.classList.remove('on'); if (wasLive) { setPaused(false); o.onPause && o.onPause(false); } wasLive = false; resetExit(); };
    const main = $('.gm-main'), list = $('.gm-list');
    const showMain = () => { ov.querySelector('.gm-card').classList.remove('wide'); main.style.display = ''; list.style.display = 'none'; $('h2').textContent = wasLive ? 'Paused' : 'Menu'; };
    const showList = () => {
      const ps = o.players ? o.players() : []; main.style.display = 'none'; list.style.display = ''; $('h2').textContent = 'Remove a player'; $('p').textContent = 'Tap Remove to take someone out of the game.';
      list.innerHTML = (ps.map(p => `<div class="gm-row"><span>${K.esc ? K.esc(p.name) : p.name}</span><button data-k="${p.id}">Remove</button></div>`).join('') || '<div class="gm-empty">Nobody has joined yet.</div>') + '<button class="gm-b" data-a="back">Back</button>';
    };
    let howFromMenu = true;
    // Read the steps out loud with the computer's own voice (free, built in, no files). Starts by itself when the screen opens.
    let au = null, held = false;
    const giveBack = () => { try { const M = KIT.MUSIC; if (held) { held = false; if (M.cur) M.play(M.cur); else if (M.el) { M.on = true; M.el.play().catch(() => {}); } } } catch (_) {} };
    const hush = () => { try { speechSynthesis.cancel(); } catch (_) {} try { const v = list.querySelector('video'); if (v) v.pause(); } catch (_) {} try { if (au) { au.pause(); au.currentTime = 0; } } catch (_) {} };
    const say = () => { if (o.voice && VB) { hush(); try { au = au || new Audio(VB + o.voice + '.mp3'); au.play().catch(() => speakOld()); } catch (_) { speakOld(); } return; } speakOld(); };
    const speakOld = () => { try { hush(); const u = new SpeechSynthesisUtterance([...list.querySelectorAll('li')].map((li, i) => 'Step ' + (i + 1) + '. ' + li.textContent).join(' ')); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); } catch (_) {} };
    const showHow = () => {
      main.style.display = 'none'; list.style.display = ''; $('h2').textContent = 'How to play'; $('p').textContent = ''; ov.querySelector('.gm-card').classList.add('wide');
      const vid = o.voice && VD ? `<video class="gm-vid" src="${VD}${o.voice}.mp4" playsinline controls preload="metadata" poster="${VD}${o.voice}.jpg"></video><button class="gm-play" aria-label="Play the video"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#ff9fbb" stroke="#3b1f14" stroke-width="3"/><path d="M26 19l19 13-19 13z" fill="#3b1f14"/></svg></button>` : '';
      const bk = `<button class="gm-b gold" data-a="howback">${howFromMenu ? 'Back' : 'Back to the lobby'}</button>`, steps = `<div class="gm-howbody">${o.howTo}</div><button class="gm-b" data-a="speak">Read it out loud</button>`, rb = '<button class="gm-b" data-a="rules">Show the rules</button>';
      list.innerHTML = vid ? `<div class="gm-hw"><div class="gm-hv">${vid}</div><div class="gm-hr">${bk}${rb}<div class="gm-rules">${steps}</div></div></div>` : steps + bk;
      if (vid) { const v = list.querySelector('video'), pb = list.querySelector('.gm-play'); v.addEventListener('play', () => { pb.style.display = 'none'; try { const M = KIT.MUSIC; if (!held) held = !!(M.on && (M.cur || (M.el && !M.el.paused))); if (held) M.stop(); } catch (_) {} }); pb.onclick = () => v.play().catch(() => {}); } else say();
    };
    const resetExit = () => { clearTimeout(sure); exitB.classList.remove('sure'); exitB.textContent = 'Exit to all games'; };

    btn.onclick = open;
    if (o.howTo) {   // a big "How to play" button while waiting in the lobby; Back returns to the lobby
      const hb = document.createElement('button'); hb.className = 'gm-howbtn'; hb.innerHTML = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#ff9fbb"/><path d="M11.5 12.5a4.5 4.5 0 119 0c0 3-4.5 3.4-4.5 6.5" fill="none" stroke="#3b1f14" stroke-width="3.4" stroke-linecap="round"/><circle cx="16" cy="24" r="2.1" fill="#3b1f14"/></svg>How to play'; hb.style.display = 'none'; document.body.appendChild(hb);
      hb.onclick = () => { open(); howFromMenu = false; showHow(); };
      setInterval(() => { hb.style.display = o.state() === 'idle' && !ov.classList.contains('on') ? '' : 'none'; }, 400);
    }
    ov.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a, k = e.target.dataset && e.target.dataset.k;
      if (e.target === ov) return close();
      if (a === 'players') return showList();
      if (a === 'how') { howFromMenu = true; return showHow(); }
      if (a === 'rules') { const hw = ov.querySelector('.gm-hw'), op = hw.classList.toggle('open'); e.target.textContent = op ? 'Hide the rules' : 'Show the rules'; return; }
      if (a === 'speak') return say();
      if (a === 'howback') { hush(); giveBack(); if (howFromMenu) { ov.querySelector('.gm-card').classList.remove('wide'); $('p').textContent = wasLive ? 'The game is frozen. Phones show a Paused screen.' : 'Pick what to do next.'; return showMain(); } return close(); }
      if (a === 'back') { $('p').textContent = wasLive ? 'The game is frozen. Phones show a Paused screen.' : 'Pick what to do next.'; return showMain(); }
      if (k) { o.kick && o.kick(k); e.target.closest('.gm-row').remove(); if (!list.querySelector('.gm-row')) list.insertAdjacentHTML('afterbegin', '<div class="gm-empty">Nobody left to remove.</div>'); return; }
      if (a === 'resume') close();
      if (a === 'full') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (_) {} return close(); }
      if (a === 'restart') { close(); K.clearAfter(); K.MUSIC && K.MUSIC.stop(); o.restart(); }
      if (a === 'exit') {
        if (!exitB.classList.contains('sure')) { exitB.classList.add('sure'); exitB.textContent = 'Tap again to leave the game'; sure = setTimeout(resetExit, 3500); }
        else location.href = '../';
      }
    });
    addEventListener('keydown', e => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); ov.classList.contains('on') ? close() : open(); }
    });
    return { open, close };
  };
})();
