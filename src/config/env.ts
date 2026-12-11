/** External endpoints. None of these need an API key. */
export const env = {
  /** DummyJSON: authentication only (login, register, current user). */
  authBaseUrl: 'https://dummyjson.com',
  /** Countries GraphQL API (trevorblades), see README for why not REST Countries. */
  countriesGraphqlUrl: 'https://countries.trevorblades.com/',
  /** Flag images by ISO 3166-1 alpha-2 code. */
  flagCdnBaseUrl: 'https://flagcdn.com',
  /** How long a DummyJSON access token lives, in minutes. */
  tokenLifetimeMins: 60,
} as const;
