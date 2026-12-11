export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

/** What we keep in the Keychain/Keystore. */
export type Session = TokenPair & { user: AuthUser };

export type LoginRequest = {
  username: string;
  password: string;
};

/** DummyJSON POST /auth/login response. */
export type LoginResponse = AuthUser & TokenPair;

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

/** DummyJSON POST /users/add response (simulated, not stored server-side). */
export type RegisterResponse = {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
};
