import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from './types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

export type AuthState = {
  status: AuthStatus;
  user: AuthUser | null;
  /** Kept in memory only; the stored copy is in the Keychain. */
  accessToken: string | null;
};

export const initialAuthState: AuthState = {
  status: 'restoring',
  user: null,
  accessToken: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    sessionStarted(
      state,
      action: PayloadAction<{ user: AuthUser; accessToken: string }>,
    ) {
      state.status = 'signedIn';
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    sessionEnded(state) {
      state.status = 'signedOut';
      state.user = null;
      state.accessToken = null;
    },
  },
  selectors: {
    selectAuthStatus: state => state.status,
    selectCurrentUser: state => state.user,
    selectFirstName: state => state.user?.firstName ?? 'Traveller',
    selectFullName: state =>
      state.user ? `${state.user.firstName} ${state.user.lastName}`.trim() : '',
  },
});

export const { sessionStarted, sessionEnded } = authSlice.actions;
export const {
  selectAuthStatus,
  selectCurrentUser,
  selectFirstName,
  selectFullName,
} = authSlice.selectors;
export default authSlice.reducer;
