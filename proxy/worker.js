// Stateless read-only proxy for Kadr. Holds the TMDB API key as a secret (env.TMDB_KEY),
// never in the browser or the repository. Intended for a Cloudflare Worker, not deployed yet.
const TMDB = 'https://api.themoviedb.org/3';
const LANG = /^(ar|en-US)$/;
// Discovery filters are allow-listed: only values TMDB's discover endpoint documents, nothing is passed through raw.
// ol = TMDB original_language (ISO 639-1), oc = production/origin country (ISO 3166-1). Two separate axes.
const OL = /^(ar|tr|ko|hi|ja|es|fr|en)$/;
const OC = /^(EG|SA|AE|KW|LB|SY|MA|TR|KR|IN|JP|US|GB|FR|ES)$/;

function route(url) {
  const p = url.pathname;
  const lang = url.searchParams.get('language');
  if (!LANG.test(lang || '')) return null;
  if (p === '/trending') return `/trending/all/week?language=${lang}`;
  if (p === '/search') {
    const q = (url.searchParams.get('q') || '').trim();
    if (q.length < 2 || q.length > 80) return null;
    return `/search/multi?query=${encodeURIComponent(q)}&include_adult=false&language=${lang}`;
  }
  if (p === '/discover') {
    const type = url.searchParams.get('type');
    const genres = url.searchParams.get('genres') || '';
    const page = Math.min(500, Math.max(1, Number(url.searchParams.get('page')) || 1));
    if (!/^(movie|tv)$/.test(type || '') || !/^\d{1,6}([,|]\d{1,6}){0,4}$|^$/.test(genres)) return null;
    const ol = url.searchParams.get('ol') || '', oc = url.searchParams.get('oc') || '';
    if ((ol && !OL.test(ol)) || (oc && !OC.test(oc))) return null;
    // The global vote floor hides less globally popular titles, so it is lowered when a language or country is requested.
    const floor = ol || oc ? 5 : 20;
    return `/discover/${type}?sort_by=popularity.desc&include_adult=false&page=${page}&vote_count.gte=${floor}&language=${lang}${genres ? `&with_genres=${genres}` : ''}${ol ? `&with_original_language=${ol}` : ''}${oc ? `&with_origin_country=${oc}` : ''}`;
  }
  const m = p.match(/^\/title\/(movie|tv)\/(\d{1,9})$/);
  if (m) return `/${m[1]}/${m[2]}?append_to_response=credits,videos,watch/providers&language=${lang}`;
  return null;
}

export default {
  async fetch(request, env, ctx, upstream = fetch) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : 'null', Vary: 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });
    if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403, headers: cors });
    const target = route(new URL(request.url));
    if (!target) return new Response('Not found', { status: 404, headers: cors });
    const res = await upstream(`${TMDB}${target}${target.includes('?') ? '&' : '?'}api_key=${env.TMDB_KEY}`, { headers: { Accept: 'application/json' } });
    if (res.status === 429) return new Response('Busy', { status: 503, headers: { ...cors, 'Retry-After': res.headers.get('Retry-After') || '5' } });
    if (!res.ok) return new Response('Upstream error', { status: 502, headers: cors });
    return new Response(res.body, { status: 200, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' } });
  },
};
