import { restoreSession } from '../features/auth/authThunks';
import { appHydrated } from './actions';
import { createAppAsyncThunk } from './hooks';
import { loadPersistedState } from './persistence';

/** Start-up: restore saved app data first, then the secure session. */
export const bootstrapApp = createAppAsyncThunk(
  'app/bootstrap',
  async (_, { dispatch }) => {
    const persisted = await loadPersistedState().catch(() => ({}));
    dispatch(appHydrated(persisted));
    await dispatch(restoreSession());
  },
);
