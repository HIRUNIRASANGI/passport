import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query';

export type GraphqlRequest = {
  document: string;
  variables?: Record<string, unknown>;
};

type GraphqlResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

/**
 * RTK Query base query for GraphQL. Sends { query, variables } with
 * fetchBaseQuery and turns GraphQL `errors` into RTK Query errors, so screens
 * handle REST and GraphQL failures the same way.
 */
export const graphqlBaseQuery = ({
  url,
  timeout = 15000,
}: {
  url: string;
  timeout?: number;
}): BaseQueryFn<GraphqlRequest, unknown, FetchBaseQueryError> => {
  const rawBaseQuery = fetchBaseQuery({ baseUrl: url, timeout });

  return async ({ document, variables }, api, extraOptions) => {
    const result = await rawBaseQuery(
      { url: '', method: 'POST', body: { query: document, variables } },
      api,
      extraOptions,
    );
    if (result.error) {
      return { error: result.error };
    }
    const payload = result.data as GraphqlResponse<unknown>;
    if (payload.errors?.length) {
      return {
        error: {
          status: 'CUSTOM_ERROR',
          error: payload.errors.map(e => e.message).join('\n'),
          data: payload.errors,
        },
      };
    }
    return { data: payload.data };
  };
};
