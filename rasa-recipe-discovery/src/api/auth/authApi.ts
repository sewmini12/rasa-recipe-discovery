import { z } from 'zod';
import type {
  DummyJsonAuthResponse,
  DummyJsonRefreshResponse,
  DummyJsonRegisterResponse,
  LoginCredentials,
  RegisterPayload,
  User,
} from '../../types';
import { ApiError } from '../client/apiError';
import { requestJson } from '../client/httpClient';

const DUMMY_JSON_BASE_URL = 'https://dummyjson.com';

const userResponseSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  image: z.string().optional(),
});

const loginResponseSchema = userResponseSchema.extend({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const refreshResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const registerResponseSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  username: z.string(),
});

/**
 * DummyJSON Authentication API client.
 *
 * Important API limitation (Option A — approved architecture decision):
 * `POST /users/add` simulates user registration and returns a created user
 * object, but DummyJSON does NOT persist newly registered users on its server.
 * Registered credentials therefore cannot subsequently authenticate via
 * `POST /auth/login`; real authentication uses DummyJSON demo credentials.
 */
export const authApi = {
  /** Authenticates against `POST /auth/login` and returns normalized user + JWT tokens. */
  async login(credentials: LoginCredentials): Promise<DummyJsonAuthResponse> {
    const data = await requestJson(`${DUMMY_JSON_BASE_URL}/auth/login`, {
      method: 'POST',
      body: {
        username: credentials.username.trim(),
        password: credentials.password,
        expiresInMins: 60,
      },
    });

    const parsed = loginResponseSchema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError(
        'INVALID_RESPONSE',
        'Unexpected login response format from authentication server.',
      );
    }

    const { accessToken, refreshToken, ...user } = parsed.data;
    return {
      user,
      tokens: { accessToken, refreshToken },
    };
  },

  /** Validates an existing access token via `GET /auth/me` and returns the user profile. */
  async getCurrentUser(accessToken: string): Promise<User> {
    const data = await requestJson(`${DUMMY_JSON_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const parsed = userResponseSchema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError(
        'INVALID_RESPONSE',
        'Unexpected user profile response from authentication server.',
      );
    }

    return parsed.data;
  },

  /** Refreshes an expired access token via `POST /auth/refresh`. */
  async refreshSession(
    refreshToken: string,
  ): Promise<DummyJsonRefreshResponse> {
    const data = await requestJson(`${DUMMY_JSON_BASE_URL}/auth/refresh`, {
      method: 'POST',
      body: {
        refreshToken,
        expiresInMins: 60,
      },
    });

    const parsed = refreshResponseSchema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError(
        'INVALID_RESPONSE',
        'Unexpected token refresh response from authentication server.',
      );
    }

    return parsed.data;
  },

  /**
   * Simulates user registration via `POST /users/add`.
   * Does NOT return authentication tokens and does NOT persist credentials on DummyJSON.
   */
  async register(
    payload: RegisterPayload,
  ): Promise<DummyJsonRegisterResponse> {
    const data = await requestJson(`${DUMMY_JSON_BASE_URL}/users/add`, {
      method: 'POST',
      body: {
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        username: payload.username.trim(),
        password: payload.password,
      },
    });

    const parsed = registerResponseSchema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError(
        'INVALID_RESPONSE',
        'Unexpected registration response from server.',
      );
    }

    return parsed.data;
  },
} as const;
