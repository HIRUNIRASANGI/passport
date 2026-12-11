import * as Keychain from 'react-native-keychain';
import { setupStore as createStore } from '../../../app/store';
import { authApi } from '../api/authApi';
import { restoreSession, signIn, signOut } from '../authThunks';
import { loadSession, saveSession } from '../services/sessionStorage';
import type { LoginResponse, Session } from '../types';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

const loginResponse: LoginResponse = {
  ...emily,
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
};

const storedSession: Session = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  user: emily,
};

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let fetchMock: jest.SpyInstance;
const stores: ReturnType<typeof createStore>[] = [];

/** A fresh store per test; tracked so its RTK Query timers are cleared afterwards. */
const setupStore = () => {
  const store = createStore();
  stores.push(store);
  return store;
};

beforeEach(async () => {
  await Keychain.resetGenericPassword();
  jest.clearAllMocks();
  fetchMock = jest.spyOn(globalThis, 'fetch');
});

afterEach(async () => {
  fetchMock.mockRestore();
  // resetApiState also cancels RTK Query's cache-removal timers.
  stores.splice(0).forEach(store => store.dispatch(authApi.util.resetApiState()));
  // RTK's auto-batch enhancer schedules through requestAnimationFrame, which the
  // RN Jest preset mocks with setTimeout; let those callbacks run before teardown.
  await new Promise<void>(resolve => setTimeout(() => resolve(), 50));
});

describe('signIn', () => {
  it('stores the session in the Keychain and signs the user in', async () => {
    const store = setupStore();
    await store.dispatch(signIn(loginResponse)).unwrap();

    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'emilys',
      expect.any(String),
      expect.objectContaining({ service: 'com.passport.session' }),
    );
    expect(await loadSession()).toEqual(storedSession);
    expect(store.getState().auth).toMatchObject({ status: 'signedIn', accessToken: 'access-1' });
    expect(store.getState().auth.user?.firstName).toBe('Emily');
  });
});

describe('restoreSession', () => {
  it('signs out when nothing is stored', async () => {
    const store = setupStore();
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('signedOut');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('checks the stored token with /auth/me and refreshes the profile', async () => {
    await saveSession(storedSession);
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { ...emily, firstName: 'Em' }));

    const store = setupStore();
    await store.dispatch(restoreSession());

    expect(store.getState().auth.status).toBe('signedIn');
    expect(store.getState().auth.user?.firstName).toBe('Em');
  });

  it('refreshes an expired token and saves the new pair', async () => {
    await saveSession(storedSession);
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Token Expired!' }))
      .mockResolvedValueOnce(
        jsonResponse(200, { accessToken: 'access-2', refreshToken: 'refresh-2' }),
      );

    const store = setupStore();
    await store.dispatch(restoreSession());

    expect(store.getState().auth.accessToken).toBe('access-2');
    expect((await loadSession())?.refreshToken).toBe('refresh-2');
  });

  it('clears the session when the refresh token is rejected too', async () => {
    await saveSession(storedSession);
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Token Expired!' }))
      .mockResolvedValueOnce(jsonResponse(403, { message: 'Invalid refresh token' }));

    const store = setupStore();
    await store.dispatch(restoreSession());

    expect(store.getState().auth.status).toBe('signedOut');
    expect(await loadSession()).toBeNull();
  });

  it('keeps the user signed in when offline', async () => {
    await saveSession(storedSession);
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    const store = setupStore();
    await store.dispatch(restoreSession());

    expect(store.getState().auth.status).toBe('signedIn');
    expect(store.getState().auth.user?.username).toBe('emilys');
  });
});

describe('signOut', () => {
  it('clears the Keychain and the auth state', async () => {
    const store = setupStore();
    await store.dispatch(signIn(loginResponse));
    await store.dispatch(signOut());

    expect(Keychain.resetGenericPassword).toHaveBeenCalled();
    expect(await loadSession()).toBeNull();
    expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null, accessToken: null });
  });
});
