import type { CountrySummary } from '../types';
import {
  continentsOf,
  filterCountries,
  flagUrl,
  formatCallingCodes,
  formatCodes,
  normaliseText,
  sortByName,
  summariseList,
} from '../utils/countryUtils';

const country = (
  code: string,
  name: string,
  capital: string | null,
  continent: [string, string],
): CountrySummary => ({
  code,
  name,
  capital,
  emoji: '',
  currency: null,
  continent: { code: continent[0], name: continent[1] },
});

const countries = [
  country('LK', 'Sri Lanka', 'Colombo', ['AS', 'Asia']),
  country('AX', 'Åland', 'Mariehamn', ['EU', 'Europe']),
  country('FR', 'France', 'Paris', ['EU', 'Europe']),
  country('AQ', 'Antarctica', null, ['AN', 'Antarctica']),
];

describe('filterCountries', () => {
  it('returns everything with no filters', () => {
    expect(filterCountries(countries, { query: '', continentCode: null })).toHaveLength(4);
  });

  it('matches names case- and accent-insensitively', () => {
    const result = filterCountries(countries, { query: 'ALAND', continentCode: null });
    expect(result.map(c => c.code)).toEqual(['AX']);
  });

  it('matches capitals and exact ISO codes', () => {
    expect(filterCountries(countries, { query: 'colombo', continentCode: null })[0]?.code).toBe('LK');
    expect(filterCountries(countries, { query: 'fr', continentCode: null }).map(c => c.code)).toEqual(['FR']);
  });

  it('combines search with the continent filter', () => {
    const result = filterCountries(countries, { query: 'a', continentCode: 'EU' });
    expect(result.map(c => c.code)).toEqual(['AX', 'FR']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterCountries(countries, { query: 'atlantis', continentCode: null })).toEqual([]);
  });
});

describe('formatting helpers', () => {
  it('builds lower-case flag URLs', () => {
    expect(flagUrl('LK')).toBe('https://flagcdn.com/w160/lk.png');
    expect(flagUrl('FR', 640)).toBe('https://flagcdn.com/w640/fr.png');
  });

  it('normalises text', () => {
    expect(normaliseText('  Côte d’Ivoire ')).toBe('cote d’ivoire');
  });

  it('formats currency codes and calling codes', () => {
    expect(formatCodes('USD,USN,USS')).toBe('USD, USN, USS');
    expect(formatCodes(null)).toBe('—');
    expect(formatCallingCodes('1340,1787')).toBe('+1340, +1787');
    expect(formatCallingCodes('')).toBe('—');
  });

  it('summarises long lists', () => {
    expect(summariseList([])).toBe('—');
    expect(summariseList(['A', 'B'])).toBe('A, B');
    expect(summariseList(['A', 'B', 'C', 'D', 'E'], 3)).toBe('A, B, C and 2 more');
  });

  it('sorts by name and lists unique continents', () => {
    expect(sortByName(countries).map(c => c.code)).toEqual(['AX', 'AQ', 'FR', 'LK']);
    expect(continentsOf(countries).map(c => c.code)).toEqual(['AN', 'AS', 'EU']);
  });
});
