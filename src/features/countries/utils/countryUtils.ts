import { env } from '../../../config/env';
import type { Continent, CountrySummary } from '../types';

export type FlagWidth = 80 | 160 | 320 | 640;

/** flagcdn.com PNG URL for an ISO alpha-2 code. */
export const flagUrl = (code: string, width: FlagWidth = 160): string =>
  `${env.flagCdnBaseUrl}/w${width}/${code.toLowerCase()}.png`;

/** Lower-case and strip accents, so "aland" matches "Åland". */
export const normaliseText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

export const sortByName = <T extends { name: string }>(items: readonly T[]): T[] =>
  [...items].sort((a, b) => a.name.localeCompare(b.name));

export type CountryFilter = {
  query: string;
  continentCode: string | null;
};

/** Filters by name, capital or code, and optionally by continent. */
export function filterCountries(
  countries: readonly CountrySummary[],
  { query, continentCode }: CountryFilter,
): CountrySummary[] {
  const needle = normaliseText(query);
  return countries.filter(country => {
    if (continentCode && country.continent.code !== continentCode) {
      return false;
    }
    if (!needle) {
      return true;
    }
    return (
      normaliseText(country.name).includes(needle) ||
      normaliseText(country.capital ?? '').includes(needle) ||
      country.code.toLowerCase() === needle
    );
  });
}

/** The continents that appear in the list, sorted by name, for filter chips. */
export function continentsOf(countries: readonly CountrySummary[]): Continent[] {
  const byCode = new Map<string, Continent>();
  countries.forEach(c => byCode.set(c.continent.code, c.continent));
  return sortByName([...byCode.values()]);
}

/** "USD,USN,USS" becomes "USD, USN, USS". Empty values become a dash. */
export const formatCodes = (value: string | null | undefined): string =>
  value
    ? value
        .split(',')
        .map(part => part.trim())
        .filter(Boolean)
        .join(', ')
    : '—';

/** Calling code(s) with a leading "+", e.g. "1340,1787" becomes "+1340, +1787". */
export const formatCallingCodes = (phone: string | null | undefined): string =>
  phone
    ? phone
        .split(',')
        .map(p => p.trim())
        .filter(Boolean)
        .map(p => `+${p}`)
        .join(', ')
    : '—';

/** "A, B, C and 4 more" */
export function summariseList(items: readonly string[], max = 3): string {
  if (items.length === 0) {
    return '—';
  }
  if (items.length <= max) {
    return items.join(', ');
  }
  return `${items.slice(0, max).join(', ')} and ${items.length - max} more`;
}
