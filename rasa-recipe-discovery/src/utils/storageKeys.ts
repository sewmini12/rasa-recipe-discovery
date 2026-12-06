/**
 * Centralized storage key constants.
 *
 * Security boundary:
 * - `SECURE_STORAGE_KEYS` are used exclusively with Expo SecureStore (sensitive tokens).
 * - `ASYNC_STORAGE_KEYS` are used exclusively with AsyncStorage (non-sensitive cache & favourites).
 */

/** Expo SecureStore keys (alphanumeric, dots, hyphens, underscores only per SecureStore rules). */
export const SECURE_STORAGE_KEYS = {
  accessToken: 'rasa_auth_access_token',
  refreshToken: 'rasa_auth_refresh_token',
} as const;

/** AsyncStorage keys for non-sensitive persistent data. NEVER store tokens here. */
export const ASYNC_STORAGE_KEYS = {
  cachedUserProfile: '@rasa/auth_user_profile',
  cachedRecipeList: '@rasa/cached_recipe_list',
  cachedRecipeDetails: '@rasa/cached_recipe_details',
  favouriteRecipes: '@rasa/favourite_recipes',
} as const;
