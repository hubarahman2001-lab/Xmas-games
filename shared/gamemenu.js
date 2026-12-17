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
    .gm-howbtn{position:fixed;bottom:18px;right:222px;z-index:9;height:54px;display:flex;align-items:center;gap:10px;padding:0 22px 0 12px;border-radius:999px;border:3px solid #f2c14e;background:#17463a;color:#fff;font:800 1.2rem/1 Jakarta,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 0 #0b2a1f}.gm-howbtn svg{width:30px;height:30px;flex:none}.gm-howbtn:active{transform:translateY(3px);box-shadow:0 3px 0 #0b2a1f}
    .gm-card.wide{max-height:94vh;overflow-y:auto}.gm-card.wide:has(.gm-hw){width:min(1120px,94vw)}.gm-card.wide .gm-b.warn{display:none}.gm-hw{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;align-items:start}.gm-hv .gm-vid{width:100%;max-height:none;aspect-ratio:16/9;margin:0;object-fit:contain}.gm-hr .gm-howbody{font-size:clamp(1rem,1.25vw,1.2rem);margin:.6rem 0}.gm-hr .gm-b{margin-top:8px}@media(max-width:820px){.gm-hw{grid-template-columns:1fr}.gm-card.wide:has(.gm-hw){width:min(420px,92vw)}}.gm-card.wide .gm-list{max-height:none;overflow:visible}.gm-vid{display:block;width:100%;max-height:36vh;border-radius:14px;background:#0d3328;margin:0 0 .8rem;border:3px solid #f2c14e}.gm-howbody{font-size:clamp(1.15rem,1.7vw,1.6rem);line-height:1.45;text-align:left}.gm-howbody ol{margin:0 0 6px;padding-left:1.4em}.gm-howbody li{margin:0 0 .55em}
    .gm-card.wide{width:min(760px,92vw)}
    /* Christmas wreath look: candy-stripe frame, holly garland, cranberries, candy canes and peppermints (all drawn, no emoji) */
    .gm-card{position:relative;border:11px solid transparent;border-radius:26px;padding:46px 26px 40px;background:linear-gradient(#17463a,#0f3b2e) padding-box,repeating-linear-gradient(135deg,#e2384f 0 13px,#fff 13px 26px) border-box;box-shadow:inset 0 0 0 3px #f2c14e,0 20px 60px #000a}
    .gm-card::before,.gm-card::after{content:"";position:absolute;left:0;right:0;height:34px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='34' viewBox='0 0 96 34'%3E%3Cpath d='M0 17Q24 5 48 17T96 17' fill='none' stroke='%231f6b45' stroke-width='3'/%3E%3Cg fill='%232f9a5f' stroke='%231a5a3a' stroke-width='1.5'%3E%3Cpath d='M20 13C26 0 40 2 44 10 34 18 26 18 20 13Z'/%3E%3Cpath d='M76 21C70 34 56 32 52 24 62 16 70 16 76 21Z'/%3E%3C/g%3E%3Cg fill='%23d6203f' stroke='%238f1229' stroke-width='1'%3E%3Ccircle cx='48' cy='16' r='5.5'/%3E%3Ccircle cx='57' cy='12' r='4.5'/%3E%3Ccircle cx='40' cy='22' r='4.5'/%3E%3C/g%3E%3Ccircle cx='46.5' cy='14' r='1.6' fill='%23fff' opacity='.8'/%3E%3C/svg%3E") repeat-x center}
    .gm-card::before{top:3px}.gm-card::after{bottom:3px;transform:scaleY(-1)}
    .gm-card>*{position:relative;z-index:1}.gm-card>.gm-deco{position:absolute;inset:0;z-index:0;pointer-events:none}
    .gm-deco svg{position:absolute;overflow:visible}.gm-deco .tl{left:6px;top:20px;width:44px}.gm-deco .tr{right:6px;top:20px;width:44px;transform:scaleX(-1)}
    .gm-deco .bl{left:2px;bottom:12px;width:74px}.gm-deco .br{right:2px;bottom:12px;width:74px;transform:scaleX(-1)}
    .gm-deco i{position:absolute;width:34px;height:34px;border-radius:50%;background:radial-gradient(#fff 0 22%,transparent 23%),repeating-conic-gradient(#e2384f 0 22.5deg,#fff 22.5deg 45deg);box-shadow:0 0 0 3px #fff,0 4px 0 #0006}
    @media(max-height:760px){.gm-card{padding:40px 24px 34px}.gm-hr .gm-howbody{font-size:.9rem;line-height:1.3;margin:.3rem 0}.gm-howbody li{margin:0 0 .3em}.gm-hr .gm-b{margin-top:5px;padding-top:9px;padding-bottom:9px}.gm-card.wide h2{font-size:1.6rem}}
    .gm-deco i.l{left:-6px;top:46%}.gm-deco i.r{right:-6px;top:46%}
    .gm-ph{position:fixed;inset:0;z-index:999;display:none;place-items:center;align-content:center;gap:6px;background:#050b14ee;color:#fff;text-align:center;font-family:Jakarta,system-ui,sans-serif;padding:24px;touch-action:none}
    .gm-ph.on{display:grid}.gm-ph b{font-size:2.2rem;color:#f2c14e}.gm-ph span{opacity:.85;font-size:1.05rem}
  `;
  document.head.appendChild(css);

  // ---------- fit the player names on any screen ----------
  // KIT.fitChips(box, '.card-selector') shrinks the names (--cs) until every team card holds all of them. Runs again when the window changes size.
  K.fitChips = (box, sel) => {
    const run = () => {
      if (!box.offsetParent && getComputedStyle(box).position !== 'fixed') return;
      const over = () => [...box.querySelectorAll(sel)].some(t => { const c = t.querySelector('.chips'), k = c && c.lastElementChild; return k && k.getBoundingClientRect().bottom > t.getBoundingClientRect().bottom - 3; });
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
    ov.innerHTML = '<div class="gm-card" role="dialog" aria-modal="true"><div class="gm-deco" aria-hidden="true"><svg class="tl" viewBox="0 0 40 90"><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#9a1c30" stroke-width="13" stroke-linecap="round"/><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#e2384f" stroke-width="9" stroke-dasharray="7 7"/></svg><svg class="tr" viewBox="0 0 40 90"><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#9a1c30" stroke-width="13" stroke-linecap="round"/><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M10 86V30a14 14 0 0 1 28 0" fill="none" stroke="#e2384f" stroke-width="9" stroke-dasharray="7 7"/></svg><svg class="bl" viewBox="0 0 80 60"><g fill="#2f9a5f" stroke="#1a5a3a" stroke-width="2"><path d="M8 50C14 28 36 22 52 30 42 48 24 56 8 50Z"/><path d="M24 54C30 34 52 30 70 38 58 54 40 60 24 54Z"/></g><g fill="#d6203f" stroke="#8f1229" stroke-width="1.5"><circle cx="30" cy="38" r="8"/><circle cx="43" cy="32" r="6.5"/><circle cx="22" cy="49" r="6"/></g><circle cx="27.5" cy="35" r="2.4" fill="#fff" opacity=".8"/></svg><svg class="br" viewBox="0 0 80 60"><g fill="#2f9a5f" stroke="#1a5a3a" stroke-width="2"><path d="M8 50C14 28 36 22 52 30 42 48 24 56 8 50Z"/><path d="M24 54C30 34 52 30 70 38 58 54 40 60 24 54Z"/></g><g fill="#d6203f" stroke="#8f1229" stroke-width="1.5"><circle cx="30" cy="38" r="8"/><circle cx="43" cy="32" r="6.5"/><circle cx="22" cy="49" r="6"/></g><circle cx="27.5" cy="35" r="2.4" fill="#fff" opacity=".8"/></svg><i class="l"></i><i class="r"></i></div><h2></h2><p></p><div class="gm-main"><button class="gm-b gold" data-a="resume"></button><button class="gm-b" data-a="restart">Restart</button><button class="gm-b" data-a="how">How to play</button><button class="gm-b" data-a="players">Remove a player</button><button class="gm-b" data-a="full">Full screen</button></div><div class="gm-list" style="display:none"></div><button class="gm-b warn" data-a="exit">Exit to all games</button></div>';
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
    const giveBack = () => { try { const M = KIT.MUSIC; if (held && M.el) { held = false; M.on = true; M.el.play().catch(() => {}); } } catch (_) {} };
    const hush = () => { try { speechSynthesis.cancel(); } catch (_) {} try { const v = list.querySelector('video'); if (v) v.pause(); } catch (_) {} try { if (au) { au.pause(); au.currentTime = 0; } } catch (_) {} };
    const say = () => { if (o.voice && VB) { hush(); try { au = au || new Audio(VB + o.voice + '.mp3'); au.play().catch(() => speakOld()); } catch (_) { speakOld(); } return; } speakOld(); };
    const speakOld = () => { try { hush(); const u = new SpeechSynthesisUtterance([...list.querySelectorAll('li')].map((li, i) => 'Step ' + (i + 1) + '. ' + li.textContent).join(' ')); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); } catch (_) {} };
    const showHow = () => {
      main.style.display = 'none'; list.style.display = ''; $('h2').textContent = 'How to play'; $('p').textContent = ''; ov.querySelector('.gm-card').classList.add('wide');
      const vid = o.voice && VD ? `<video class="gm-vid" src="${VD}${o.voice}.mp4" playsinline controls autoplay preload="auto"></video>` : '';
      const bk = `<button class="gm-b gold" data-a="howback">${howFromMenu ? 'Back' : 'Back to the lobby'}</button>`, steps = `<div class="gm-howbody">${o.howTo}</div><button class="gm-b" data-a="speak">Read it out loud</button>`;
      list.innerHTML = vid ? `<div class="gm-hw"><div class="gm-hv">${vid}</div><div class="gm-hr">${bk}${steps}</div></div>` : steps + bk;
      if (vid) { try { const M = KIT.MUSIC; held = !!(M.on && M.el && !M.el.paused); if (held) M.stop(); } catch (_) {} const v = list.querySelector('video'); v.play().catch(() => {}); } else say();
    };
    const resetExit = () => { clearTimeout(sure); exitB.classList.remove('sure'); exitB.textContent = 'Exit to all games'; };

    btn.onclick = open;
    if (o.howTo) {   // a big "How to play" button while waiting in the lobby; Back returns to the lobby
      const hb = document.createElement('button'); hb.className = 'gm-howbtn'; hb.innerHTML = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#f2c14e"/><path d="M11.5 12.5a4.5 4.5 0 119 0c0 3-4.5 3.4-4.5 6.5" fill="none" stroke="#17463a" stroke-width="3.4" stroke-linecap="round"/><circle cx="16" cy="24" r="2.1" fill="#17463a"/></svg>How to play'; hb.style.display = 'none'; document.body.appendChild(hb);
      hb.onclick = () => { open(); howFromMenu = false; showHow(); };
      setInterval(() => { hb.style.display = o.state() === 'idle' && !ov.classList.contains('on') ? '' : 'none'; }, 400);
    }
    ov.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a, k = e.target.dataset && e.target.dataset.k;
      if (e.target === ov) return close();
      if (a === 'players') return showList();
      if (a === 'how') { howFromMenu = true; return showHow(); }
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
