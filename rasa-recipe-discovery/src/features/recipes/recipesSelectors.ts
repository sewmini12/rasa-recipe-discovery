import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type { LoadingStatus, RecipeDetail, RecipeSummary } from '../../types';

export const selectDiscoverRecipes = (state: RootState) =>
  state.recipes.discoverItems;
export const selectFeaturedRecipe = (state: RootState) =>
  state.recipes.discoverItems[0] ?? null;
export const selectWeeknightRecipes = createSelector(
  [selectDiscoverRecipes],
  (discoverItems): readonly RecipeSummary[] => discoverItems.slice(1),
);
export const selectDiscoverStatus = (state: RootState) =>
  state.recipes.discoverStatus;
export const selectDiscoverError = (state: RootState) =>
  state.recipes.discoverError;
export const selectLastSyncedAt = (state: RootState) =>
  state.recipes.lastSyncedAt;
export const selectIsDiscoverFromCache = (state: RootState) =>
  state.recipes.isFromCache;

export const selectSearchQuery = (state: RootState) =>
  state.recipes.searchQuery;
export const selectSearchResults = (state: RootState) =>
  state.recipes.searchResults;
export const selectSearchStatus = (state: RootState) =>
  state.recipes.searchStatus;
export const selectSearchError = (state: RootState) =>
  state.recipes.searchError;
export const selectActiveCategory = (state: RootState) =>
  state.recipes.activeCategory;
export const selectActiveArea = (state: RootState) => state.recipes.activeArea;

export const selectRecipeDetailById = (
  state: RootState,
  recipeId: string,
): RecipeDetail | null =>
  state.recipes.detailsById[recipeId] ?? state.favourites.byId[recipeId] ?? null;

export const selectRecipeDetailStatus = (
  state: RootState,
  recipeId: string,
): LoadingStatus => state.recipes.detailStatusById[recipeId] ?? 'idle';

export const selectRecipeDetailError = (
  state: RootState,
  recipeId: string,
): string | null => state.recipes.detailErrorById[recipeId] ?? null;

export const selectIsRecipeAvailableOffline = (
  state: RootState,
  recipeId: string,
): boolean =>
  Boolean(
    state.recipes.detailsById[recipeId] || state.favourites.byId[recipeId],
  );

export const selectCachedDetailsCount = (state: RootState): number =>
  Object.keys(state.recipes.detailsById).length;

export const selectRecipeCategories = (state: RootState) =>
  state.recipes.categories;
export const selectRecipeAreas = (state: RootState) => state.recipes.areas;
export const selectTaxonomyStatus = (state: RootState) =>
  state.recipes.taxonomyStatus;
