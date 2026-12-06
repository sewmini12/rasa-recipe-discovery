import { createAsyncThunk } from '@reduxjs/toolkit';
import { authApi, getErrorMessage, isApiError } from '../../api';
import {
  asyncCacheStorage,
  networkMonitor,
  secureAuthStorage,
} from '../../services';
import type {
  DummyJsonRegisterResponse,
  LoginCredentials,
  RegisterPayload,
  User,
} from '../../types';

/**
 * Authenticates via DummyJSON `POST /auth/login`.
 * Stores JWT tokens EXCLUSIVELY in Expo SecureStore and caches only the
 * non-sensitive user profile in AsyncStorage for offline cold-start display.
 */
export const loginUser = createAsyncThunk<
  User,
  LoginCredentials,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const { user, tokens } = await authApi.login(credentials);
    await secureAuthStorage.saveTokens(tokens);
    await asyncCacheStorage.saveUserProfile(user);
    return user;
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, 'Unable to log in. Check your credentials.'),
    );
  }
});

/**
 * Simulates user registration via DummyJSON `POST /users/add` (Option A).
 * Does NOT issue tokens or create a fake authenticated session.
 */
export const registerUser = createAsyncThunk<
  DummyJsonRegisterResponse,
  RegisterPayload,
  { rejectValue: string }
>('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    return await authApi.register(payload);
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, 'Unable to complete registration. Please try again.'),
    );
  }
});

/**
 * Restores an existing session on app startup using Expo SecureStore.
 * - No token in SecureStore -> unauthenticated (`null`).
 * - Offline with valid SecureStore token -> restores non-sensitive cached user profile.
 * - Online -> validates token via `GET /auth/me`; attempts `POST /auth/refresh` on 401.
 */
export const restoreSession = createAsyncThunk<
  User | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async () => {
  const tokens = await secureAuthStorage.getTokens();
  if (!tokens) {
    return null;
  }

  const network = await networkMonitor.getSnapshot();
  if (!network.isOnline) {
    return await asyncCacheStorage.getUserProfile();
  }

  try {
    const user = await authApi.getCurrentUser(tokens.accessToken);
    await asyncCacheStorage.saveUserProfile(user);
    return user;
  } catch (error: unknown) {
    if (isApiError(error) && error.code === 'UNAUTHORIZED') {
      try {
        const refreshed = await authApi.refreshSession(tokens.refreshToken);
        await secureAuthStorage.saveTokens(refreshed);
        const user = await authApi.getCurrentUser(refreshed.accessToken);
        await asyncCacheStorage.saveUserProfile(user);
        return user;
      } catch {
        await Promise.all([
          secureAuthStorage.clearTokens(),
          asyncCacheStorage.clearUserProfile(),
        ]);
        return null;
      }
    }

    // Preserve offline access if the validation call failed due to transient network loss.
    if (
      isApiError(error) &&
      (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT')
    ) {
      return await asyncCacheStorage.getUserProfile();
    }

    await Promise.all([
      secureAuthStorage.clearTokens(),
      asyncCacheStorage.clearUserProfile(),
    ]);
    return null;
  }
});

/**
 * Refreshes the active session tokens via `POST /auth/refresh` and updates SecureStore.
 */
export const refreshAuthSession = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>('auth/refreshAuthSession', async (_, { rejectWithValue }) => {
  try {
    const tokens = await secureAuthStorage.getTokens();
    if (!tokens) {
      return rejectWithValue('No active session to refresh.');
    }

    const refreshed = await authApi.refreshSession(tokens.refreshToken);
    await secureAuthStorage.saveTokens(refreshed);
    const user = await authApi.getCurrentUser(refreshed.accessToken);
    await asyncCacheStorage.saveUserProfile(user);
    return user;
  } catch (error: unknown) {
    await Promise.all([
      secureAuthStorage.clearTokens(),
      asyncCacheStorage.clearUserProfile(),
    ]);
    return rejectWithValue(
      getErrorMessage(error, 'Session expired. Please log in again.'),
    );
  }
});

/** Logs out the user and clears SecureStore tokens and cached user profile. */
export const logoutUser = createAsyncThunk<void, void>(
  'auth/logoutUser',
  async () => {
    await Promise.all([
      secureAuthStorage.clearTokens(),
      asyncCacheStorage.clearUserProfile(),
    ]);
  },
);
