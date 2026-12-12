import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/api/authApi';
import authReducer from '../features/auth/authSlice';
import { countriesApi } from '../features/countries/api/countriesApi';
import favouritesReducer from '../features/favourites/favouritesSlice';
import notesReducer from '../features/notes/notesSlice';
import settingsReducer from '../features/settings/settingsSlice';
import { listenerMiddleware } from './listeners';

export const rootReducer = combineReducers({
  auth: authReducer,
  settings: settingsReducer,
  favourites: favouritesReducer,
  notes: notesReducer,
  [authApi.reducerPath]: authApi.reducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const setupStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware =>
      // Dev-only checks: the cached list of ~250 countries takes longer than
      // the default 32ms to scan on slower devices/emulators.
      getDefaultMiddleware({
        serializableCheck: { warnAfter: 128 },
        immutableCheck: { warnAfter: 128 },
      })
        .prepend(listenerMiddleware.middleware)
        .concat(authApi.middleware, countriesApi.middleware),
  });

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
