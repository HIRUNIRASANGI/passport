import { z } from 'zod';

const NAME_PATTERN = /^[\p{L}][\p{L} '-]*$/u;
const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;

const requiredText = (field: string) =>
  z.string().trim().min(1, `${field} is required`);

export const loginSchema = z.object({
  username: requiredText('Username')
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be 30 characters or fewer'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

const nameField = (field: string) =>
  requiredText(field)
    .min(2, `${field} must be at least 2 characters`)
    .max(40, `${field} must be 40 characters or fewer`)
    .regex(NAME_PATTERN, `${field} can only contain letters, spaces, ' and -`);

export const registerSchema = z
  .object({
    firstName: nameField('First name'),
    lastName: nameField('Last name'),
    username: requiredText('Username')
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be 20 characters or fewer')
      .regex(
        USERNAME_PATTERN,
        'Username can only contain letters, numbers, dots and underscores',
      ),
    email: requiredText('Email').pipe(z.email('Enter a valid email address')),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/\d/, 'Password must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(values => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
