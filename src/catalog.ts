import { films as demoFilms, type Film, type Genre, type OLang, type OCountry } from './data';

export type Source = 'demo' | 'live';
export type Origin = 'demo' | 'tmdb' | 'open';
export interface Provider { name: string; logo?: string }
export interface Detail { cast: string[]; minutes: number; trailerKey?: string; providers: Provider[]; providerLink?: string }
export interface Catalog {
  source: Source;
  origin: Origin;
  trending(lang: 'ar' | 'en'): Promise<Film[]>;
  search(q: string, lang: 'ar' | 'en'): Promise<Film[]>;
  detail(f: Film, lang: 'ar' | 'en'): Promise<Detail>;
  discover?(kind: 'all' | 'film' | 'series', genre: Genre | 'all', lang: 'ar' | 'en', page?: number, filters?: { ol?: OLang | ''; oc?: OCountry | '' }): Promise<Film[]>;
}

// Fictional demo catalogue. It is never labelled or treated as live data.
export const demoCatalog: Catalog = {
  source: 'demo',
  origin: 'demo',
  trending: async () => demoFilms,
  search: async q => demoFilms.filter(f => f.title.en.toLowerCase().includes(q.toLowerCase()) || f.title.ar.includes(q)),
  detail: async f => ({ cast: f.cast, minutes: f.minutes, providers: [] }),
};

// TMDB genre ids -> Kadr's genre chips. Anything else is "other" rather than mislabelled.
const GENRE: Record<number, Genre[]> = { 28: ['action'], 12: ['adventure'], 16: ['animation'], 35: ['comedy'], 80: ['crime'], 99: ['documentary'], 18: ['drama'], 10751: ['family'], 14: ['fantasy'], 36: ['history'], 27: ['horror'], 10402: ['music'], 9648: ['mystery'], 10749: ['romance'], 878: ['scifi'], 53: ['thriller'], 10752: ['war'], 37: ['western'], 10759: ['action', 'adventure'], 10765: ['scifi', 'fantasy'], 10768: ['war'], 10764: ['reality'], 10767: ['reality'], 10762: ['kids'], 10763: ['news'] };
// Kadr genre chip -> TMDB genre ids per media type. A missing entry means TMDB has no such genre for that type.
export const DISCOVER_IDS: Record<'movie' | 'tv', Partial<Record<Genre, string>>> = {
  movie: { action: '28', adventure: '12', animation: '16', comedy: '35', crime: '80', documentary: '99', drama: '18', family: '10751', fantasy: '14', history: '36', horror: '27', music: '10402', mystery: '9648', romance: '10749', scifi: '878', thriller: '53', war: '10752', western: '37' },
  tv: { action: '10759', adventure: '10759', animation: '16', comedy: '35', crime: '80', documentary: '99', drama: '18', family: '10751', fantasy: '10765', mystery: '9648', scifi: '10765', war: '10768', western: '37', reality: '10764%7C10767', kids: '10762', news: '10763' },
};
const ACCENTS = ['#e0533d', '#e4b66b', '#c97b5a', '#d9a05b', '#b8453a', '#e8c27d', '#cf6a4a', '#d8b277'];

interface RawItem { id: number; media_type?: string; title?: string; name?: string; release_date?: string; first_air_date?: string; vote_average?: number; poster_path?: string | null; backdrop_path?: string | null; overview?: string; genre_ids?: number[]; genres?: { id: number }[]; runtime?: number; number_of_episodes?: number }

export function mapGenres(ids: number[] = []): Genre[] {
  const g = [...new Set(ids.flatMap(i => GENRE[i] ?? []))] as Genre[];
  return g.length ? g : ['other'];
}

export function mapItem(raw: RawItem, fallbackType: 'movie' | 'tv' = 'movie'): Film | null {
  const type = raw.media_type ?? fallbackType;
  if (type !== 'movie' && type !== 'tv') return null; // people and unknown media are skipped
  const title = (type === 'movie' ? raw.title : raw.name) || raw.title || raw.name;
  if (!title || !raw.id) return null;
  const date = (type === 'movie' ? raw.release_date : raw.first_air_date) || '';
  const text = raw.overview || '';
  return {
    id: `${type}:${raw.id}`, title: { ar: title, en: title }, year: Number(date.slice(0, 4)) || 0,
    minutes: type === 'tv' ? (raw.number_of_episodes ?? 0) * 45 : (raw.runtime ?? 0), kind: type === 'tv' ? 'series' : 'film',
    genres: mapGenres(raw.genre_ids ?? raw.genres?.map(g => g.id)), rating: Math.round((raw.vote_average ?? 0) * 10) / 10,
    img: raw.poster_path ?? '', backdrop: raw.backdrop_path ?? undefined, accent: ACCENTS[raw.id % ACCENTS.length],
    logline: { ar: text, en: text }, cast: [], tmdb: { type, id: raw.id },
  };
}

export function mapList(raw: { results?: RawItem[] }): Film[] {
  return (raw.results ?? []).map(r => mapItem(r)).filter((f): f is Film => !!f);
}

export function mapDetail(raw: any, region = 'EG'): Detail {
  const cast: string[] = (raw?.credits?.cast ?? []).slice(0, 6).map((c: { name: string }) => c.name);
  const vids: { site: string; type: string; key: string; official?: boolean }[] = raw?.videos?.results ?? [];
  const trailer = vids.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ?? vids.find(v => v.site === 'YouTube' && v.type === 'Trailer');
  const regions = raw?.['watch/providers']?.results ?? {};
  const r = regions[region] ?? regions.US;
  const providers: Provider[] = (r?.flatrate ?? []).map((p: { provider_name: string; logo_path?: string }) => ({ name: p.provider_name, logo: p.logo_path }));
  return {
    cast, minutes: raw?.runtime ?? (raw?.number_of_episodes ? raw.number_of_episodes * 45 : 0),
    trailerKey: trailer && /^[\w-]{6,20}$/.test(trailer.key) ? trailer.key : undefined, providers, providerLink: r?.link,
  };
}

// Talks only to the Kadr proxy, which holds the TMDB credential. The browser never sees a TMDB key.
export function tmdbCatalog(base: string, fetchFn: typeof fetch = (...a) => fetch(...a)): Catalog {
  const b = base.replace(/\/$/, '');
  const get = async (path: string) => {
    const res = await fetchFn(`${b}${path}`);
    if (!res.ok) throw new Error(`catalogue ${res.status}`);
    return res.json();
  };
  const lg = (l: 'ar' | 'en') => (l === 'ar' ? 'ar' : 'en-US');
  return {
    source: 'live',
    origin: 'tmdb',
    trending: async l => mapList(await get(`/trending?language=${lg(l)}`)),
    search: async (q, l) => mapList(await get(`/search?q=${encodeURIComponent(q)}&language=${lg(l)}`)),
    discover: async (kind, genre, l, page = 1, filters = {}) => {
      const types: ('movie' | 'tv')[] = kind === 'film' ? ['movie'] : kind === 'series' ? ['tv'] : ['movie', 'tv'];
      const lists = await Promise.all(types.map(async t => {
        let ids = '';
        if (genre !== 'all') { ids = DISCOVER_IDS[t][genre] ?? ''; if (!ids) return [] as Film[]; }
        const raw = await get(`/discover?type=${t}&genres=${ids}&page=${page}&language=${lg(l)}${filters.ol ? `&ol=${filters.ol}` : ''}${filters.oc ? `&oc=${filters.oc}` : ''}`);
        return (raw.results ?? []).map((r: RawItem) => mapItem(r, t)).filter((f: Film | null): f is Film => !!f);
      }));
      const out: Film[] = [];
      for (let i = 0; i < Math.max(...lists.map(x => x.length)); i++) lists.forEach(x => { if (x[i]) out.push(x[i]); });
      return out;
    },
    detail: async (f, l) => {
      if (!f.tmdb) throw new Error('not a catalogue title');
      return mapDetail(await get(`/title/${f.tmdb.type}/${f.tmdb.id}?language=${lg(l)}`));
    },
  };
}
export const imageUrl = (path: string, size: 'w342' | 'w500' | 'w780' | 'w1280' = 'w500') => (path.startsWith('https://') ? path : `https://image.tmdb.org/t/p/${size}${path}`);


// ---- Keyless open catalogue: TVmaze (series) + Studio Ghibli API (films). No account, no key, browser-direct. ----
const TV_GENRE: Record<string, Genre> = { 'Science-Fiction': 'scifi', Drama: 'drama', Adventure: 'adventure', Action: 'action', Fantasy: 'fantasy', Thriller: 'thriller', Crime: 'crime', Mystery: 'mystery', Horror: 'horror', Family: 'family', Children: 'family', Anime: 'animation', Comedy: 'comedy', Romance: 'romance', History: 'history', War: 'war', Western: 'western', Music: 'music' };
const strip = (h?: string | null) => (h ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ').trim();

export function mapTvShow(raw: any): Film | null {
  if (!raw?.id || !raw?.name) return null;
  const genres = [...new Set((raw.genres ?? []).map((g: string) => TV_GENRE[g]).filter(Boolean))] as Genre[];
  const text = strip(raw.summary);
  return {
    id: `tv:${raw.id}`, title: { ar: raw.name, en: raw.name }, year: Number(String(raw.premiered ?? '').slice(0, 4)) || 0,
    minutes: 0, kind: 'series', genres: genres.length ? genres : ['other'],
    rating: Math.round((raw.rating?.average ?? 0) * 10) / 10, img: raw.image?.original ?? raw.image?.medium ?? '', accent: ACCENTS[raw.id % ACCENTS.length],
    logline: { ar: text, en: text }, cast: [],
    score: raw.rating?.average ? { text: `${Number(raw.rating.average).toFixed(1)}/10`, src: 'TVmaze' } : undefined,
  };
}

export function mapGhibli(raw: any): Film | null {
  if (!raw?.id || !raw?.title) return null;
  const n = [...String(raw.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const text = strip(raw.description);
  return {
    id: `ghibli:${raw.id}`, title: { ar: raw.title, en: raw.title }, year: Number(raw.release_date) || 0, minutes: Number(raw.running_time) || 0, kind: 'film',
    genres: ['animation', 'family'], rating: Math.round(Number(raw.rt_score || 0)) / 10, img: raw.image ?? '', backdrop: raw.movie_banner || undefined, accent: ACCENTS[n % ACCENTS.length],
    score: raw.rt_score ? { text: `${Number(raw.rt_score)}/100`, src: 'Studio Ghibli API' } : undefined,
    logline: { ar: text, en: text }, cast: [raw.director, raw.producer].filter(Boolean).map((x: string) => x),
  };
}

export function openCatalog(fetchFn: typeof fetch = (...a) => fetch(...a)): Catalog {
  const get = async (url: string) => { const r = await fetchFn(url); if (!r.ok) throw new Error(`open catalogue ${r.status}`); return r.json(); };
  let ghibli: Promise<Film[]> | null = null;
  const films = () => (ghibli ??= get('https://ghibliapi.vercel.app/films').then((l: any[]) => l.map(mapGhibli).filter((f): f is Film => !!f)));
  const shows = async () => (await Promise.all([0, 1].map(p => get(`https://api.tvmaze.com/shows?page=${p}`)))).flat();
  return {
    source: 'live', origin: 'open',
    trending: async () => {
      const [f, s] = await Promise.all([films().catch(() => [] as Film[]), shows()]);
      const tv = s.filter((x: any) => x.image && x.rating?.average && x.type === 'Scripted' && x.language === 'English')
        .sort((a: any, b: any) => (b.rating.average * 10 + b.weight) - (a.rating.average * 10 + a.weight)).slice(0, 40).map(mapTvShow).filter((x): x is Film => !!x);
      if (!f.length && !tv.length) throw new Error('empty');
      return [...f, ...tv];
    },
    search: async q => {
      const [f, s] = await Promise.all([films().catch(() => [] as Film[]), get(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`)]);
      const lq = q.toLowerCase();
      return [...f.filter(x => x.title.en.toLowerCase().includes(lq)), ...(s as any[]).map(r => mapTvShow(r.show)).filter((x): x is Film => !!x)];
    },
    detail: async f => {
      if (!f.id.startsWith('tv:')) return { cast: f.cast, minutes: f.minutes, providers: [] };
      const d = await get(`https://api.tvmaze.com/shows/${f.id.slice(3)}?embed=cast`);
      const cast = (d?._embedded?.cast ?? []).slice(0, 6).map((c: any) => c.person?.name).filter(Boolean);
      return { cast, minutes: 0, providers: [] };
    },
  };
}
