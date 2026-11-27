import { describe, it, expect } from 'vitest';
import { mapItem, mapList, mapDetail, mapGenres, tmdbCatalog, demoCatalog } from './catalog';
// Payload shapes follow TMDB's documented v3 responses. Values here are invented test data.
describe('catalogue mapping', () => {
  it('maps a movie and a tv item, skips people', () => {
    const list = mapList({ results: [
      { id: 1, media_type: 'movie', title: 'Test Film', release_date: '2021-05-04', vote_average: 7.26, poster_path: '/p.jpg', genre_ids: [878, 18], overview: 'x' },
      { id: 2, media_type: 'tv', name: 'Test Show', first_air_date: '2019-01-01', genre_ids: [99999] },
      { id: 3, media_type: 'person', name: 'Someone' }] });
    expect(list.map(f => f.id)).toEqual(['movie:1', 'tv:2']);
    expect(list[0]).toMatchObject({ year: 2021, rating: 7.3, kind: 'film', img: '/p.jpg', genres: ['scifi', 'drama'] });
    expect(list[1]).toMatchObject({ kind: 'series', genres: ['other'] });
  });
  it('does not invent genres', () => expect(mapGenres([99999])).toEqual(['other']));
  it('rejects items without a title', () => expect(mapItem({ id: 5, media_type: 'movie' })).toBeNull());
  it('maps detail: cast, official trailer, providers by region with fallback', () => {
    const d = mapDetail({ runtime: 101, credits: { cast: [{ name: 'A' }, { name: 'B' }] },
      videos: { results: [{ site: 'Vimeo', type: 'Trailer', key: 'zzzzzzzz' }, { site: 'YouTube', type: 'Trailer', key: 'abc_DEF-123', official: true }] },
      'watch/providers': { results: { US: { link: 'https://j.example', flatrate: [{ provider_name: 'P1' }] } } } });
    expect(d).toMatchObject({ cast: ['A', 'B'], minutes: 101, trailerKey: 'abc_DEF-123', providerLink: 'https://j.example' });
    expect(d.providers[0].name).toBe('P1');
  });
  it('refuses a trailer key with unsafe characters', () => expect(mapDetail({ videos: { results: [{ site: 'YouTube', type: 'Trailer', key: '"><script>' }] } }).trailerKey).toBeUndefined());
  it('live client calls only the proxy and surfaces failures', async () => {
    const seen: string[] = [];
    const c = tmdbCatalog('https://proxy.test/', async u => { seen.push(String(u)); return new Response(JSON.stringify({ results: [] }), { status: 200 }); });
    expect(c.source).toBe('live'); await c.trending('ar'); await c.search('a b', 'en');
    expect(seen).toEqual(['https://proxy.test/trending?language=ar', 'https://proxy.test/search?q=a%20b&language=en-US']);
    await expect(tmdbCatalog('https://proxy.test', async () => new Response('', { status: 502 })).trending('en')).rejects.toThrow();
  });
  it('demo catalogue is never labelled live', () => expect(demoCatalog.source).toBe('demo'));
  it('discover maps kind and genre to the proxy and interleaves types', async () => {
    const seen: string[] = [];
    const c = tmdbCatalog('https://proxy.test', async u => { seen.push(String(u)); return new Response(JSON.stringify({ results: [{ id: 1, title: 'A' }, { id: 2, name: 'B' }] }), { status: 200 }); });
    const r = await c.discover!('all', 'scifi', 'en');
    expect(seen.some(u => u.includes('type=movie') && u.includes('genres=878'))).toBe(true);
    expect(seen.some(u => u.includes('type=tv') && u.includes('genres=10765'))).toBe(true);
    expect(r.length).toBe(4);
    expect(await c.discover!('series', 'horror', 'en')).toEqual([]);
  });
  it('discover passes language and country as separate params and maps kids/news', async () => {
    const seen: string[] = [];
    const c = tmdbCatalog('https://proxy.test', async u => { seen.push(String(u)); return new Response(JSON.stringify({ results: [{ id: 1, name: 'K', genre_ids: [10762] }] }), { status: 200 }); });
    const r = await c.discover!('series', 'kids', 'en', 1, { ol: 'ja', oc: 'EG' });
    expect(seen[0]).toContain('genres=10762'); expect(seen[0]).toContain('&ol=ja'); expect(seen[0]).toContain('&oc=EG');
    expect(r[0].genres).toEqual(['kids']);
    expect(await c.discover!('film', 'kids', 'en')).toEqual([]);
  });
});
