import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavouritesState } from '../features/favourites/favouritesSlice';
import type { NotesState } from '../features/notes/notesSlice';
import type { SettingsState } from '../features/settings/settingsSlice';

/**
 * App data (not secrets) that survives restarts. Tokens never go here:
 * they live in the Keychain/Keystore (see features/auth/services/sessionStorage).
 */
export type PersistedState = {
  settings: SettingsState;
  favourites: FavouritesState;
  notes: NotesState;
};

export type PersistedKey = keyof PersistedState;

export const PERSISTED_KEYS: readonly PersistedKey[] = ['settings', 'favourites', 'notes'];

export const storageKey = (key: PersistedKey): string => `passport/${key}/v1`;

/** Parses stored JSON. Returns undefined instead of throwing on bad data. */
export function parseStoredJson(raw: string | null | undefined): unknown {
  if (!raw) {
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export async function loadPersistedState(): Promise<Partial<PersistedState>> {
  const entries = await AsyncStorage.multiGet(PERSISTED_KEYS.map(storageKey));
  const state: Record<string, unknown> = {};
  PERSISTED_KEYS.forEach((key, index) => {
    const value = parseStoredJson(entries[index]?.[1]);
    if (value !== undefined) {
      state[key] = value;
    }
  });
  // Each slice checks the shape itself when it handles `appHydrated`.
  return state as Partial<PersistedState>;
}

export function savePersistedSlice<K extends PersistedKey>(
  key: K,
  value: PersistedState[K],
): Promise<void> {
  return AsyncStorage.setItem(storageKey(key), JSON.stringify(value));
}
