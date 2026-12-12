import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '../../types';
import { SECURE_STORAGE_KEYS } from '../../utils/storageKeys';

/**
 * Secure authentication token storage backed exclusively by Expo SecureStore.
 *
 * Security invariant: Authentication tokens (`accessToken`, `refreshToken`)
 * must NEVER be written to AsyncStorage.
 */
export const secureAuthStorage = {
  /** Persists both access and refresh tokens securely on the device keychain/keystore. */
  async saveTokens(tokens: AuthTokens): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(
        SECURE_STORAGE_KEYS.accessToken,
        tokens.accessToken,
      ),
      SecureStore.setItemAsync(
        SECURE_STORAGE_KEYS.refreshToken,
        tokens.refreshToken,
      ),
    ]);
  },

  /** Reads stored authentication tokens, returning `null` if unavailable or incomplete. */
  async getTokens(): Promise<AuthTokens | null> {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        SecureStore.getItemAsync(SECURE_STORAGE_KEYS.accessToken),
        SecureStore.getItemAsync(SECURE_STORAGE_KEYS.refreshToken),
      ]);

      if (!accessToken || !refreshToken) {
        return null;
      }

      return { accessToken, refreshToken };
    } catch {
      return null;
    }
  },

  /** Convenience reader for the current access token only. */
  async getAccessToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(SECURE_STORAGE_KEYS.accessToken);
    } catch {
      return null;
    }
  },

  /** Removes all stored authentication tokens on logout or session invalidation. */
  async clearTokens(): Promise<void> {
    await Promise.allSettled([
      SecureStore.deleteItemAsync(SECURE_STORAGE_KEYS.accessToken),
      SecureStore.deleteItemAsync(SECURE_STORAGE_KEYS.refreshToken),
    ]);
  },
} as const;
