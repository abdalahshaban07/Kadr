import { describe, it, expect } from 'vitest';
import worker from './worker.js';
const env = { TMDB_KEY: 'secret-token', ALLOWED_ORIGINS: 'https://me.example' };
const req = (path, o = {}) => new Request('https://proxy.test' + path, { headers: { Origin: 'https://me.example' }, ...o });
const ok = (calls) => async (u, init) => { calls.push({ u, init }); return new Response('{"results":[]}', { status: 200 }); };
describe('kadr proxy', () => {
  it('forwards trending with the secret server-side only', async () => {
    const calls = []; const r = await worker.fetch(req('/trending?language=en-US'), env, null, ok(calls));
    expect(r.status).toBe(200); expect(calls[0].u).toBe('https://api.themoviedb.org/3/trending/all/week?language=en-US&api_key=secret-token');
    expect(JSON.stringify([...r.headers])).not.toContain('secret-token'); expect(await r.text()).not.toContain('secret-token');
  });
  it('rejects unknown origins, methods and paths', async () => {
    const calls = [];
    expect((await worker.fetch(new Request('https://p.test/trending?language=ar', { headers: { Origin: 'https://evil.example' } }), env, null, ok(calls))).status).toBe(403);
    expect((await worker.fetch(req('/trending?language=ar', { method: 'POST' }), env, null, ok(calls))).status).toBe(405);
    expect((await worker.fetch(req('/person/1?language=ar'), env, null, ok(calls))).status).toBe(404);
    expect((await worker.fetch(req('/title/movie/12;drop?language=ar'), env, null, ok(calls))).status).toBe(404);
    expect((await worker.fetch(req('/trending?language=fr'), env, null, ok(calls))).status).toBe(404);
    expect(calls.length).toBe(0);
  });
  it('validates search and encodes the query', async () => {
    const calls = [];
    expect((await worker.fetch(req('/search?q=a&language=ar'), env, null, ok(calls))).status).toBe(404);
    await worker.fetch(req('/search?q=' + encodeURIComponent('a&b=c') + '&language=ar'), env, null, ok(calls));
    expect(calls[0].u).toContain('query=a%26b%3Dc');
  });
  it('maps upstream 429 to 503 and other failures to 502', async () => {
    expect((await worker.fetch(req('/trending?language=ar'), env, null, async () => new Response('', { status: 429 }))).status).toBe(503);
    expect((await worker.fetch(req('/trending?language=ar'), env, null, async () => new Response('', { status: 500 }))).status).toBe(502);
  });
});
describe('discover', () => {
  it('builds a safe discover URL and rejects bad input', async () => {
    const calls = [];
    await worker.fetch(req('/discover?type=tv&genres=10759|28&page=2&language=en-US'), env, null, ok(calls));
    expect(calls[0].u).toBe('https://api.themoviedb.org/3/discover/tv?sort_by=popularity.desc&include_adult=false&page=2&vote_count.gte=20&language=en-US&with_genres=10759|28&api_key=secret-token');
    expect((await worker.fetch(req('/discover?type=person&language=ar'), env, null, ok(calls))).status).toBe(404);
    expect((await worker.fetch(req('/discover?type=tv&genres=1;x&language=ar'), env, null, ok(calls))).status).toBe(404);
  });
  it('adds allow-listed language and country filters and lowers the vote floor only then', async () => {
    const calls = [];
    await worker.fetch(req('/discover?type=tv&genres=&page=1&language=ar&ol=ar&oc=EG'), env, null, ok(calls));
    expect(calls[0].u).toBe('https://api.themoviedb.org/3/discover/tv?sort_by=popularity.desc&include_adult=false&page=1&vote_count.gte=5&language=ar&with_original_language=ar&with_origin_country=EG&api_key=secret-token');
    for (const bad of ['ol=xx', 'oc=ZZ', 'ol=ar%26with_keywords%3D1', 'oc=EG%7CUS']) expect((await worker.fetch(req('/discover?type=tv&language=ar&' + bad), env, null, ok(calls))).status).toBe(404);
    expect(calls.length).toBe(1);
  });
});
