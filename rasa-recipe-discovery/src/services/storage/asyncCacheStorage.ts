import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  CachedRecipeList,
  FavouriteRecipe,
  RecipeDetail,
  RecipeSummary,
  User,
} from '../../types';
import { ASYNC_STORAGE_KEYS } from '../../utils/storageKeys';

const MAX_CACHED_RECIPE_DETAILS = 30;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const safeParseJson = (raw: string | null): unknown => {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
};

const isUserProfile = (value: unknown): value is User =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.username === 'string' &&
  typeof value.email === 'string' &&
  typeof value.firstName === 'string' &&
  typeof value.lastName === 'string';

const isRecipeSummary = (value: unknown): value is RecipeSummary =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.title === 'string' &&
  typeof value.thumbnailUrl === 'string' &&
  Array.isArray(value.tags);

const isRecipeDetail = (value: unknown): value is RecipeDetail => {
  if (!isRecipeSummary(value) || !isRecord(value)) {
    return false;
  }
  const record: Record<string, unknown> = value;
  return (
    typeof record.instructions === 'string' &&
    Array.isArray(record.steps) &&
    Array.isArray(record.ingredients) &&
    typeof record.cachedAt === 'string'
  );
};

const isFavouriteRecipe = (value: unknown): value is FavouriteRecipe => {
  if (!isRecipeDetail(value) || !isRecord(value)) {
    return false;
  }
  const record: Record<string, unknown> = value;
  return typeof record.savedAt === 'string';
};

/**
 * Persistent AsyncStorage wrapper for NON-SENSITIVE offline data:
 * - Non-sensitive user display profile (for offline cold-start only; never tokens)
 * - Last successfully fetched recipe list
 * - Recently opened full recipe details (LRU-bounded to 30 recipes)
 * - Saved favourite recipes (persisted independently of the recipe cache)
 */
export const asyncCacheStorage = {
  // --- Non-sensitive user display profile ---
  async saveUserProfile(user: User): Promise<void> {
    await AsyncStorage.setItem(
      ASYNC_STORAGE_KEYS.cachedUserProfile,
      JSON.stringify(user),
    );
  },

  async getUserProfile(): Promise<User | null> {
    try {
      const parsed = safeParseJson(
        await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.cachedUserProfile),
      );
      return isUserProfile(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },

  async clearUserProfile(): Promise<void> {
    await AsyncStorage.removeItem(ASYNC_STORAGE_KEYS.cachedUserProfile);
  },

  // --- Last successfully loaded recipe list ---
  async saveRecipeList(items: readonly RecipeSummary[]): Promise<CachedRecipeList> {
    const payload: CachedRecipeList = {
      items,
      cachedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      ASYNC_STORAGE_KEYS.cachedRecipeList,
      JSON.stringify(payload),
    );
    return payload;
  },

  async getRecipeList(): Promise<CachedRecipeList | null> {
    try {
      const parsed = safeParseJson(
        await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.cachedRecipeList),
      );
      if (
        !isRecord(parsed) ||
        !Array.isArray(parsed.items) ||
        typeof parsed.cachedAt !== 'string'
      ) {
        return null;
      }

      const validItems = parsed.items.filter(isRecipeSummary);
      return {
        items: validItems,
        cachedAt: parsed.cachedAt,
      };
    } catch {
      return null;
    }
  },

  // --- Opened recipe details cache (LRU-bounded) ---
  async getRecipeDetailsMap(): Promise<Record<string, RecipeDetail>> {
    try {
      const parsed = safeParseJson(
        await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.cachedRecipeDetails),
      );
      if (!isRecord(parsed)) {
        return {};
      }

      const validMap: Record<string, RecipeDetail> = {};
      for (const [id, entry] of Object.entries(parsed)) {
        if (isRecipeDetail(entry)) {
          validMap[id] = entry;
        }
      }
      return validMap;
    } catch {
      return {};
    }
  },

  async saveRecipeDetailsBatch(
    details: readonly RecipeDetail[],
  ): Promise<Record<string, RecipeDetail>> {
    const existing = await this.getRecipeDetailsMap();
    const merged: Record<string, RecipeDetail> = { ...existing };

    for (const detail of details) {
      merged[detail.id] = detail;
    }

    // Keep the most recently cached recipes within the bounded limit.
    const sortedEntries = Object.entries(merged)
      .sort(([, a], [, b]) => b.cachedAt.localeCompare(a.cachedAt))
      .slice(0, MAX_CACHED_RECIPE_DETAILS);

    const bounded = Object.fromEntries(sortedEntries);
    await AsyncStorage.setItem(
      ASYNC_STORAGE_KEYS.cachedRecipeDetails,
      JSON.stringify(bounded),
    );
    return bounded;
  },

  async saveRecipeDetail(detail: RecipeDetail): Promise<void> {
    await this.saveRecipeDetailsBatch([detail]);
  },

  // --- Saved favourites (independent of recipe cache) ---
  async getFavouritesMap(): Promise<Record<string, FavouriteRecipe>> {
    try {
      const parsed = safeParseJson(
        await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.favouriteRecipes),
      );
      if (!isRecord(parsed)) {
        return {};
      }

      const validMap: Record<string, FavouriteRecipe> = {};
      for (const [id, entry] of Object.entries(parsed)) {
        if (isFavouriteRecipe(entry)) {
          validMap[id] = entry;
        }
      }
      return validMap;
    } catch {
      return {};
    }
  },

  async saveFavouritesMap(
    favourites: Record<string, FavouriteRecipe>,
  ): Promise<void> {
    await AsyncStorage.setItem(
      ASYNC_STORAGE_KEYS.favouriteRecipes,
      JSON.stringify(favourites),
    );
  },
} as const;
