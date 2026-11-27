// TEST ONLY: serves TMDB-shaped fictional JSON on the proxy's routes so the live UI path can be exercised locally.
// Nothing here is real TMDB data. The e2e uses it with VITE_CATALOG_URL; it is never shipped.
import http from 'node:http';
const item = (id, type, title, g, v, d) => ({ id, media_type: type, [type === 'movie' ? 'title' : 'name']: title, [type === 'movie' ? 'release_date' : 'first_air_date']: d, vote_average: v, genre_ids: g, overview: 'Fictional test overview for ' + title + '.', poster_path: null, backdrop_path: null });
const all = [item(101, 'movie', 'Mock Harbor', [18], 8.1, '2024-03-01'), item(102, 'movie', 'Mock Comet', [878, 12], 7.4, '2023-07-12'), item(103, 'tv', 'Mock Station', [35], 7.9, '2022-01-20'), item(104, 'movie', 'Mock Lantern', [53], 6.8, '2021-10-02'), item(105, 'tv', 'Mock Orchard', [10751], 8.5, '2025-02-14'), { id: 9, media_type: 'person', name: 'Skipped Person' }];
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const h = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };
  if (u.pathname === '/trending') { res.writeHead(200, h); return res.end(JSON.stringify({ results: all })); }
  if (u.pathname === '/search') { const q = (u.searchParams.get('q') || '').toLowerCase(); res.writeHead(200, h); return res.end(JSON.stringify({ results: all.filter(x => (x.title || x.name).toLowerCase().includes(q)) })); }
  if (u.pathname.startsWith('/title/')) { res.writeHead(200, h); return res.end(JSON.stringify({ runtime: 99, credits: { cast: [{ name: 'Test Actor One' }, { name: 'Test Actor Two' }] }, videos: { results: [{ site: 'YouTube', type: 'Trailer', key: 'testKey12345', official: true }] }, 'watch/providers': { results: { EG: { link: 'https://example.invalid/watch', flatrate: [{ provider_name: 'Mock Provider' }] } } } })); }
  res.writeHead(404, h); res.end('{}');
}).listen(Number(process.env.PORT || 4300));
