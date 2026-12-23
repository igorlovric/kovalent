/* Kovalent - optional sign-in that keeps results the same on all of a player's devices. MIT license.
 * Results always live on the device first, so the game never waits for the network.
 * Combining two devices keeps the better result of every level, so nothing solved is ever lost.
 */
const Sync = (() => {
  const on = !!FIREBASE && location.protocol.startsWith('http');   // Google sign-in does not work from a file
  let firebase, loading, user = null, running = false, again = false, last = 0, message = '';

  const valid = r => Number.isInteger(r?.moves) && r.moves > 0 && Number.isFinite(r.time) && r.time >= 0;
  const better = (a, b) => a.moves < b.moves || a.moves === b.moves && a.time < b.time;
  function merge(a, b) {
    const all = {};
    for (const results of [a, b]) for (const [id, r] of Object.entries(results))
      if (valid(r) && (!all[id] || better(r, all[id]))) all[id] = { moves: r.moves, time: r.time };
    return all;
  }
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(id => b[id] && a[id].moves === b[id].moves && a[id].time === b[id].time);

  function load() {
    return loading ??= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'js/firebase.min.js';
      s.onload = () => { firebase = Firebase.connect(FIREBASE); firebase.onUser(changeUser); resolve(firebase); };
      s.onerror = () => { s.remove(); loading = null; reject(new Error('offline')); };
      document.head.append(s);
    });
  }

  function changeUser(u) {
    user = u; message = '';
    save.signedIn = !!u;
    if (u && save.player !== u.uid) {
      // someone else played here before: put their results aside instead of mixing them in
      if (save.player) {
        try {
          localStorage.setItem(`kovalent-${save.player}`, JSON.stringify(save.best));
          save.best = JSON.parse(localStorage.getItem(`kovalent-${u.uid}`)) ?? {};
        } catch { save.best = {}; }
      }
      save.player = u.uid;
    }
    store(); show(); refresh(); sync();
  }

  async function sync() {
    if (!user) return;
    if (running) { again = true; return; }
    running = true;
    try {
      do {
        again = false; last = Date.now();
        const { uid } = user;
        await firebase.update(uid, cloud => {
          if (user?.uid !== uid) return null;
          const all = merge(cloud, save.best);
          if (!same(all, save.best)) { save.best = all; store(); refresh(); }
          return same(all, cloud) ? null : all;
        });
      } while (again && user);
    } catch { /* offline: the results are safe on the device and go up next time */ }
    running = false;
  }

  function refresh() { if (G.mode === 'menu') menuTexts(); else hud(); }
  function show() {
    $('account').hidden = !on;
    $('accountText').textContent = message ? T[message] : user ? T.signedIn(user.displayName || user.email) : T.signInInfo;
    $('signIn').hidden = !!user; $('signOut').hidden = !user;
  }

  if (on) {
    $('signIn').onclick = async () => {
      message = '';
      try { await (await load()).signIn(save.lang); } catch (e) {
        if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code)) return;
        console.warn(e);
        message = e.code === 'auth/popup-blocked' ? 'popupBlocked' : 'signInFailed';
      }
      show();
    };
    $('signOut').onclick = async () => { await sync(); await firebase.signOut(); };
    // loaded ahead of the click, because browsers block a sign-in window that opens too late
    for (const id of ['menuSettings', 'gameSettings']) $(id).addEventListener('click', () => { message = ''; show(); load().catch(() => {}); });
    $('languages').addEventListener('click', show);
    const wake = () => { if (save.signedIn) load().then(sync, () => {}); };
    addEventListener('online', wake);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 30000) wake(); });
    if (save.signedIn) load().catch(() => {});
  }
  show();
  return { sync };
})();
