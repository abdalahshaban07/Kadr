import { films as all, type Film, type Genre } from './data';

export type Sort = 'rating' | 'year' | 'title';
export interface Filter { q: string; kind?: 'all' | 'film' | 'series'; genre: Genre | 'all'; sort: Sort; onlyList: boolean; lang: 'ar' | 'en' }

export function applyFilter(list: Film[], f: Filter, saved: string[]): Film[] {
  const q = f.q.trim().toLowerCase();
  const out = list.filter(x =>
    (f.genre === 'all' || x.genres.includes(f.genre)) && (!f.kind || f.kind === 'all' || x.kind === f.kind) &&
    (!f.onlyList || saved.includes(x.id)) &&
    (!q || x.title.ar.toLowerCase().includes(q) || x.title.en.toLowerCase().includes(q) || x.cast.some(c => c.toLowerCase().includes(q))));
  const cmp = { rating: (a: Film, b: Film) => b.rating - a.rating, year: (a: Film, b: Film) => b.year - a.year || b.rating - a.rating, title: (a: Film, b: Film) => a.title[f.lang].localeCompare(b.title[f.lang], f.lang) };
  return [...out].sort(cmp[f.sort]);
}

export const toggleId = (ids: string[], id: string) => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);

export function similar(f: Film, n = 4, pool: Film[] = all): Film[] {
  return pool.filter(x => x.id !== f.id)
    .map(x => ({ x, s: x.genres.filter(g => f.genres.includes(g)).length }))
    .filter(o => o.s > 0).sort((a, b) => b.s - a.s || b.x.rating - a.x.rating).slice(0, n).map(o => o.x);
}

export function duration(f: Film, lang: 'ar' | 'en') {
  if (f.minutes <= 0) return '';
  if (f.kind === 'series') { const eps = Math.round(f.minutes / 45); return `${eps} ${lang === 'ar' ? 'حلقات' : 'episodes'}`; }
  const h = Math.floor(f.minutes / 60), m = f.minutes % 60;
  return lang === 'ar' ? `${h} س ${m} د` : `${h}h ${m}m`;
}
