/**
 * Authentication domain and DummyJSON API types.
 *
 * Security rule: `AuthTokens` must ONLY be persisted in Expo SecureStore —
 * never in AsyncStorage.
 */

export interface User {
  readonly id: number;
  readonly username: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly image?: string;
}

export interface AuthTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface LoginCredentials {
  readonly username: string;
  readonly password: string;
}

export interface RegisterPayload {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly username: string;
  readonly password: string;
}

/** Normalized response returned by `POST https://dummyjson.com/auth/login`. */
export interface DummyJsonAuthResponse {
  readonly user: User;
  readonly tokens: AuthTokens;
}

/** Normalized response returned by `POST https://dummyjson.com/auth/refresh`. */
export interface DummyJsonRefreshResponse {
  readonly accessToken: string;
  readonly refreshToken: string;
}

/**
 * Normalized response returned by `POST https://dummyjson.com/users/add`.
 * Note: DummyJSON simulates user creation and does not persist credentials
 * for subsequent `/auth/login` calls.
 */
export interface DummyJsonRegisterResponse {
  readonly id: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly username: string;
}
