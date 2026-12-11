import { createAppAsyncThunk } from '../../app/hooks';
import { isUnauthorized } from '../../services/api/errorMessage';
import { authApi } from './api/authApi';
import { sessionEnded, sessionStarted } from './authSlice';
import { clearSession, loadSession, saveSession } from './services/sessionStorage';
import type { AuthUser, LoginResponse, Session } from './types';

const toAuthUser = (user: AuthUser): AuthUser => ({
  id: user.id,
  username: user.username,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  image: user.image,
});

export const toSession = (response: LoginResponse): Session => ({
  accessToken: response.accessToken,
  refreshToken: response.refreshToken,
  user: toAuthUser(response),
});

/** Saves a successful login to the Keychain, then marks the user signed in. */
export const signIn = createAppAsyncThunk(
  'auth/signIn',
  async (response: LoginResponse, { dispatch, rejectWithValue }) => {
    const session = toSession(response);
    try {
      await saveSession(session);
    } catch {
      return rejectWithValue('Could not store your session securely on this device.');
    }
    dispatch(
      sessionStarted({ user: session.user, accessToken: session.accessToken }),
    );
  },
);

/**
 * Runs on app start. Reads the Keychain session, checks it with /auth/me,
 * refreshes an expired token, and keeps the user signed in when offline.
 */
export const restoreSession = createAppAsyncThunk(
  'auth/restoreSession',
  async (_, { dispatch }) => {
    const stored = await loadSession().catch(() => null);
    if (!stored) {
      dispatch(sessionEnded());
      return;
    }

    const start = (session: Session) => {
      dispatch(
        sessionStarted({ user: session.user, accessToken: session.accessToken }),
      );
    };

    const me = await dispatch(
      authApi.endpoints.getCurrentUser.initiate(stored.accessToken, {
        subscribe: false,
        forceRefetch: true,
      }),
    );

    if (me.data) {
      const session = { ...stored, user: toAuthUser(me.data) };
      await saveSession(session).catch(() => undefined);
      start(session);
      return;
    }

    if (isUnauthorized(me.error)) {
      try {
        const tokens = await dispatch(
          authApi.endpoints.refreshSession.initiate(stored.refreshToken),
        ).unwrap();
        const session = { ...stored, ...tokens };
        await saveSession(session);
        start(session);
      } catch {
        await clearSession().catch(() => undefined);
        dispatch(sessionEnded());
      }
      return;
    }

    // Network or server error: trust the stored session so the app opens offline.
    start(stored);
  },
);

/** Clears the Keychain session and any cached auth data. */
export const signOut = createAppAsyncThunk(
  'auth/signOut',
  async (_, { dispatch }) => {
    await clearSession().catch(() => undefined);
    dispatch(sessionEnded());
    dispatch(authApi.util.resetApiState());
  },
);
