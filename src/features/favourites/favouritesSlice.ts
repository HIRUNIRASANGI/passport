import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { appHydrated } from '../../app/actions';
import type { CountrySummary } from '../countries/types';

/**
 * A saved snapshot of the country, so the Favourites tab renders without a
 * network request (and offline).
 */
export type FavouriteCountry = CountrySummary & { addedAt: string };

export type FavouritesState = {
  byCode: Record<string, FavouriteCountry>;
  /** Codes, newest first. */
  codes: string[];
};

export const initialFavouritesState: FavouritesState = { byCode: {}, codes: [] };

const toSnapshot = (country: CountrySummary, addedAt: string): FavouriteCountry => ({
  code: country.code,
  name: country.name,
  capital: country.capital,
  emoji: country.emoji,
  currency: country.currency,
  continent: { code: country.continent.code, name: country.continent.name },
  addedAt,
});

const isFavouriteCountry = (value: unknown): value is FavouriteCountry => {
  const c = value as Partial<FavouriteCountry> | null;
  return (
    !!c &&
    typeof c.code === 'string' &&
    typeof c.name === 'string' &&
    typeof c.emoji === 'string' &&
    typeof c.addedAt === 'string' &&
    !!c.continent &&
    typeof c.continent.code === 'string'
  );
};

/** Checks data loaded from storage and drops anything malformed. */
export function sanitiseFavourites(raw: unknown): FavouritesState {
  const candidate = raw as Partial<FavouritesState> | null;
  if (!candidate || !Array.isArray(candidate.codes) || typeof candidate.byCode !== 'object') {
    return initialFavouritesState;
  }
  const byCode: Record<string, FavouriteCountry> = {};
  const codes: string[] = [];
  candidate.codes.forEach(code => {
    const item = candidate.byCode?.[code];
    if (typeof code === 'string' && !byCode[code] && isFavouriteCountry(item)) {
      byCode[code] = item;
      codes.push(code);
    }
  });
  return { byCode, codes };
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    favouriteAdded: {
      reducer(state, action: PayloadAction<FavouriteCountry>) {
        const { code } = action.payload;
        if (state.byCode[code]) {
          return; // already saved: no duplicates
        }
        state.byCode[code] = action.payload;
        state.codes.unshift(code);
      },
      prepare: (country: CountrySummary) => ({
        payload: toSnapshot(country, new Date().toISOString()),
      }),
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      const code = action.payload;
      delete state.byCode[code];
      state.codes = state.codes.filter(c => c !== code);
    },
  },
  extraReducers: builder => {
    builder.addCase(appHydrated, (_state, action) =>
      action.payload.favourites !== undefined
        ? sanitiseFavourites(action.payload.favourites)
        : undefined,
    );
  },
});

export const { favouriteAdded, favouriteRemoved } = favouritesSlice.actions;
export default favouritesSlice.reducer;

type StateWithFavourites = { favourites: FavouritesState };

export const selectIsFavourite = (state: StateWithFavourites, code: string): boolean =>
  code in state.favourites.byCode;

export const selectFavouriteCount = (state: StateWithFavourites): number =>
  state.favourites.codes.length;

export const selectFavourites = createSelector(
  [(state: StateWithFavourites) => state.favourites],
  ({ byCode, codes }) => codes.map(code => byCode[code]!),
);
