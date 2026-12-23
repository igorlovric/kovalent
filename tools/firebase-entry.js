/* Source of js/firebase.min.js. To rebuild it:
 *   npm install firebase esbuild
 *   npx esbuild tools/firebase-entry.js --bundle --minify --format=iife --global-name=Firebase --target=es2022 --legal-comments=none --outfile=js/firebase.min.js
 */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, runTransaction } from 'firebase/firestore/lite';

export function connect(config) {
  const app = initializeApp(config), db = getFirestore(app);
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver
  });
  return {
    onUser: f => onAuthStateChanged(auth, f),
    signIn: lang => {
      auth.languageCode = lang;
      const google = new GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' });
      return signInWithPopup(auth, google);
    },
    signOut: () => signOut(auth),
    // Reads a player's saved results, lets `change` combine them with newer ones, and saves what it returns (null = nothing new).
    update: (uid, change) => runTransaction(db, async t => {
      const ref = doc(db, 'players', uid), best = change((await t.get(ref)).data()?.best ?? {});
      if (best) t.set(ref, { best });
    })
  };
}
