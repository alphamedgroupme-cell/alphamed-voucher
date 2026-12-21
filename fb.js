// Firebase data + login layer for the coupon system.
// Gives the page the same small db interface it used before: doc(), collection(), tx(), batch().
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { connectFirestoreEmulator, getFirestore, doc, collection, getDoc, getDocs, setDoc, deleteDoc, onSnapshot, runTransaction, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig, EMAIL_DOMAIN } from "./config.js";

const app = initializeApp(firebaseConfig);
const fs = getFirestore(app);
const auth = getAuth(app);
// second app instance: lets a back-office user create staff accounts without being signed out
const sec = getAuth(initializeApp(firebaseConfig, "staff-admin"));
// local testing only: ?emu connects to the Firebase emulators on this computer
if (location.hostname === "localhost" && new URLSearchParams(location.search).has("emu")) {
  connectFirestoreEmulator(fs, "localhost", 8080);
  connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
  connectAuthEmulator(sec, "http://localhost:9099", { disableWarnings: true });
}

const D = p => doc(fs, ...p.split("/"));
const ds = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache, pending: s.metadata.hasPendingWrites } });
const qs = q => ({ docs: q.docs.map(ds), metadata: { fromCache: q.metadata.fromCache } });

const db = {
  doc: p => ({
    get: async () => ds(await getDoc(D(p))),
    set: d => setDoc(D(p), d),
    // deep-merges nested maps, the way the page's updates expect
    update: d => setDoc(D(p), d, { merge: true }),
    delete: () => deleteDoc(D(p)),
    onSnapshot: (cb, er) => onSnapshot(D(p), { includeMetadataChanges: true }, s => cb(ds(s)), er)
  }),
  collection: c => ({
    get: async () => qs(await getDocs(collection(fs, c))),
    onSnapshot: (cb, er) => onSnapshot(collection(fs, c), { includeMetadataChanges: true }, s => cb(qs(s)), er)
  }),
  // read-modify-write of one document as a transaction (safe when two devices tap at once)
  tx: (p, fn) => runTransaction(fs, async t => {
    const s = await t.get(D(p));
    if (!s.exists()) throw { msg: "ไม่พบข้อมูลชุดคูปองนี้" };
    t.set(D(p), fn(s.data()), { merge: true });
  }),
  // ops: [["set", path, data] | ["del", path]]
  batch: async ops => {
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(fs);
      for (const [o, p, d] of ops.slice(i, i + 400)) o === "del" ? b.delete(D(p)) : b.set(D(p), d);
      await b.commit();
    }
  }
};

const mail = u => `${u}.${Date.now().toString(36)}@${EMAIL_DOMAIN}`;
const A = {
  onChange: cb => onAuthStateChanged(auth, cb),
  uid: () => auth.currentUser?.uid || "",
  login: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
  logout: () => signOut(auth),
  // create an account for this browser's user (first owner set-up)
  signupSelf: async (u, pw) => { const email = mail(u); const r = await createUserWithEmailAndPassword(auth, email, pw); return { uid: r.user.uid, email }; },
  // create an account for someone else, staying signed in as the current user
  createOther: async (u, pw) => { const email = mail(u); const r = await createUserWithEmailAndPassword(sec, email, pw); await signOut(sec); return { uid: r.user.uid, email }; },
  changeOwnPw: async (oldPw, newPw) => { const u = auth.currentUser; await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, oldPw)); await updatePassword(u, newPw); }
};

window.__fbres({ db, A });
