/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared bits for all three games: synth sounds, QR join panel, tiny helpers.
(function () {
  let ac = null;
  const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
  let muted = false;
  function tone(f, t0, dur, type = 'sine', vol = 0.18, slide = 0) {
    const a = ctx(), o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), s + dur);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g).connect(a.destination); o.start(s); o.stop(s + dur + 0.02);
  }
  function noise(t0, dur, freq, vol = 0.2) {
    const a = ctx(), n = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = n; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination); src.start(a.currentTime + t0);
  }
  const bell = (f, t, v = 0.12) => { tone(f, t, 0.9, 'sine', v); tone(f * 2.76, t, 0.4, 'sine', v * 0.35); };
  // Recorded sound effects (made with earshot, MIT, ours to use), loaded once; the synth below is the fallback.
  const SFX_BASE = (document.currentScript && document.currentScript.src || '').replace(/kit\.js.*$/, 'sfx/'), BUF = {};
  const SFX_VOL = { throw: .5, hit: .9, splat: .5, join: .7, catch: .7, gold: .8, coal: .7, tick: .6, dab: .9, win: .8, start: .8 };
  Object.keys(SFX_VOL).forEach(n => fetch(SFX_BASE + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx().decodeAudioData(b)).then(d => BUF[n] = d).catch(() => {}));
  const SFX = {
    unlock() { try { ctx().resume(); } catch (_) {} },
    set mute(v) { muted = v; }, get mute() { return muted; },
    // A score sound for one player's tap: the more points, the higher the ting. A lost point is a low falling zing.
    score(pts) {
      if (muted) return; const n = performance.now(); if (n - (this._sc || 0) < 70) return; this._sc = n;
      try {
        if (pts <= 0) { tone(620, 0, .28, 'sawtooth', .07, -480); tone(310, 0, .28, 'square', .03, -220); return; }
        const f = pts >= 3 ? 2349 : pts === 2 ? 1760 : 1319;   // D7, A6, E6
        tone(f, 0, .5, 'sine', .1); tone(f * 2.01, 0, .25, 'sine', .04); if (pts >= 3) tone(f * 1.5, .07, .4, 'sine', .06);
      } catch (_) {}
    },
    play(name) {
      if (muted) return;
      if (BUF[name]) { try { const a = ctx(), src = a.createBufferSource(), g = a.createGain(); src.buffer = BUF[name]; g.gain.value = SFX_VOL[name]; src.connect(g).connect(a.destination); src.start(); return; } catch (_) {} }
      try {
        ({
          throw: () => noise(0, 0.18, 900, 0.25),
          hit: () => { noise(0, 0.22, 300, 0.5); tone(220, 0, 0.18, 'triangle', 0.15, -120); },
          splat: () => noise(0, 0.12, 500, 0.18),
          join: () => { bell(1046, 0); bell(1318, 0.08); },
          catch: () => { bell(1568, 0, 0.1); tone(2093, 0.05, 0.15, 'triangle', 0.06); },
          gold: () => [1046, 1318, 1568, 2093].forEach((f, i) => bell(f, i * 0.07)),
          coal: () => tone(160, 0, 0.35, 'sawtooth', 0.12, -80),
          tick: () => tone(1800, 0, 0.05, 'square', 0.04),
          dab: () => { tone(520, 0, 0.12, 'triangle', 0.12, 200); },
          win: () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => bell(f, i * 0.13, 0.14)),
          start: () => [523, 659, 784, 1046].forEach((f, i) => bell(f, i * 0.1)),
        })[name]();
      } catch (_) {}
    },
  };

  // Music: public-domain carol melodies, played by our own synth (no recordings used).
  const N = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const hz = n => { const m = n.match(/^([A-G][#b]?)(\d)$/); return 440 * 2 ** ((N[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  const parse = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n, +d || 1]; });
  const SONGS = {
    jingle: { bpm: 168, voice: 'triangle', bass: 'C3 C3 C3 C3 F3 C3 D3 G2 C3 C3 C3 C3 F3 C3 G2 C3', mel:
      'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 ' +
      'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4' },
    carol: { bpm: 150, bar: 3, voice: 'sine', bass: 'G2 G2 F2 F2 Eb2 Eb2 D2 D2', mel:
      'Bb4 A4:.5 Bb4:.5 G4 Bb4 A4:.5 Bb4:.5 G4 Bb4 A4:.5 Bb4:.5 G4 Bb4 A4:.5 Bb4:.5 G4 ' +
      'D5 C5:.5 D5:.5 Bb4 D5 C5:.5 D5:.5 Bb4 D5 C5:.5 D5:.5 Bb4 D5 C5:.5 D5:.5 Bb4' },
    deck: { bpm: 112, voice: 'sine', bass: 'C3 C3 G2 C3 C3 C3 G2 C3', mel:
      'G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 ' +
      'G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2' },
    wish: { bpm: 176, bar: 3, voice: 'triangle', bass: 'G2 C3 A2 D3 E3 C3 D3 G2', mel:
      'G5 G5:.5 A5:.5 G5:.5 F#5:.5 E5 E5 E5 A5 A5:.5 B5:.5 A5:.5 G5:.5 F#5 D5 D5 ' +
      'B5 B5:.5 C6:.5 B5:.5 A5:.5 G5 E5 D5:.5 D5:.5 E5 A5 F#5 G5:2 D5' },
    silent: { bpm: 132, bar: 3, voice: 'sine', bass: 'C3 C3 C3 C3 G2 G2 C3 C3 F2 F2 C3 C3 F2 F2 C3 C3 G2 G2 C3 C3 C3 G2 C3 C3', mel:
      'G5:1.5 A5:.5 G5 E5:3 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 B5:3 C6:2 C6 G5:3 A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 ' +
      'A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 F6:1.5 D6:.5 B5 C6:3 E6:3 C6:1.5 G5:.5 E5 G5:1.5 F5:.5 D5 C5:6' },
  };
  const MUSIC = { on: false, timer: 0, speed: 1, el: null,
    // A song file from shared/music/ (Huba's Gemini songs), looped in place of a synth carol.
    file(name, vol = .7) { this.stop(); this.cur = null; const url = SFX_BASE.replace(/sfx\/$/, 'music/') + name + '.mp3';
      if (!this.el || this.el.src !== url) this.el = new Audio(url); Object.assign(this.el, { loop: true, volume: vol, muted }); this.on = true; this.el.play().catch(() => {}); },
    play(name) {
      this.stop(); this.el = null; this.cur = name; const S = SONGS[name], mel = parse(S.mel), bass = S.bass.split(' ');
      this.on = true; let i = 0, beat = 0, next = ctx().currentTime + 0.1;
      const step = () => {
        if (!this.on) return;
        const spb = 60 / S.bpm / this.speed;
        while (next < ctx().currentTime + 0.25) {
          if (!muted) {
            const [n, d] = mel[i], t = next - ctx().currentTime;
            tone(hz(n), t, Math.min(1.2, d * spb * 1.6), S.voice, 0.07); tone(hz(n) * 2, t, 0.25, 'sine', 0.015);
            const B = S.bar || 4; if (Math.abs(beat % (B === 3 ? 3 : 2)) < 0.01) tone(hz(bass[Math.floor(beat / B) % bass.length]), t, spb * 1.8, 'triangle', 0.06);
          }
          const d = mel[i][1]; next += d * spb; beat += d; i = (i + 1) % mel.length; if (!i) beat = 0;
        }
        this.timer = setTimeout(step, 60);
      };
      step();
    },
    blocked() { try { return ctx().state !== 'running'; } catch (_) { return false; } },
    stop() { this.on = false; clearTimeout(this.timer); if (this.el) this.el.pause(); },
  };

  // Keep the music alive. Browsers suspend the audio engine (tab not focused, sound device changed, autoplay blocked) and
  // nothing restarted it until someone touched the volume. This wakes it again every second and on any tap or key press.
  const revive = () => {
    try { if (ac && ac.state !== 'running') ac.resume(); } catch (_) {}
    try { if (MUSIC.on && MUSIC.el && MUSIC.el.paused && !MUSIC.el.ended) MUSIC.el.play().catch(() => {}); } catch (_) {}
  };
  setInterval(revive, 1000);
  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach(ev => addEventListener(ev, revive, { passive: true }));
  document.addEventListener('visibilitychange', revive);

  // Mute toggle: a drawn speaker icon, wired to sounds + music.
  function muteButton(el) {
    const draw = () => el.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
    el.setAttribute('aria-label', 'Sound on or off'); draw();
    el.onclick = () => { muted = !muted; if (MUSIC.el) MUSIC.el.muted = muted; draw(); };
  }

  // Join panel: QR + code + link. url = phone page for this game.
  function showJoin(qrEl, codeEl, linkEl, phonePage, code) {
    const url = new URL(phonePage, location.href); url.searchParams.set('c', code);
    const qr = qrcode(0, 'M'); qr.addData(url.href); qr.make();
    qrEl.innerHTML = qr.createSvgTag({ margin: 0, scalable: true });
    codeEl.innerHTML = code.split('').map(c => `<span>${c}</span>`).join('');
    if (linkEl) { linkEl.textContent = url.host + url.pathname.replace(/\/[^/]*$/, '/') + phonePage.split('/').pop(); linkEl.href = url.href; }
  }

  // Visit counter (free GoatCounter, same account as the portfolio). Counts on the live site only.
  if (/github\.io$/.test(location.hostname)) { const s = document.createElement('script'); s.async = true; s.src = '//gc.zgo.at/count.js'; s.dataset.goatcounter = 'https://hubarahman.goatcounter.com/count'; document.head.appendChild(s); }
  const track = name => { try { window.goatcounter && goatcounter.count({ path: 'xmas-' + name, title: name, event: true }); } catch (_) {} };
  // Motion helpers (springy ease from the charles-ux-animation rules).
  const EASE = 'cubic-bezier(.32,.72,0,1)';
  const bump = (el, s = 1.35) => el && el.animate([{ transform: 'scale(1)' }, { transform: `scale(${s})` }, { transform: 'scale(1)' }], { duration: 420, easing: EASE });
  const shake = (el, px = 10) => el && el.animate([0, -1, 1, -1, 1, 0].map(k => ({ transform: `translate(${k * px}px, ${-k * px / 2}px)` })), { duration: 380, easing: 'ease-out' });
  function confetti(colors, n = 140) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), d = devicePixelRatio || 1;
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8'; c.width = innerWidth * d; c.height = innerHeight * d; document.body.appendChild(c);
    const P = Array.from({ length: n }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height * .6, vx: (Math.random() - .5) * 3 * d, vy: (2 + Math.random() * 4) * d, r: (4 + Math.random() * 5) * d, a: Math.random() * 6, c: colors[i % colors.length] }));
    const t0 = performance.now(); (function f(t) { g.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += .1; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); });
      t - t0 < 3500 ? requestAnimationFrame(f) : c.remove(); })(t0);
  }
  // Snow-globe intro: the globe drops in, shakes, snow swirls round the game title, then it clears. Resolves when done.
  function intro(title, sub = '', accent = '#e8384f') {
    return new Promise(done => {
      if (!document.getElementById('globeCss')) { const s = document.createElement('style'); s.id = 'globeCss'; s.textContent = `
        .globe-ov{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:radial-gradient(circle,#0b1a2ecc,#050b14f2);animation:gFade 2.9s ${EASE} forwards}
        @keyframes gFade{0%{opacity:0}10%,82%{opacity:1}100%{opacity:0;visibility:hidden}}
        .globe{position:relative;width:min(56vh,480px);aspect-ratio:1/1.12;animation:gDrop 1s ${EASE},gShake .5s .9s ease-in-out}
        @keyframes gDrop{from{transform:translateY(-70vh) scale(.6)}} @keyframes gShake{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
        .glass{position:absolute;inset:0 0 12% 0;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 35% 30%,#ffffff55,transparent 35%),radial-gradient(circle at 50% 75%,#1f5a43,#0e2e22 70%);box-shadow:inset 0 0 40px #fff5,0 0 60px #9fd4ff44}
        .glass .ttl{position:absolute;inset:24% 8% auto;text-align:center;color:#fff;font-size:clamp(2rem,6vh,3.6rem);line-height:1;text-shadow:0 4px 0 var(--a),0 0 24px #fff8;animation:gT .7s .8s ${EASE} backwards}
        .glass .by{display:flex;align-items:center;justify-content:center;gap:6px;font-size:.3em;letter-spacing:4px;color:#f2c14e;margin-bottom:12px;text-shadow:none} .glass .by svg{width:2em;height:2em}
        .glass .sub{display:block;font-size:.4em;margin-top:10px;letter-spacing:3px;text-shadow:none;opacity:.85}
        @keyframes gT{from{opacity:0;transform:scale(.6)}}
        .glass .tree{position:absolute;left:50%;bottom:9%;width:26%;transform:translateX(-50%)}
        .glass .snowbank{position:absolute;left:0;right:0;bottom:0;height:16%;background:#f4f8ff;border-radius:50% 50% 0 0/40% 40% 0 0}
        .glass i{position:absolute;top:-6%;width:8px;height:8px;border-radius:50%;background:#fff;opacity:.9;animation:gSnow 2.4s linear infinite}
        @keyframes gSnow{0%{transform:translate(0,0)}50%{transform:translate(18px,48vh)}100%{transform:translate(-10px,70vh)}}
        .gbase{position:absolute;left:14%;right:14%;bottom:0;height:16%;border-radius:12px 12px 26px 26px;background:linear-gradient(#e2b24a,#9a6a18);box-shadow:inset 0 4px 0 #fff6,0 14px 30px #000a}
        .gbase::after{content:"";position:absolute;left:10%;right:10%;top:38%;height:8px;border-radius:4px;background:var(--a)}`; document.head.appendChild(s); }
      const ov = document.createElement('div'); ov.className = 'globe-ov'; ov.style.setProperty('--a', accent);
      ov.innerHTML = `<div class="globe"><div class="glass">${Array.from({ length: 34 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 2.4}s;width:${4 + Math.random() * 7}px;height:${4 + Math.random() * 7}px"></i>`).join('')}
        <div class="snowbank"></div><svg class="tree" viewBox="0 0 60 80"><path d="M30 4 50 34H40l14 22H40l12 18H8l12-18H6l14-22H10z" fill="#2a7457"/><rect x="26" y="74" width="8" height="6" fill="#6b4a35"/><circle cx="30" cy="5" r="4" fill="#ffd34d"/><circle cx="24" cy="40" r="2.5" fill="#e8384f"/><circle cx="36" cy="54" r="2.5" fill="#ffd34d"/><circle cx="28" cy="66" r="2.5" fill="#4fb3ff"/></svg>
        <div class="ttl"><span class="by">${window.BRAND ? BRAND.BELL : ''}A JINGLE JAM GAME</span>${title}<span class="sub">${sub}</span></div></div><div class="gbase"></div></div>`;
      document.body.appendChild(ov); SFX.play('start'); setTimeout(() => { ov.remove(); done(); }, 2900);
    });
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  window.KIT = { SFX, MUSIC, muteButton, showJoin, track, bump, shake, confetti, intro, esc, clamp, rand, buzz: ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} } };
})();
