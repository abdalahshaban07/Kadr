import { describe, it, expect } from 'vitest';
import { mapTvShow, mapGhibli, openCatalog } from './catalog';
// Shapes follow the public TVmaze and Studio Ghibli API responses. Values are invented.
describe('open catalogue', () => {
  it('maps a TVmaze show, strips HTML, keeps real genres only', () => {
    const f = mapTvShow({ id: 9, name: 'Test Show', premiered: '2012-03-01', genres: ['Drama', 'Crime', 'Weird'], rating: { average: 8.46 }, image: { original: 'https://x.test/a.jpg' }, summary: '<p>A <b>bold</b> start &amp; end</p>' });
    expect(f).toMatchObject({ id: 'tv:9', kind: 'series', year: 2012, rating: 8.5, genres: ['drama', 'crime'], img: 'https://x.test/a.jpg' });
    expect(f?.score).toEqual({ text: '8.5/10', src: 'TVmaze' });
    expect(f?.logline.en).toBe('A bold start & end');
  });
  it('maps a Ghibli film and rejects empty items', () => {
    expect(mapGhibli({ id: 'abc', title: 'T', release_date: '1990', running_time: '100', rt_score: '95', image: 'https://i.test/p.jpg', director: 'D' })).toMatchObject({ kind: 'film', rating: 9.5, minutes: 100, cast: ['D'], score: { text: '95/100', src: 'Studio Ghibli API' } });
    expect(mapGhibli({})).toBeNull();
  });
  it('still returns series when the film source is down, and fails loudly when both are', async () => {
    const show = { id: 1, name: 'S', type: 'Scripted', language: 'English', image: { medium: 'https://x/y.jpg' }, rating: { average: 8 }, weight: 90 };
    const ok = openCatalog(async u => String(u).includes('ghibli') ? new Response('', { status: 500 }) : new Response(JSON.stringify(String(u).includes('page=0') ? [show] : []), { status: 200 }));
    expect((await ok.trending('en')).map(f => f.id)).toEqual(['tv:1']);
    await expect(openCatalog(async () => new Response('', { status: 500 })).trending('en')).rejects.toThrow();
  });
});
