/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Waiting-lobby show for the big screen: join counter, sleigh name banners, cracker jokes + facts, lobby music.
// Games call KIT.lobby.open(netEl) when the room is ready, KIT.lobby.set(count, newName) on join/leave, KIT.lobby.close() on start.
(function () {
  const JOKES = [
    ['What do you call an old snowman?', 'Water.'], ['What do elves learn at school?', 'The elf-abet.'],
    ['What do you call Santa when he stops moving?', 'Santa Pause.'], ['What do reindeer hang on their trees?', 'Horn-aments.'],
    ['What do snowmen eat for breakfast?', 'Snowflakes.'], ['What falls at Christmas but never gets hurt?', 'Snow.'],
    ['What did one snowman say to the other?', 'Can you smell carrots?'], ['What do you get if you cross a snowman and a vampire?', 'Frostbite.'],
    ['How do snowmen get around?', 'By icicle.'], ["What's every elf's favourite music?", 'Wrap.'],
    ['Who delivers presents to cats?', 'Santa Paws.'], ['What did the gingerbread man put on his bed?', 'A cookie sheet.'],
    ['What do you call a reindeer with no eyes?', 'No idea.'], ['Why did Santa go to music school?', 'To work on his wrapping.'],
  ];
  const FACTS = [
    'Jingle Bells was the first song played in space, on Gemini 6 in 1965.', 'Rudolph was created in 1939 for a store colouring book.',
    'Silent Night was first sung in 1818, in a small church in Austria.', 'Christmas crackers were invented in London in the 1840s by a sweet maker.',
    'Carol of the Bells comes from a Ukrainian folk song called Shchedryk.', 'Both male and female reindeer grow antlers.',
    "A reindeer's nose warms icy air before it reaches its lungs.", "Santa's reindeer were first named in a poem from 1823.",
    'Norway has sent London a Christmas tree for Trafalgar Square every year since 1947.', 'Deck the Halls is sung to an old Welsh tune.',
    'Mistletoe has no roots of its own: it grows on other trees.', 'Snowflakes almost always have six sides.',
  ];
  const css = `
  .jjc{display:inline-flex;align-items:baseline;gap:.35em;font-family:'JJ',sans-serif;font-weight:400;letter-spacing:.02em}
  .jjc b{font-size:2.3em;line-height:1;font-weight:400;display:inline-block}.jjc b.bump{animation:jjBump .5s cubic-bezier(.32,.72,0,1)}
  .jjc small{font-family:inherit;opacity:.7;font-size:.95em}
  .jjtap{display:block;margin-top:4px;font-size:.85em;opacity:.75;animation:jjBlink 1.6s infinite alternate}
  @keyframes jjBump{0%{transform:scale(1)}35%{transform:scale(1.45)}100%{transform:scale(1)}} @keyframes jjBlink{to{opacity:.35}}
  #jjSleigh{position:fixed;top:6px;left:0;z-index:30;pointer-events:none;display:flex;align-items:center;transform:translateX(105vw);filter:drop-shadow(0 6px 10px #0005)}
  #jjSleigh.fly{animation:jjFly 6s linear forwards} @keyframes jjFly{0%{transform:translateX(105vw)}85%{opacity:1}100%{transform:translateX(31vw);opacity:0}}
  #jjSleigh svg{width:clamp(150px,13vw,230px);height:auto;animation:jjBob 1s ease-in-out infinite alternate} @keyframes jjBob{to{translate:0 -8px}}
  #jjSleigh .rope{width:30px;height:2px;background:#e0a73a;margin:0 -2px}
  #jjSleigh .ban{font-family:'JJ',sans-serif;font-size:clamp(18px,1.9vw,30px);color:#fff6e4;background:linear-gradient(#e8384f,#b81f35);padding:.35em .9em .3em;border-radius:6px 14px 14px 6px;border:3px solid #f2c14e;white-space:nowrap;text-shadow:0 2px 0 #7a1220;animation:jjFlap .5s ease-in-out infinite alternate}
  #jjSleigh .ban em{font-style:normal;color:#ffd96b} @keyframes jjFlap{to{transform:skewY(-2deg) translateY(3px)}}
  #jjSign{position:fixed;top:0;left:calc(50% + 120px);z-index:29;width:min(440px,40vw);pointer-events:none;transform-origin:50% -60px;transform:translate(-50%,-115%);transition:transform .9s cubic-bezier(.32,.72,0,1)}
  #jjSign.on{transform:translate(-50%,0);animation:jjSwing 3.2s ease-in-out infinite alternate} @keyframes jjSwing{from{rotate:-1.6deg}to{rotate:1.6deg}}
  #jjSign .str{display:flex;justify-content:space-between;padding:0 18%}#jjSign .str i{width:3px;height:clamp(40px,8vh,90px);background:#e0a73a;border-radius:2px}
  #jjSign .card{position:relative;background:#fff8ee;border:4px solid #c8243b;outline:3px dashed #f2c14e;outline-offset:-12px;border-radius:20px;padding:22px 26px 20px;text-align:center;color:#3a1a12;box-shadow:0 18px 40px #0006}
  #jjSign h4{margin:0 0 8px;font-family:'JJ',sans-serif;font-weight:400;font-size:clamp(16px,1.5vw,22px);letter-spacing:.12em;color:#c8243b}
  #jjSign p{margin:0;font-family:system-ui,sans-serif;font-weight:800;font-size:clamp(17px,1.6vw,26px);line-height:1.3}
  #jjSign .a{margin-top:12px;font-family:'JJ',sans-serif;font-weight:400;font-size:clamp(22px,2.2vw,34px);color:#1f7a56;opacity:0;transform:scale(.6);transition:all .5s cubic-bezier(.32,.72,0,1)}
  #jjSign .a.on{opacity:1;transform:none}
  #jjSign .bow{position:absolute;top:-16px;left:50%;translate:-50% 0;width:54px}`;
  const SLEIGH = `<svg viewBox="0 0 230 90"><g transform="translate(150 0)">${[0, 44].map(x => `<g transform="translate(${x} 0)"><ellipse cx="22" cy="54" rx="20" ry="9" fill="#a86a43"/><path d="M34 48q6-12 10-14l6 4q-4 8-10 14z" fill="#a86a43"/><ellipse cx="48" cy="34" rx="7.5" ry="5.5" fill="#b9784c"/><circle cx="55" cy="35" r="${x ? 3 : 2}" fill="${x ? '#ff3b4f' : '#2b1d1a'}"/><path d="M44 29l-4-11m2 5-6-2m10-2 2-11m-1 6 6-3" stroke="#6b4228" stroke-width="2" stroke-linecap="round"/><path d="M10 60l-6 12M18 62l2 12M28 62l8 10M34 60l2 14" stroke="#6b4228" stroke-width="3" stroke-linecap="round"/></g>`).join('')}</g>
    <path d="M112 54h38" stroke="#c9a77f" stroke-width="2"/><path d="M22 50h70l8-18h14l-6 30c-2 10-10 16-20 16H26c-8 0-14-6-12-14z" fill="#c8243b"/><path d="M16 86h96c10 0 14-8 12-14" stroke="#f2c14e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="62" y="30" width="18" height="16" rx="2" fill="#1f7a56"/><path d="M71 30v16M62 38h18" stroke="#f2c14e" stroke-width="3"/><circle cx="48" cy="36" r="11" fill="#c8243b"/><circle cx="48" cy="30" r="7" fill="#ffdcc0"/><path d="M40 26q8-14 18-2" fill="#c8243b"/><circle cx="60" cy="23" r="3" fill="#fff"/><path d="M40 36q8 8 16 0" fill="#fff"/></svg>`;
  const BOW = `<svg viewBox="0 0 54 30"><path d="M27 15C14 0 2 4 6 14s14 6 21 1c7 5 17 9 21-1S40 0 27 15z" fill="#c8243b"/><circle cx="27" cy="15" r="6" fill="#e8384f"/></svg>`;
  let net = null, count = 0, open = false, done = false, queue = [], flying = false, signT = 0, i = 0, started = false;
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  const shuffle = a => a.sort(() => Math.random() - .5), deck = shuffle([...JOKES.map(j => ({ j })), ...FACTS.map(f => ({ f }))]);
  function drawCount(bump) {
    if (!net) return;
    net.innerHTML = `<span class="jjc"><b class="${bump ? 'bump' : ''}">${count}</b>${count === 1 ? 'player' : 'players'} in</span>${started || !open ? '' : '<span class="jjtap">Click anywhere for music</span>'}`;
  }
  function fly() {
    if (flying || !queue.length || !open) return;
    const names = queue.splice(0), list = names.length > 3 ? `${names.slice(0, 2).join(', ')} <em>+ ${names.length - 2} more</em>` : names.join(', ').replace(/, ([^,]*)$/, ' & $1');
    const s = document.getElementById('jjSleigh'); s.querySelector('.ban').innerHTML = `${list} <em>joined!</em>`;
    flying = true; s.classList.remove('fly'); void s.offsetWidth; s.classList.add('fly');
    setTimeout(() => { flying = false; fly(); }, 6000);
  }
  function sign() {
    if (!open) return;
    const s = document.getElementById('jjSign'), c = deck[i++ % deck.length];
    s.querySelector('h4').textContent = c.j ? 'CRACKER JOKE' : 'DID YOU KNOW?';
    s.querySelector('p').textContent = c.j ? c.j[0] : c.f;
    const a = s.querySelector('.a'); a.textContent = c.j ? c.j[1] : ''; a.classList.remove('on');
    { const q = document.getElementById('qr'), bx = q && q.closest('.plate,.sticker,.ticket,.card'), w = s.offsetWidth || Math.min(440, innerWidth * .4);   // slide the card to whichever side of the join code has more room, so it never covers the code
      if (bx) { const r = bx.getBoundingClientRect(), x = r.left >= innerWidth - r.right ? r.left - w / 2 - 40 : r.right + w / 2 + 40; s.style.left = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, x)) + 'px'; } }
    s.classList.add('on'); if (c.j) signT = setTimeout(() => a.classList.add('on'), 3500);
    signT = setTimeout(() => { s.classList.remove('on'); signT = setTimeout(sign, 5000); }, c.j ? 9000 : 8000);
  }
  function music() { if (!open || started) return; started = true; KIT.MUSIC.play(window.KIT_LOBBY_SONG || 'deck'); drawCount(); }
  // If the browser blocks music until someone touches the page, show a small drawn pill so nobody wonders why it is quiet.
  function hint() {
    setTimeout(() => {
      const m = KIT.MUSIC; if (!open || !(m.el ? m.el.paused : m.blocked())) return;
      const h = el('<div id="jjTap" style="position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:30;padding:10px 22px;border-radius:999px;background:#1a2a22e6;border:2px solid #e8c25a;color:#ffe9a8;font:700 clamp(14px,1.4vw,20px) system-ui,sans-serif;pointer-events:none">Tap anywhere for music</div>');
      document.body.append(h); const off = () => { if (m.el ? !m.el.paused : !m.blocked()) { h.remove(); clearInterval(t); } }, t = setInterval(off, 300); setTimeout(() => { h.remove(); clearInterval(t); }, 20000);
    }, 1500);
  }
  KIT.lobby = {
    open(netEl) {
      net = netEl; if (open || done) return drawCount(); open = true; // done: a started game never gets the lobby show back
      if (!document.getElementById('jjLobbyCss')) { const st = document.createElement('style'); st.id = 'jjLobbyCss'; st.textContent = css; document.head.appendChild(st); }
      document.body.append(el(`<div id="jjSleigh">${SLEIGH}<i class="rope"></i><span class="ban"></span></div>`), el(`<div id="jjSign"><div class="str"><i></i><i></i></div><div class="card">${BOW.replace('<svg', '<svg class="bow"')}<h4></h4><p></p><div class="a"></div></div></div>`));
      addEventListener('pointerdown', music, { once: true }); addEventListener('keydown', music, { once: true });
      music(); hint(); // try to start at once; if the browser blocks it, the first tap or key press starts it (revive in kit.js retries every second)
      drawCount(); signT = setTimeout(sign, 2500);
    },
    set(n, name) { const up = n > count; count = n; drawCount(up); if (name && open) { queue.push(KIT.esc(name)); fly(); } },
    close() {
      done = true; if (!open) return; open = false; clearTimeout(signT); queue = [];
      ['jjSleigh', 'jjSign'].forEach(id => { const e = document.getElementById(id); e && e.remove(); });
      drawCount();
      KIT.MUSIC.stop();
    },
  };
})();
