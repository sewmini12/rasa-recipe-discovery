import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type { FavouriteRecipe } from '../../types';

export const selectFavouritesById = (state: RootState) => state.favourites.byId;
export const selectFavouriteIds = (state: RootState) => state.favourites.ids;
export const selectFavouritesHydrated = (state: RootState) =>
  state.favourites.hydrated;
export const selectLastRemovedFavourite = (state: RootState) =>
  state.favourites.lastRemoved;

export const selectFavouritesCount = (state: RootState): number =>
  state.favourites.ids.length;

export const selectIsFavourite = (
  state: RootState,
  recipeId: string,
): boolean => Boolean(state.favourites.byId[recipeId]);

export const selectFavouritesList = createSelector(
  [selectFavouriteIds, selectFavouritesById],
  (ids, byId): readonly FavouriteRecipe[] =>
    ids
      .map((id) => byId[id])
      .filter((item): item is FavouriteRecipe => item !== undefined),
);
