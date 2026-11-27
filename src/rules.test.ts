// Run with: npm run test:rules  (starts the local Firestore emulator; needs Java)
import { describe, it, beforeAll, afterAll } from 'vitest';
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

const good = { id: 'movie:1', title: 'T', year: 2020, kind: 'film', rating: 7, img: '', accent: '#fff', addedAt: 1 };
let env: RulesTestEnvironment;
beforeAll(async () => { env = await initializeTestEnvironment({ projectId: 'kadr-rules', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8180 } }); });
afterAll(async () => { await env?.cleanup(); });
describe('watchlist rules', () => {
  it('owner can create, read and delete', async () => {
    const db = env.authenticatedContext('u1').firestore(); const r = doc(db, 'users/u1/watchlist/movie:1');
    await assertSucceeds(setDoc(r, good)); await assertSucceeds(getDoc(r)); await assertSucceeds(deleteDoc(r));
  });
  it('another user and anonymous visitors are denied', async () => {
    await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'users/u1/watchlist/movie:1'), good); });
    await assertFails(getDoc(doc(env.authenticatedContext('u2').firestore(), 'users/u1/watchlist/movie:1')));
    await assertFails(setDoc(doc(env.authenticatedContext('u2').firestore(), 'users/u1/watchlist/movie:2'), { ...good, id: 'movie:2' }));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/u1/watchlist/movie:1')));
    await assertFails(deleteDoc(doc(env.unauthenticatedContext().firestore(), 'users/u1/watchlist/movie:1')));
  });
  it('rejects malformed, oversized, mismatched or extra-field documents', async () => {
    const db = env.authenticatedContext('u1').firestore(); const p = (id: string) => doc(db, 'users/u1/watchlist/' + id);
    await assertFails(setDoc(p('movie:3'), { ...good, id: 'movie:3', extra: 'x' }));
    await assertFails(setDoc(p('movie:3'), { ...good, id: 'other' }));
    await assertFails(setDoc(p('movie:3'), { ...good, id: 'movie:3', title: 'x'.repeat(201) }));
    await assertFails(setDoc(p('movie:3'), { ...good, id: 'movie:3', kind: 'game' }));
  });
  it('denies every other path', async () => {
    await assertFails(setDoc(doc(env.authenticatedContext('u1').firestore(), 'movies/1'), { a: 1 }));
  });
});
