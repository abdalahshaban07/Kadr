import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut as fbSignOut, onAuthStateChanged, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import type { Film } from './data';

export interface User { uid: string; name: string; photo: string }
export interface Account {
  onUser(cb: (u: User | null) => void): () => void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  watchlist(uid: string, cb: (films: Film[]) => void, onError: () => void): () => void;
  put(uid: string, f: Film): Promise<void>;
  remove(uid: string, id: string): Promise<void>;
  testSignIn?(name: string): Promise<void>;
}

// Public web config only (not a secret). Absent config means the app stays local-only and says so.
const env = import.meta.env as Record<string, string | undefined>;
export const firebaseEnabled = !!env.VITE_FIREBASE_PROJECT_ID && !!env.VITE_FIREBASE_API_KEY;

export const toDoc = (f: Film) => {
  const d: Record<string, unknown> = { id: f.id, title: f.title.en, year: f.year, kind: f.kind, rating: f.rating, img: f.img, accent: f.accent, addedAt: Date.now() };
  if (f.backdrop) d.backdrop = f.backdrop;
  if (f.tmdb) d.tmdb = f.tmdb;
  return d;
};
export const fromDoc = (d: Record<string, any>): Film => ({
  id: String(d.id), title: { ar: d.title, en: d.title }, year: d.year ?? 0, minutes: 0, kind: d.kind === 'series' ? 'series' : 'film', genres: ['other'], rating: d.rating ?? 0,
  img: d.img ?? '', backdrop: d.backdrop, accent: d.accent ?? '#6aa7ff', logline: { ar: '', en: '' }, cast: [], tmdb: d.tmdb,
});

export function createAccount(): Account | null {
  if (!firebaseEnabled) return null;
  const app: FirebaseApp = initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID });
  const auth: Auth = getAuth(app);
  const db: Firestore = getFirestore(app);
  const emulate = env.VITE_FIREBASE_EMULATE === '1';
  if (emulate) { connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8180); }
  const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
  const col = (uid: string) => collection(db, 'users', uid, 'watchlist');
  return {
    onUser: cb => onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, name: u.displayName || u.email || 'User', photo: u.photoURL || '' } : null)),
    signIn: async () => { await signInWithPopup(auth, provider); },
    signOut: () => fbSignOut(auth),
    watchlist: (uid, cb, onError) => onSnapshot(col(uid), s => cb(s.docs.map(d => fromDoc(d.data()))), onError),
    put: (uid, f) => setDoc(doc(col(uid), f.id), toDoc(f)),
    remove: (uid, id) => deleteDoc(doc(col(uid), id)),
    // Only exists against the local emulator, for automated tests. Never present in a real project build.
    testSignIn: emulate ? async name => { await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: 'test-' + name, email: name + '@example.test', email_verified: true, display_name: name }))); } : undefined,
  };
}
