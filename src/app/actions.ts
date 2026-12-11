import { createAction } from '@reduxjs/toolkit';
import type { PersistedState } from './persistence';

/**
 * Dispatched once on start-up with whatever was saved in AsyncStorage.
 * Each persisted slice handles it in extraReducers. This file holds only the
 * action, so slices can import it without circular imports.
 */
export const appHydrated = createAction<Partial<PersistedState>>('app/hydrated');
