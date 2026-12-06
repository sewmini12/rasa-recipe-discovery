import { createAsyncThunk } from '@reduxjs/toolkit';
import { asyncCacheStorage } from '../../services';
import type { RootState } from '../../store';
import type { FavouriteRecipe, RecipeDetail } from '../../types';

/** Hydrates all persisted favourite recipes from AsyncStorage on app startup. */
export const hydrateFavourites = createAsyncThunk<
  Record<string, FavouriteRecipe>
>('favourites/hydrateFavourites', async () => {
  return await asyncCacheStorage.getFavouritesMap();
});

/** Adds a recipe to favourites (preventing duplicates) and persists to AsyncStorage. */
export const addFavourite = createAsyncThunk<
  Record<string, FavouriteRecipe>,
  RecipeDetail,
  { state: RootState }
>('favourites/addFavourite', async (recipe, { getState }) => {
  const existing = getState().favourites.byId;
  if (existing[recipe.id]) {
    return existing;
  }

  const favourite: FavouriteRecipe = {
    ...recipe,
    savedAt: new Date().toISOString(),
  };

  const nextMap: Record<string, FavouriteRecipe> = {
    ...existing,
    [recipe.id]: favourite,
  };

  await asyncCacheStorage.saveFavouritesMap(nextMap);
  return nextMap;
});

/**
 * Removes a recipe from favourites and persists to AsyncStorage.
 * Never removes the recipe from the recently loaded cache (`recipesSlice.detailsById`).
 */
export const removeFavourite = createAsyncThunk<
  { nextMap: Record<string, FavouriteRecipe>; removed: FavouriteRecipe | null },
  string,
  { state: RootState }
>('favourites/removeFavourite', async (recipeId, { getState }) => {
  const existing = getState().favourites.byId;
  const removed = existing[recipeId] ?? null;

  if (!removed) {
    return { nextMap: existing, removed: null };
  }

  const nextMap: Record<string, FavouriteRecipe> = { ...existing };
  delete nextMap[recipeId];

  await asyncCacheStorage.saveFavouritesMap(nextMap);
  return { nextMap, removed };
});

/** Toggles a recipe's favourite status and persists the updated map to AsyncStorage. */
export const toggleFavourite = createAsyncThunk<
  { nextMap: Record<string, FavouriteRecipe>; removed: FavouriteRecipe | null },
  RecipeDetail,
  { state: RootState }
>('favourites/toggleFavourite', async (recipe, { getState }) => {
  const existing = getState().favourites.byId;
  const current = existing[recipe.id];

  if (current) {
    const nextMap: Record<string, FavouriteRecipe> = { ...existing };
    delete nextMap[recipe.id];
    await asyncCacheStorage.saveFavouritesMap(nextMap);
    return { nextMap, removed: current };
  }

  const favourite: FavouriteRecipe = {
    ...recipe,
    savedAt: new Date().toISOString(),
  };

  const nextMap: Record<string, FavouriteRecipe> = {
    ...existing,
    [recipe.id]: favourite,
  };

  await asyncCacheStorage.saveFavouritesMap(nextMap);
  return { nextMap, removed: null };
});

/** Restores the most recently removed favourite (powers Figma `22 · Favourites · Removed` undo). */
export const undoRemoveFavourite = createAsyncThunk<
  Record<string, FavouriteRecipe> | null,
  void,
  { state: RootState }
>('favourites/undoRemoveFavourite', async (_, { getState }) => {
  const { byId, lastRemoved } = getState().favourites;
  if (!lastRemoved) {
    return null;
  }

  const nextMap: Record<string, FavouriteRecipe> = {
    ...byId,
    [lastRemoved.id]: lastRemoved,
  };

  await asyncCacheStorage.saveFavouritesMap(nextMap);
  return nextMap;
});
