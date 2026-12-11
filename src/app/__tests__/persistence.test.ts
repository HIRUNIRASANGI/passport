import AsyncStorage from '@react-native-async-storage/async-storage';
import { favouriteAdded } from '../../features/favourites/favouritesSlice';
import { themeModeChanged } from '../../features/settings/settingsSlice';
import { appHydrated } from '../actions';
import { loadPersistedState, parseStoredJson, storageKey } from '../persistence';
import { setupStore } from '../store';

const flushListeners = () => new Promise<void>(resolve => setTimeout(() => resolve(), 0));

const lk = {
  code: 'LK',
  name: 'Sri Lanka',
  capital: 'Colombo',
  emoji: '🇱🇰',
  currency: 'LKR',
  continent: { code: 'AS', name: 'Asia' },
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('state persistence', () => {
  it('writes changed slices to AsyncStorage and reads them back', async () => {
    const store = setupStore();
    store.dispatch(favouriteAdded(lk));
    store.dispatch(themeModeChanged('dark'));
    await flushListeners();

    const restored = await loadPersistedState();
    expect(restored.favourites?.codes).toEqual(['LK']);
    expect(restored.settings?.themeMode).toBe('dark');
  });

  it('restores everything into a fresh store, as after an app restart', async () => {
    const first = setupStore();
    first.dispatch(favouriteAdded(lk));
    await flushListeners();

    const second = setupStore();
    second.dispatch(appHydrated(await loadPersistedState()));
    expect(second.getState().favourites.codes).toEqual(['LK']);
  });

  it('does not write back to storage while hydrating', async () => {
    const store = setupStore();
    store.dispatch(appHydrated({ settings: { themeMode: 'light' } }));
    await flushListeners();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('ignores corrupt stored data instead of crashing', async () => {
    await AsyncStorage.setItem(storageKey('favourites'), '{not json');
    await AsyncStorage.setItem(storageKey('settings'), JSON.stringify({ themeMode: 'neon' }));

    const store = setupStore();
    store.dispatch(appHydrated(await loadPersistedState()));

    expect(store.getState().favourites.codes).toEqual([]);
    expect(store.getState().settings.themeMode).toBe('system');
  });

  it('parseStoredJson returns undefined for empty or invalid input', () => {
    expect(parseStoredJson(null)).toBeUndefined();
    expect(parseStoredJson('')).toBeUndefined();
    expect(parseStoredJson('{oops')).toBeUndefined();
    expect(parseStoredJson('{"a":1}')).toEqual({ a: 1 });
  });
});
