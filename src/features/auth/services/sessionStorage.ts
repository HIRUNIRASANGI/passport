import * as Keychain from 'react-native-keychain';
import type { AuthUser, Session } from '../types';

/**
 * Stores the session (access and refresh tokens plus the profile) in the iOS
 * Keychain / Android Keystore. Tokens never go into AsyncStorage or MMKV.
 */
const SERVICE = 'com.passport.session';

const isAuthUser = (value: unknown): value is AuthUser => {
  const user = value as Partial<AuthUser> | null;
  return (
    !!user &&
    typeof user.id === 'number' &&
    typeof user.username === 'string' &&
    typeof user.firstName === 'string' &&
    typeof user.lastName === 'string'
  );
};

export const isSession = (value: unknown): value is Session => {
  const session = value as Partial<Session> | null;
  return (
    !!session &&
    typeof session.accessToken === 'string' &&
    typeof session.refreshToken === 'string' &&
    isAuthUser(session.user)
  );
};

export async function saveSession(session: Session): Promise<void> {
  const result = await Keychain.setGenericPassword(
    session.user.username,
    JSON.stringify(session),
    {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );
  if (!result) {
    throw new Error('Unable to store the session securely.');
  }
}

export async function loadSession(): Promise<Session | null> {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  if (!credentials) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(credentials.password);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
