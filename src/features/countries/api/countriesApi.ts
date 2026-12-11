import { createApi } from '@reduxjs/toolkit/query/react';
import { env } from '../../../config/env';
import { graphqlBaseQuery } from '../../../services/api/graphqlBaseQuery';
import type { CountryDetails, CountrySummary } from '../types';
import { sortByName } from '../utils/countryUtils';

const COUNTRY_SUMMARY_FIELDS = `
  code
  name
  capital
  emoji
  currency
  continent { code name }
`;

const COUNTRIES_QUERY = `
  query Countries {
    countries { ${COUNTRY_SUMMARY_FIELDS} }
  }
`;

const COUNTRY_QUERY = `
  query Country($code: ID!) {
    country(code: $code) {
      ${COUNTRY_SUMMARY_FIELDS}
      native
      phone
      currencies
      languages { code name native }
      states { code name }
    }
  }
`;

/** Countries GraphQL API (https://countries.trevorblades.com), no key needed. */
export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: graphqlBaseQuery({ url: env.countriesGraphqlUrl }),
  // Country data hardly ever changes; keep it cached for 10 minutes after the last use.
  keepUnusedDataFor: 600,
  endpoints: build => ({
    getCountries: build.query<CountrySummary[], void>({
      query: () => ({ document: COUNTRIES_QUERY }),
      transformResponse: (response: { countries: CountrySummary[] }) =>
        sortByName(response.countries),
    }),
    getCountry: build.query<CountryDetails, string>({
      async queryFn(code, _api, _extraOptions, baseQuery) {
        const result = await baseQuery({
          document: COUNTRY_QUERY,
          variables: { code: code.toUpperCase() },
        });
        if (result.error) {
          return { error: result.error };
        }
        const country = (result.data as { country: CountryDetails | null })
          .country;
        if (!country) {
          return {
            error: {
              status: 404,
              data: { message: `We couldn't find a country with code "${code}".` },
            },
          };
        }
        return { data: country };
      },
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryQuery } = countriesApi;
