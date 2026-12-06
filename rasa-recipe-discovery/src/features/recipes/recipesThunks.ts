import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage, mealDbApi } from '../../api';
import { asyncCacheStorage } from '../../services';
import type { RootState } from '../../store';
import type {
  CachedRecipeList,
  RecipeArea,
  RecipeCategory,
  RecipeDetail,
  RecipeSummary,
} from '../../types';

export interface HydratedRecipeCachePayload {
  readonly list: CachedRecipeList | null;
  readonly detailsById: Record<string, RecipeDetail>;
}

export interface DiscoverRecipesResult {
  readonly summaries: readonly RecipeSummary[];
  readonly detailsById: Record<string, RecipeDetail>;
  readonly syncedAt: string;
}

export interface SearchRecipesResult {
  readonly query: string;
  readonly summaries: readonly RecipeSummary[];
  readonly detailsById: Record<string, RecipeDetail>;
}

export interface FilterRecipesResult {
  readonly mode: 'category' | 'area';
  readonly value: string;
  readonly summaries: readonly RecipeSummary[];
}

export interface TaxonomyResult {
  readonly categories: readonly RecipeCategory[];
  readonly areas: readonly RecipeArea[];
}

/** Hydrates the last cached recipe list and opened recipe details from AsyncStorage on startup. */
export const hydrateRecipeCache = createAsyncThunk<HydratedRecipeCachePayload>(
  'recipes/hydrateRecipeCache',
  async () => {
    const [list, detailsById] = await Promise.all([
      asyncCacheStorage.getRecipeList(),
      asyncCacheStorage.getRecipeDetailsMap(),
    ]);
    return { list, detailsById };
  },
);

/**
 * Fetches Discover recipes from TheMealDB and updates AsyncStorage caches.
 * Guards against duplicate concurrent requests via `condition`.
 * On failure, existing cached data is preserved by `recipesSlice`.
 */
export const loadDiscoverRecipes = createAsyncThunk<
  DiscoverRecipesResult,
  { silent?: boolean; force?: boolean } | undefined,
  { state: RootState; rejectValue: string }
>(
  'recipes/loadDiscoverRecipes',
  async (_, { rejectWithValue }) => {
    try {
      const { summaries, details } = await mealDbApi.fetchDiscoverMeals();
      const [cachedList, detailsById] = await Promise.all([
        asyncCacheStorage.saveRecipeList(summaries),
        asyncCacheStorage.saveRecipeDetailsBatch(details),
      ]);
      return {
        summaries,
        detailsById,
        syncedAt: cachedList.cachedAt,
      };
    } catch (error: unknown) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load recipes right now.'),
      );
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) {
        return true;
      }
      return getState().recipes.discoverStatus !== 'loading';
    },
  },
);

/** Searches recipes by keyword via TheMealDB and caches returned detail objects. */
export const searchRecipes = createAsyncThunk<
  SearchRecipesResult,
  string,
  { rejectValue: string }
>('recipes/searchRecipes', async (query, { rejectWithValue }) => {
  const trimmed = query.trim();
  if (!trimmed) {
    return { query: '', summaries: [], detailsById: {} };
  }

  try {
    const { summaries, details } = await mealDbApi.searchMeals(trimmed);
    const detailsById =
      details.length > 0
        ? await asyncCacheStorage.saveRecipeDetailsBatch(details)
        : await asyncCacheStorage.getRecipeDetailsMap();

    return { query: trimmed, summaries, detailsById };
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, 'Search requires an internet connection.'),
    );
  }
});

/** Filters recipes by category via TheMealDB. */
export const filterRecipesByCategory = createAsyncThunk<
  FilterRecipesResult,
  string,
  { rejectValue: string }
>('recipes/filterRecipesByCategory', async (category, { rejectWithValue }) => {
  try {
    const summaries = await mealDbApi.filterByCategory(category);
    return { mode: 'category', value: category.trim(), summaries };
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, 'Unable to filter recipes by category.'),
    );
  }
});

/** Filters recipes by cuisine/area via TheMealDB. */
export const filterRecipesByArea = createAsyncThunk<
  FilterRecipesResult,
  string,
  { rejectValue: string }
>('recipes/filterRecipesByArea', async (area, { rejectWithValue }) => {
  try {
    const summaries = await mealDbApi.filterByArea(area);
    return { mode: 'area', value: area.trim(), summaries };
  } catch (error: unknown) {
    return rejectWithValue(
      getErrorMessage(error, 'Unable to filter recipes by cuisine.'),
    );
  }
});

/**
 * Loads full recipe details independently by ID.
 * Falls back to cached details or persisted favourites when offline or if the API fails.
 */
export const loadRecipeDetail = createAsyncThunk<
  RecipeDetail,
  { recipeId: string; force?: boolean },
  { state: RootState; rejectValue: string }
>(
  'recipes/loadRecipeDetail',
  async ({ recipeId }, { getState, rejectWithValue }) => {
    const state = getState();
    const cachedDetail =
      state.recipes.detailsById[recipeId] ?? state.favourites.byId[recipeId];

    if (!state.connectivity.isOnline) {
      if (cachedDetail) {
        return cachedDetail;
      }
      return rejectWithValue(
        'This recipe is not available offline yet. Connect to the internet to load it.',
      );
    }

    try {
      const detail = await mealDbApi.fetchMealById(recipeId);
      if (!detail) {
        if (cachedDetail) {
          return cachedDetail;
        }
        return rejectWithValue('Recipe not found.');
      }
      await asyncCacheStorage.saveRecipeDetail(detail);
      return detail;
    } catch (error: unknown) {
      if (cachedDetail) {
        return cachedDetail;
      }
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load recipe details.'),
      );
    }
  },
  {
    condition: ({ recipeId, force }, { getState }) => {
      if (force) {
        return true;
      }
      return getState().recipes.detailStatusById[recipeId] !== 'loading';
    },
  },
);

/** Loads available categories and cuisines/areas once for Explore & Filter screens. */
export const loadRecipeTaxonomy = createAsyncThunk<
  TaxonomyResult,
  { force?: boolean } | undefined,
  { state: RootState; rejectValue: string }
>(
  'recipes/loadRecipeTaxonomy',
  async (_, { rejectWithValue }) => {
    try {
      const [categories, areas] = await Promise.all([
        mealDbApi.fetchCategories(),
        mealDbApi.fetchAreas(),
      ]);
      return { categories, areas };
    } catch (error: unknown) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load recipe categories and cuisines.'),
      );
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) {
        return true;
      }
      const { taxonomyStatus, categories, areas } = getState().recipes;
      if (taxonomyStatus === 'loading') {
        return false;
      }
      return categories.length === 0 || areas.length === 0;
    },
  },
);
