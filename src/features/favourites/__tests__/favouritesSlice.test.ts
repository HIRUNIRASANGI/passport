import { appHydrated } from '../../../app/actions';
import type { CountrySummary } from '../../countries/types';
import reducer, {
  favouriteAdded,
  favouriteRemoved,
  initialFavouritesState,
  sanitiseFavourites,
  selectFavourites,
  selectIsFavourite,
} from '../favouritesSlice';

const sriLanka: CountrySummary = {
  code: 'LK',
  name: 'Sri Lanka',
  capital: 'Colombo',
  emoji: '🇱🇰',
  currency: 'LKR',
  continent: { code: 'AS', name: 'Asia' },
};

const japan: CountrySummary = {
  code: 'JP',
  name: 'Japan',
  capital: 'Tokyo',
  emoji: '🇯🇵',
  currency: 'JPY',
  continent: { code: 'AS', name: 'Asia' },
};

describe('favouritesSlice', () => {
  it('adds favourites newest first with a timestamp', () => {
    let state = reducer(initialFavouritesState, favouriteAdded(sriLanka));
    state = reducer(state, favouriteAdded(japan));

    expect(state.codes).toEqual(['JP', 'LK']);
    expect(state.byCode.LK).toMatchObject({ name: 'Sri Lanka', capital: 'Colombo' });
    expect(Number.isNaN(Date.parse(state.byCode.LK!.addedAt))).toBe(false);
  });

  it('never stores duplicates', () => {
    let state = reducer(initialFavouritesState, favouriteAdded(sriLanka));
    state = reducer(state, favouriteAdded(sriLanka));
    expect(state.codes).toEqual(['LK']);
  });

  it('removes a favourite', () => {
    let state = reducer(initialFavouritesState, favouriteAdded(sriLanka));
    state = reducer(state, favouriteAdded(japan));
    state = reducer(state, favouriteRemoved('LK'));

    expect(state.codes).toEqual(['JP']);
    expect(state.byCode.LK).toBeUndefined();
  });

  it('restores saved favourites on hydrate', () => {
    const saved = reducer(initialFavouritesState, favouriteAdded(japan));
    const state = reducer(initialFavouritesState, appHydrated({ favourites: saved }));
    expect(state).toEqual(saved);
  });

  it('keeps state unchanged when nothing was saved', () => {
    const current = reducer(initialFavouritesState, favouriteAdded(japan));
    expect(reducer(current, appHydrated({}))).toBe(current);
  });

  it('selectors expose ordered items and membership', () => {
    let favourites = reducer(initialFavouritesState, favouriteAdded(sriLanka));
    favourites = reducer(favourites, favouriteAdded(japan));
    const root = { favourites };

    expect(selectFavourites(root).map(c => c.code)).toEqual(['JP', 'LK']);
    expect(selectFavourites(root)).toBe(selectFavourites(root)); // memoised
    expect(selectIsFavourite(root, 'LK')).toBe(true);
    expect(selectIsFavourite(root, 'FR')).toBe(false);
  });
});

describe('sanitiseFavourites', () => {
  it('falls back to an empty state for corrupt data', () => {
    expect(sanitiseFavourites(null)).toEqual(initialFavouritesState);
    expect(sanitiseFavourites('oops')).toEqual(initialFavouritesState);
    expect(sanitiseFavourites({ codes: 'LK' })).toEqual(initialFavouritesState);
  });

  it('drops malformed and duplicate entries but keeps valid ones', () => {
    const valid = { ...sriLanka, addedAt: '2026-12-01T00:00:00.000Z' };
    const result = sanitiseFavourites({
      codes: ['LK', 'LK', 'XX', 42],
      byCode: { LK: valid, XX: { code: 'XX' } },
    });
    expect(result).toEqual({ codes: ['LK'], byCode: { LK: valid } });
  });
});
