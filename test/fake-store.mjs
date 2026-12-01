// In-memory stand-in for the Firebase store. Enforces the same rules as firestore.rules.
import { randomUUID } from 'node:crypto';

export function createFakeStore() {
  const users = new Map();   // email -> { uid, password }
  const docs = new Map();    // path -> data
  const deny = () => { throw new Error('permission-denied'); };
  const ok = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max;

  return {
    dump: () => JSON.stringify([...users.keys(), ...docs.entries()]),
    docs,
    client() {
      let uid = null, email = null;
      return {
        async createUser(e, password) {
          if (users.has(e)) throw new Error('auth/email-already-in-use');
          const u = { uid: randomUUID(), password };
          users.set(e, u); uid = u.uid; email = e; return uid;
        },
        async signIn(e, password) {
          const u = users.get(e);
          if (!u || u.password !== password) throw new Error('auth/invalid-credential');
          uid = u.uid; email = e; return uid;
        },
        async deleteCurrentUser() { if (!uid) deny(); users.delete(email); uid = null; email = null; },
        async putAssignment(ev, id, c) {
          const p = `e/${ev}/a/${id}`;
          if (uid !== id || docs.has(p) || !ok(c, 4000)) deny();
          docs.set(p, { c });
        },
        async getAssignment(ev, id) {
          if (uid !== id) deny();
          return docs.get(`e/${ev}/a/${id}`)?.c ?? null;
        },
        async deleteAssignment(ev, id) { if (uid !== id) deny(); docs.delete(`e/${ev}/a/${id}`); },
        async putOwner(ev, wid, owner) {
          const p = `e/${ev}/o/${wid}`, cur = docs.get(p);
          if (!uid || !ok(owner, 128)) deny();
          if (cur ? cur.u !== uid : owner !== uid) deny();
          docs.set(p, { u: owner });
        },
        async putWish(ev, wid, c) {
          if (!uid || docs.get(`e/${ev}/o/${wid}`)?.u !== uid || !ok(c, 6000)) deny();
          docs.set(`e/${ev}/w/${wid}`, { c });
        },
        async getWish(ev, wid) {
          if (!uid) deny();
          return docs.get(`e/${ev}/w/${wid}`)?.c ?? null;
        },
      };
    },
  };
}
