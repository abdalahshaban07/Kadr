# Kadr (كادر) source, reconstructed 2026-11-25

Status: RECONSTRUCTION, not the original archive. It was rebuilt from the Nov 23 base archive plus the recorded file edits
of the two build workers. Verification: `npm ci && npm run build` with the live public web config produces
index.html, assets/index-BT36GPqP.js and assets/index-8UhH9XY8.css byte-identical to what https://kadr-cinema-4477e.web.app serves.
Also: `tsc --noEmit` clean, 25 vitest tests pass (`npm test`), proxy/worker.test.js passes.
Not verified: `npm run test:rules` (needs the Firebase emulator and Java), and the deployed Cloudflare Worker code itself
(proxy/worker.js is the recorded final version; the deployed copy was pasted into the Cloudflare dashboard and cannot be diffed from here).

## Parts
- React 18 + Vite + TypeScript front end, Framer Motion for the film-open transition.
- `proxy/worker.js`: Cloudflare Worker that hides the TMDB key. Allow-listed routes, origin allow-list. Secret name: `TMDB_KEY`.
- `firestore.rules`, `firebase.json`: per-user watchlist at users/{uid}/watchlist/{filmId}, nothing else readable.
- `src/account.ts`: Google sign-in + synced watchlist (active only when the Firebase env values are set).

## Setup (all free tier, no card)
1. TMDB: create a free API key on your own TMDB account.
2. Cloudflare: create a Worker, paste `proxy/worker.js`, add the key as a secret named `TMDB_KEY`. Copy the Worker URL.
3. Firebase: create a project, enable Google sign-in (Authentication), create Firestore, deploy `firestore.rules`,
   add the hosting domain under Authentication > Authorized domains, register a web app and copy its public config.
4. Copy `.env.example` to `.env.local`, fill it in.
5. `npm ci && npm run build`, then deploy `dist/` (Firebase Hosting).
Without VITE_CATALOG_URL the app falls back to the keyless TVmaze + Studio Ghibli catalogue.

## Known gaps
- The original `package-lock.json` was not recovered. The lock here was regenerated with the dependency ranges recorded in the build (firebase ^11, framer-motion latest at install time, @firebase/rules-unit-testing ^4, firebase-tools ^13). The build output matched live anyway.
- Test-only helpers (e2e scripts, screenshots, videos) were not recovered or included.
