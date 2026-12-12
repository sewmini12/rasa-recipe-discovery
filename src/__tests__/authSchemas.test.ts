import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../features/auth/authSchemas';

describe('Authentication Zod validation schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid login credentials', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: 'validPassword1',
      });
      expect(result.success).toBe(true);
    });

    it('rejects empty or whitespace-only username', () => {
      const empty = loginSchema.safeParse({
        username: '',
        password: 'validPassword1',
      });
      const whitespace = loginSchema.safeParse({
        username: '   ',
        password: 'validPassword1',
      });

      expect(empty.success).toBe(false);
      expect(whitespace.success).toBe(false);
      if (!empty.success) {
        expect(empty.error.issues[0]?.message).toBe('Username is required.');
      }
    });

    it('rejects empty password', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: '',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Password is required.');
      }
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Maya',
      lastName: 'Chen',
      email: 'maya.chen@example.com',
      username: 'mayachen',
      password: 'Password1',
      confirmPassword: 'Password1',
    };

    it('accepts valid registration input', () => {
      const result = registerSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects an invalid email address', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(
          result.error.issues.some(
            (issue) =>
              issue.path[0] === 'email' &&
              issue.message === 'Please enter a valid email address.',
          ),
        ).toBe(true);
      }
    });

    it('rejects passwords shorter than 8 characters', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        password: 'Pass1',
        confirmPassword: 'Pass1',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(
          result.error.issues.some(
            (issue) =>
              issue.path[0] === 'password' &&
              issue.message === 'Password must be at least 8 characters.',
          ),
        ).toBe(true);
      }
    });

    it('rejects passwords without at least one number', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        password: 'PasswordOnly',
        confirmPassword: 'PasswordOnly',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(
          result.error.issues.some(
            (issue) =>
              issue.path[0] === 'password' &&
              issue.message === 'Password must include at least one number.',
          ),
        ).toBe(true);
      }
    });

    it('rejects mismatched password confirmation', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'Different1',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(
          result.error.issues.some(
            (issue) =>
              issue.path[0] === 'confirmPassword' &&
              issue.message === 'Passwords do not match.',
          ),
        ).toBe(true);
      }
    });

    it('rejects missing required fields', () => {
      const result = registerSchema.safeParse({
        firstName: '',
        lastName: '',
        email: '',
        username: 'ab',
        password: '',
        confirmPassword: '',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const failedFields = new Set(result.error.issues.map((i) => i.path[0]));
        expect(failedFields.has('firstName')).toBe(true);
        expect(failedFields.has('lastName')).toBe(true);
        expect(failedFields.has('email')).toBe(true);
        expect(failedFields.has('username')).toBe(true);
        expect(failedFields.has('password')).toBe(true);
      }
    });
  });

  describe('resetPasswordSchema', () => {
    it('accepts a valid email address', () => {
      expect(
        resetPasswordSchema.safeParse({ email: 'maya@example.com' }).success,
      ).toBe(true);
    });

    it('rejects an invalid email address', () => {
      expect(
        resetPasswordSchema.safeParse({ email: 'invalid-email' }).success,
      ).toBe(false);
    });
  });
});
