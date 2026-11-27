import { describe, it, expect } from 'vitest';
import { applyFilter, toggleId, similar, duration } from './logic';
import { films } from './data';
const base = { q: '', genre: 'all' as const, sort: 'rating' as const, onlyList: false, lang: 'en' as const };
describe('kadr logic', () => {
  it('sorts by rating desc', () => { const r = applyFilter(films, base, []); expect(r[0].rating).toBeGreaterThanOrEqual(r[1].rating); });
  it('filters by genre', () => expect(applyFilter(films, { ...base, genre: 'comedy' }, []).every(f => f.genres.includes('comedy'))).toBe(true));
  it('searches cast and arabic title', () => {
    expect(applyFilter(films, { ...base, q: 'lina' }, []).map(f => f.id)).toEqual(['1']);
    expect(applyFilter(films, { ...base, q: 'كوكب' }, []).map(f => f.id)).toEqual(['1']);
  });
  it('watchlist only', () => expect(applyFilter(films, { ...base, onlyList: true }, ['3', '5']).map(f => f.id).sort()).toEqual(['3', '5']));
  it('toggles ids', () => { expect(toggleId(['1'], '2')).toEqual(['1', '2']); expect(toggleId(['1', '2'], '2')).toEqual(['1']); });
  it('similar excludes self', () => expect(similar(films[0]).some(f => f.id === '1')).toBe(false));
  it('formats duration', () => { expect(duration(films[0], 'en')).toBe('2h 8m'); expect(duration(films[5], 'en')).toBe('7 episodes'); });
});
