/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Shared networking for the TV (host) and the phones.
// Uses Firebase Realtime Database as a tiny, reliable relay: the big screen opens
// a room, phones read and write under it. No matchmaking server and no peer-to-peer,
// so it connects the same way on any wifi or mobile data.
//
// Staying connected: Firebase's "onDisconnect" jobs run ONCE, on the server, the moment a
// connection drops (wifi blip, screen lock, tab in the background). They are not re-armed
// when the connection comes back. So both sides watch ".info/connected" and re-register
// themselves every time it turns true. The TV also keeps a dropped phone's place for
// GRACE ms, so a phone that reconnects keeps its team, card and score.
(function () {
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const GRACE = window.XMAS_GRACE_MS || 45000;     // (the override is only for testing)
  let db = null, bad = false;
  try {
    if (!window.FIREBASE_CONFIG) throw 0;
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    db = firebase.database();
  } catch (_) { bad = true; }

  function makeCode() { let s = ''; for (let i = 0; i < 5; i++) s += ABC[Math.floor(Math.random() * ABC.length)]; return s; }
  function cleanCode(c) { return (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').slice(0, 5); }

  // A small status pill at the top of the screen (red = no connection, amber = waiting, green = back).
  function pill(big) {
    let el = null, t = 0;
    return function show(text, kind, ms) {
      if (!document.body) return;
      if (!el) {
        el = document.createElement('div'); el.setAttribute('role', 'status'); el.setAttribute('data-net', 'status');
        el.style.cssText = 'position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;pointer-events:none;' +
          'padding:' + (big ? '8px 20px' : '6px 14px') + ';border-radius:999px;color:#fff;font:800 ' + (big ? 18 : 14) + 'px/1.2 system-ui,sans-serif;text-align:center;' +
          'max-width:92vw;box-shadow:0 3px 12px #0005;opacity:0;transition:opacity .25s';
        document.body.appendChild(el);
      }
      clearTimeout(t);
      if (!text) { el.style.opacity = '0'; return; }
      el.textContent = text; el.style.background = kind === 'bad' ? '#c8102e' : kind === 'warn' ? '#d97a00' : '#1f7a56'; el.style.opacity = '1';
      if (ms) t = setTimeout(() => { el.style.opacity = '0'; }, ms);
    };
  }

  // Keep the screen awake (a locked phone drops its connection) and wake Firebase up when the tab returns.
  function keepAwake() {
    let wl = null;
    const lock = async () => { try { if (navigator.wakeLock && document.visibilityState === 'visible' && !(wl && !wl.released)) wl = await navigator.wakeLock.request('screen'); } catch (_) {} };
    const nudge = () => { try { db.goOnline(); } catch (_) {} };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { lock(); nudge(); } });
    addEventListener('online', nudge); addEventListener('pageshow', nudge);
    lock();
  }

  // ---------- TV side ----------
  function host(handlers, prefer) {
    const H = { code: null, room: null, conns: new Map(), banned: new Set() };
    if (bad) { setTimeout(() => handlers.error && handlers.error({ type: 'noconfig' }), 0); return H; }
    const note = pill(true);
    let tries = 0, up = true, downT = 0;
    const awayN = () => { let n = 0; H.conns.forEach(c => { if (c.away) n++; }); return n; };
    const refresh = () => {
      if (!up) note('Connection lost. Trying to reconnect...', 'bad');
      else if (awayN()) note(awayN() + (awayN() === 1 ? ' phone is' : ' phones are') + ' reconnecting...', 'warn');
      else note('');
    };
    function claim(want) {
      const code = want || makeCode();
      const room = db.ref('rooms/' + code);
      // Atomically grab a free code, so two big screens never clash.
      room.child('open').transaction(
        cur => (cur === null ? true : undefined),
        (err, ok) => {
          if (err || !ok) { if (tries++ < 6) claim(); else handlers.error && handlers.error({ type: err ? 'network' : 'busy' }); return; }
          H.code = code; H.room = room;
          // Every time the TV (re)connects: re-arm "clear the room if the big screen closes" and re-open the room.
          db.ref('.info/connected').on('value', s => {
            clearTimeout(downT);
            if (s.val()) {
              room.onDisconnect().remove(); room.child('open').set(true);
              if (!up) { up = true; note('Back online', 'good', 2000); setTimeout(refresh, 2200); }
            } else downT = setTimeout(() => { up = false; refresh(); }, 2500);
          });
          keepAwake();
          const players = room.child('players');
          players.on('child_added', snap => {
            const pid = snap.key, old = H.conns.get(pid);
            if (H.banned.has(pid)) { try { snap.ref.remove(); } catch (_) {} return; }     // a removed player cannot slip back in
            if (old) { // a phone that dropped is back: it keeps its place
              if (old.away) { clearTimeout(old.timer); old.away = false; old.open = true; refresh(); handlers.back && handlers.back(old); }
              return;
            }
            const conn = { peer: pid, open: true, away: false };
            H.conns.set(pid, conn);
            conn.qRef = room.child('players/' + pid + '/q'); conn.inRef = room.child('players/' + pid + '/in');
            conn.qRef.on('child_added', s => { const d = s.val(); s.ref.remove(); if (d) handlers.data && handlers.data(conn, d); });
            conn.inRef.on('value', s => { const d = s.val(); if (d) handlers.data && handlers.data(conn, d); });
          });
          players.on('child_removed', snap => {
            const pid = snap.key, conn = H.conns.get(pid);
            if (!conn || conn.away) return;
            conn.away = true; conn.open = false;        // keep the place for a while: it may just be a blip
            conn.timer = setTimeout(() => {
              if (!conn.away) return;
              H.conns.delete(pid); conn.away = false;
              try { conn.qRef.off(); conn.inRef.off(); } catch (_) {}      // stop listening, so a later rejoin starts clean
              refresh(); handlers.leave && handlers.leave(conn);
            }, GRACE);
            refresh(); handlers.away && handlers.away(conn);
          });
          handlers.ready && handlers.ready(code);
        }
      );
    }
    claim(prefer && cleanCode(prefer).length === 5 ? cleanCode(prefer) : undefined);
    H.send = (conn, msg) => { try { if (conn && conn.open && H.room) H.room.child('players/' + conn.peer + '/down').push(msg); } catch (_) {} };
    H.all = msg => H.conns.forEach(c => H.send(c, msg));
    // Host removes a player: tell the phone, then drop its place and block that phone from rejoining this room.
    H.kick = conn => {
      if (!conn || !H.conns.has(conn.peer)) return;
      const pid = conn.peer; H.banned.add(pid); H.send(conn, { t: 'kicked' });
      setTimeout(() => {                 // let the message reach the phone first
        clearTimeout(conn.timer); H.conns.delete(pid); conn.away = false; conn.open = false;
        try { conn.qRef.off(); conn.inRef.off(); } catch (_) {}
        try { H.room && H.room.child('players/' + pid).remove(); } catch (_) {}
        refresh(); handlers.leave && handlers.leave(conn);
      }, 500);
    };
    return H;
  }

  // ---------- Phone side ----------
  function join(code, handlers) {
    // Same id after a page reload, so a phone that reloads keeps its place.
    let pid = null; try { pid = sessionStorage.getItem('xmasPid:' + code); } catch (_) {}
    if (!pid) { pid = 'p' + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('xmasPid:' + code, pid); } catch (_) {} }
    const J = { conn: { peer: pid, open: false }, online: false };
    const note = pill(false);
    let me = null, downRef = null, openRef = null, linkRef = null, hostUp = true, first = true, offT = 0, closeT = 0, shownOff = false;
    function cleanup() {
      clearTimeout(offT); clearTimeout(closeT);
      try { if (me) { me.onDisconnect().cancel(); me.remove(); } } catch (_) {}
      try { if (downRef) downRef.off(); } catch (_) {}
      try { if (openRef) openRef.off(); } catch (_) {}
      try { if (linkRef) linkRef.off(); } catch (_) {}
      J.conn.open = false; J.online = false; me = null; note('');
    }
    J.peer = { destroy: cleanup };
    if (bad) { setTimeout(() => handlers.error && handlers.error({ type: 'noconfig' }), 0); return J; }
    const room = db.ref('rooms/' + code);
    // (Re)announce this phone. Runs on the first connect and after every reconnect, because the
    // server runs the old "remove me" job when the connection dropped and forgets it afterwards.
    function announce() {
      if (!me || !hostUp) return;
      me.child('meta').set({ t: firebase.database.ServerValue.TIMESTAMP });
      me.onDisconnect().remove();
      J.conn.open = true;
      const again = !first; first = false;
      handlers.open && handlers.open(again);
    }
    room.child('open').once('value', snap => {
      if (!snap.val()) { handlers.error && handlers.error({ type: 'peer-unavailable' }); return; }
      me = room.child('players/' + pid);
      downRef = me.child('down');
      downRef.on('child_added', s => { const d = s.val(); s.ref.remove(); if (d && d.t === 'kicked') setTimeout(cleanup, 100);   // the host removed this phone: stop reconnecting
        if (d) handlers.data && handlers.data(d); });
      keepAwake();
      linkRef = db.ref('.info/connected');
      linkRef.on('value', s => {
        clearTimeout(offT);
        if (s.val()) {
          const was = shownOff; J.online = true; shownOff = false; announce();
          handlers.link && handlers.link(true);
          if (was) { note('Back online', 'good', 1800); }
        } else {
          J.online = false; handlers.link && handlers.link(false);
          offT = setTimeout(() => { shownOff = true; note('No connection. Reconnecting...', 'bad'); }, 1500);
        }
      });
      openRef = room.child('open');
      openRef.on('value', s => {
        if (s.val()) {
          clearTimeout(closeT);
          if (!hostUp) { hostUp = true; note('Big screen is back', 'good', 1800); announce(); }
        } else if (hostUp) {
          hostUp = false; J.conn.open = false;
          note('Lost the big screen. Waiting for it...', 'warn');
          closeT = setTimeout(() => handlers.close && handlers.close(), 25000);
        }
      });
    }, () => handlers.error && handlers.error({ type: 'network' }));
    J.send = msg => {
      try {
        if (!J.conn.open || !me || !J.online) return;     // never queue old taps while offline
        if (msg && msg.t === 'in') me.child('in').set(msg);   // latest controller state (overwrites)
        else me.child('q').push(msg);                          // ordered, never-lost messages
      } catch (_) {}
    };
    return J;
  }

  window.NET = { host, join, cleanCode };
})();
