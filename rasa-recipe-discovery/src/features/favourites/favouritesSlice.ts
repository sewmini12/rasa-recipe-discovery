import { createSlice } from '@reduxjs/toolkit';
import type { FavouriteRecipe } from '../../types';
import {
  addFavourite,
  hydrateFavourites,
  removeFavourite,
  toggleFavourite,
  undoRemoveFavourite,
} from './favouritesThunks';

export interface FavouritesState {
  readonly byId: Record<string, FavouriteRecipe>;
  /** Ordered list of favourite IDs (most recently saved first). */
  readonly ids: readonly string[];
  readonly hydrated: boolean;
  /** Most recently removed favourite to support inline undo toast. */
  readonly lastRemoved: FavouriteRecipe | null;
}

const initialState: FavouritesState = {
  byId: {},
  ids: [],
  hydrated: false,
  lastRemoved: null,
};

const deriveOrderedIds = (
  byId: Record<string, FavouriteRecipe>,
): string[] =>
  Object.values(byId)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .map((item) => item.id);

const cloneFavourite = (item: FavouriteRecipe) => ({
  ...item,
  tags: [...item.tags],
  steps: item.steps.map((step) => ({ ...step })),
  ingredients: item.ingredients.map((ing) => ({ ...ing })),
});

const cloneFavouritesMap = (map: Record<string, FavouriteRecipe>) => {
  const result: Record<string, ReturnType<typeof cloneFavourite>> = {};
  for (const [id, item] of Object.entries(map)) {
    result[id] = cloneFavourite(item);
  }
  return result;
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    clearLastRemovedFavourite(state) {
      state.lastRemoved = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.byId = cloneFavouritesMap(action.payload);
        state.ids = deriveOrderedIds(action.payload);
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(addFavourite.fulfilled, (state, action) => {
        state.byId = cloneFavouritesMap(action.payload);
        state.ids = deriveOrderedIds(action.payload);
        state.lastRemoved = null;
      })
      .addCase(removeFavourite.fulfilled, (state, action) => {
        state.byId = cloneFavouritesMap(action.payload.nextMap);
        state.ids = deriveOrderedIds(action.payload.nextMap);
        state.lastRemoved = action.payload.removed
          ? cloneFavourite(action.payload.removed)
          : null;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.byId = cloneFavouritesMap(action.payload.nextMap);
        state.ids = deriveOrderedIds(action.payload.nextMap);
        state.lastRemoved = action.payload.removed
          ? cloneFavourite(action.payload.removed)
          : null;
      })
      .addCase(undoRemoveFavourite.fulfilled, (state, action) => {
        if (action.payload) {
          state.byId = cloneFavouritesMap(action.payload);
          state.ids = deriveOrderedIds(action.payload);
          state.lastRemoved = null;
        }
      });
  },
});

export const { clearLastRemovedFavourite } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
