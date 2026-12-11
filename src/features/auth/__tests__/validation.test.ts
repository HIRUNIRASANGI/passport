import { loginSchema, registerSchema } from '../validation';

const firstError = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) =>
  result.error?.issues.find(issue => issue.path[0] === field)?.message;

describe('loginSchema', () => {
  it('accepts valid credentials and trims the username', () => {
    const result = loginSchema.safeParse({ username: '  emilys ', password: 'emilyspass' });
    expect(result.success).toBe(true);
    expect(result.data?.username).toBe('emilys');
  });

  it('requires a username and password with clear messages', () => {
    const result = loginSchema.safeParse({ username: '   ', password: '' });
    expect(result.success).toBe(false);
    expect(firstError(result, 'username')).toBe('Username is required');
    expect(firstError(result, 'password')).toBe('Password is required');
  });

  it('rejects a password shorter than 6 characters', () => {
    const result = loginSchema.safeParse({ username: 'emilys', password: '123' });
    expect(firstError(result, 'password')).toBe('Password must be at least 6 characters');
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Hiruni',
    lastName: 'Perera',
    username: 'hiruni_p',
    email: 'hiruni@example.com',
    password: 'travel2026',
    confirmPassword: 'travel2026',
  };

  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('accepts names with accents, spaces, apostrophes and hyphens', () => {
    const result = registerSchema.safeParse({ ...valid, firstName: 'Zoë-Anne', lastName: "D'Silva" });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid email address', () => {
    const result = registerSchema.safeParse({ ...valid, email: 'not-an-email' });
    expect(firstError(result, 'email')).toBe('Enter a valid email address');
  });

  it('requires the password to contain a letter and a number', () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: 'abcdefgh',
      confirmPassword: 'abcdefgh',
    });
    expect(firstError(result, 'password')).toBe('Password must contain at least one number');
  });

  it('reports mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'different1' });
    expect(result.success).toBe(false);
    expect(firstError(result, 'confirmPassword')).toBe('Passwords do not match');
  });

  it('rejects usernames with spaces or symbols', () => {
    const result = registerSchema.safeParse({ ...valid, username: 'bad name!' });
    expect(firstError(result, 'username')).toBe(
      'Username can only contain letters, numbers, dots and underscores',
    );
  });
});
