// Firebase-backed store. Same API as test/fake-store.mjs. Bundled into public/store.js.
import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, inMemoryPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

const wait = ms => new Promise(r => setTimeout(r, ms));
async function retry(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      const busy = /too-many-requests|network-request-failed|unavailable/.test(e?.code || e?.message || '');
      if (!busy || i >= 4) throw e;
      await wait(1500 * 2 ** i);
    }
  }
}

export async function createStore(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  await setPersistence(auth, inMemoryPersistence); // nothing is left behind on the phone
  const db = getFirestore(app);
  return {
    createUser: (email, pw) => retry(async () => (await createUserWithEmailAndPassword(auth, email, pw)).user.uid),
    signIn: (email, pw) => retry(async () => (await signInWithEmailAndPassword(auth, email, pw)).user.uid),
    putAssignment: (ev, uid, c) => retry(() => setDoc(doc(db, 'e', ev, 'a', uid), { c })),
    getAssignment: async (ev, uid) => { const s = await retry(() => getDoc(doc(db, 'e', ev, 'a', uid))); return s.exists() ? s.data().c : null; },
    deleteCurrentUser: () => retry(() => deleteUser(auth.currentUser)),
    deleteAssignment: (ev, uid) => retry(() => deleteDoc(doc(db, 'e', ev, 'a', uid))),
    putOwner: (ev, wid, u) => retry(() => setDoc(doc(db, 'e', ev, 'o', wid), { u })),
    putWish: (ev, uid, c) => retry(() => setDoc(doc(db, 'e', ev, 'w', uid), { c })),
    getWish: async (ev, uid) => { const s = await retry(() => getDoc(doc(db, 'e', ev, 'w', uid))); return s.exists() ? s.data().c : null; },
  };
}
