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
  const SFX = {
    unlock() { try { ctx().resume(); } catch (_) {} },
    set mute(v) { muted = v; }, get mute() { return muted; },
    play(name) {
      if (muted) return;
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
  const MUSIC = { on: false, timer: 0, speed: 1,
    play(name) {
      this.stop(); const S = SONGS[name], mel = parse(S.mel), bass = S.bass.split(' ');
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
    stop() { this.on = false; clearTimeout(this.timer); },
  };

  // Mute toggle: a drawn speaker icon, wired to sounds + music.
  function muteButton(el) {
    const draw = () => el.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
    el.setAttribute('aria-label', 'Sound on or off'); draw();
    el.onclick = () => { muted = !muted; draw(); };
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
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  window.KIT = { SFX, MUSIC, muteButton, showJoin, track, bump, shake, confetti, esc, clamp, rand, buzz: ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} } };
})();
