import { z } from 'zod';

/**
 * Reusable Zod validation schemas for Rasa authentication forms.
 * Messages are written for direct display in `AppInput` validation slots.
 */

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Username is required.'),
  password: z
    .string()
    .min(1, 'Password is required.'),
});

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'First name is required.'),
    lastName: z
      .string()
      .trim()
      .min(1, 'Last name is required.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/\d/, 'Password must include at least one number.'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const resetPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Please enter a valid email address.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
