import { createListenerMiddleware } from '@reduxjs/toolkit';
import { registerNotesListeners } from '../features/notes/notesListeners';
import { appHydrated } from './actions';
import { PERSISTED_KEYS, savePersistedSlice, type PersistedKey } from './persistence';
import type { AppDispatch, RootState } from './store';

export const listenerMiddleware = createListenerMiddleware();

const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>();

export type AppStartListening = typeof startAppListening;

/**
 * Writes a persisted slice to AsyncStorage whenever it changes. Keeping this in
 * middleware means reducers stay pure and screens don't need to know about storage.
 */
startAppListening({
  predicate: (action, current, previous) =>
    !appHydrated.match(action) &&
    PERSISTED_KEYS.some(key => current[key] !== previous[key]),
  effect: async (_action, api) => {
    const current = api.getState();
    const previous = api.getOriginalState();
    const changed = PERSISTED_KEYS.filter(
      (key: PersistedKey) => current[key] !== previous[key],
    );
    try {
      await Promise.all(
        changed.map(key => savePersistedSlice(key, current[key] as never)),
      );
    } catch (error) {
      if (__DEV__) {
        console.warn('Failed to persist state', error);
      }
    }
  },
});

registerNotesListeners(startAppListening);
