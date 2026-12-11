import { getErrorMessage, isNetworkError, isUnauthorized } from '../errorMessage';

describe('getErrorMessage', () => {
  it('explains network failures', () => {
    expect(getErrorMessage({ status: 'FETCH_ERROR', error: 'TypeError' })).toMatch(
      /internet connection/,
    );
    expect(getErrorMessage({ status: 'TIMEOUT_ERROR', error: 'timeout' })).toMatch(/too long/);
  });

  it('uses the API message when there is one (e.g. DummyJSON)', () => {
    expect(getErrorMessage({ status: 400, data: { message: 'Invalid credentials' } })).toBe(
      'Invalid credentials',
    );
  });

  it('describes server errors and falls back otherwise', () => {
    expect(getErrorMessage({ status: 503, data: null })).toMatch(/server is having trouble/);
    expect(getErrorMessage({ status: 418, data: null }, 'Fallback')).toBe('Fallback');
    expect(getErrorMessage(undefined, 'Fallback')).toBe('Fallback');
  });

  it('handles GraphQL custom errors and thrown Errors', () => {
    expect(getErrorMessage({ status: 'CUSTOM_ERROR', error: 'Bad query' })).toBe('Bad query');
    expect(getErrorMessage(new Error('Kaboom'))).toBe('Kaboom');
  });
});

describe('error predicates', () => {
  it('detects unauthorised and network errors', () => {
    expect(isUnauthorized({ status: 401, data: {} })).toBe(true);
    expect(isUnauthorized({ status: 500, data: {} })).toBe(false);
    expect(isNetworkError({ status: 'FETCH_ERROR', error: 'x' })).toBe(true);
    expect(isNetworkError(new Error('x'))).toBe(false);
  });
});
