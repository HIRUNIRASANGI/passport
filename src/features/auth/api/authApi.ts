import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { env } from '../../../config/env';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  TokenPair,
} from '../types';

/** DummyJSON authentication endpoints (https://dummyjson.com/docs/auth). */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: env.authBaseUrl, timeout: 15000 }),
  endpoints: build => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...credentials, expiresInMins: env.tokenLifetimeMins },
      }),
    }),
    register: build.mutation<RegisterResponse, RegisterRequest>({
      query: user => ({ url: '/users/add', method: 'POST', body: user }),
    }),
    /** Validates a stored token and returns the up-to-date profile. */
    getCurrentUser: build.query<AuthUser, string>({
      query: accessToken => ({
        url: '/auth/me',
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    }),
    refreshSession: build.mutation<TokenPair, string>({
      query: refreshToken => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: env.tokenLifetimeMins },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
