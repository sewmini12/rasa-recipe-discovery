import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  LoadingStatus,
  RecipeArea,
  RecipeCategory,
  RecipeDetail,
  RecipeSummary,
} from '../../types';
import {
  filterRecipesByArea,
  filterRecipesByCategory,
  hydrateRecipeCache,
  loadDiscoverRecipes,
  loadRecipeDetail,
  loadRecipeTaxonomy,
  searchRecipes,
} from './recipesThunks';

export interface RecipesState {
  /** Last successfully loaded Discover recipe summaries (preserved on API failure). */
  readonly discoverItems: readonly RecipeSummary[];
  readonly discoverStatus: LoadingStatus;
  readonly discoverError: string | null;
  readonly lastSyncedAt: string | null;
  readonly isFromCache: boolean;
  readonly cacheHydrated: boolean;

  /** Search & filter results. */
  readonly searchQuery: string;
  readonly searchResults: readonly RecipeSummary[];
  readonly searchStatus: LoadingStatus;
  readonly searchError: string | null;
  readonly activeCategory: string | null;
  readonly activeArea: string | null;

  /** Full recipe details indexed by ID (loaded independently of list state). */
  readonly detailsById: Record<string, RecipeDetail>;
  readonly detailStatusById: Record<string, LoadingStatus>;
  readonly detailErrorById: Record<string, string | null>;

  /** Explore & filter taxonomy lists. */
  readonly categories: readonly RecipeCategory[];
  readonly areas: readonly RecipeArea[];
  readonly taxonomyStatus: LoadingStatus;
  readonly taxonomyError: string | null;
}

const initialState: RecipesState = {
  discoverItems: [],
  discoverStatus: 'idle',
  discoverError: null,
  lastSyncedAt: null,
  isFromCache: false,
  cacheHydrated: false,

  searchQuery: '',
  searchResults: [],
  searchStatus: 'idle',
  searchError: null,
  activeCategory: null,
  activeArea: null,

  detailsById: {},
  detailStatusById: {},
  detailErrorById: {},

  categories: [],
  areas: [],
  taxonomyStatus: 'idle',
  taxonomyError: null,
};

const cloneSummary = (item: RecipeSummary) => ({
  ...item,
  tags: [...item.tags],
});

const cloneDetail = (item: RecipeDetail) => ({
  ...item,
  tags: [...item.tags],
  steps: item.steps.map((step) => ({ ...step })),
  ingredients: item.ingredients.map((ing) => ({ ...ing })),
});

const mergeDetailsIntoDraft = (
  target: Record<string, ReturnType<typeof cloneDetail>>,
  incoming: Record<string, RecipeDetail>,
  overwriteExisting: boolean,
) => {
  for (const [id, detail] of Object.entries(incoming)) {
    if (overwriteExisting || !target[id]) {
      target[id] = cloneDetail(detail);
    }
  }
};

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    clearSearchAndFilters(state) {
      state.searchQuery = '';
      state.searchResults = [];
      state.searchStatus = 'idle';
      state.searchError = null;
      state.activeCategory = null;
      state.activeArea = null;
    },
  },
  extraReducers: (builder) => {
    // --- Cache hydration ---
    builder
      .addCase(hydrateRecipeCache.fulfilled, (state, action) => {
        state.cacheHydrated = true;
        if (
          action.payload.list &&
          action.payload.list.items.length > 0 &&
          state.discoverItems.length === 0
        ) {
          state.discoverItems = action.payload.list.items.map(cloneSummary);
          state.lastSyncedAt = action.payload.list.cachedAt;
          state.isFromCache = true;
        }
        mergeDetailsIntoDraft(state.detailsById, action.payload.detailsById, false);
      })
      .addCase(hydrateRecipeCache.rejected, (state) => {
        state.cacheHydrated = true;
      });

    // --- Discover recipes (never wipes cached items on error) ---
    builder
      .addCase(loadDiscoverRecipes.pending, (state, action) => {
        if (!action.meta.arg?.silent) {
          state.discoverStatus = 'loading';
        }
        state.discoverError = null;
      })
      .addCase(loadDiscoverRecipes.fulfilled, (state, action) => {
        state.discoverStatus = 'succeeded';
        state.discoverItems = action.payload.summaries.map(cloneSummary);
        mergeDetailsIntoDraft(state.detailsById, action.payload.detailsById, true);
        state.lastSyncedAt = action.payload.syncedAt;
        state.isFromCache = false;
        state.discoverError = null;
      })
      .addCase(loadDiscoverRecipes.rejected, (state, action) => {
        state.discoverStatus =
          state.discoverItems.length > 0 ? 'succeeded' : 'failed';
        state.discoverError = action.payload ?? 'Unable to load recipes.';
      });

    // --- Search recipes ---
    builder
      .addCase(searchRecipes.pending, (state, action) => {
        state.searchQuery = action.meta.arg;
        state.activeCategory = null;
        state.activeArea = null;
        state.searchStatus = 'loading';
        state.searchError = null;
      })
      .addCase(searchRecipes.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.searchQuery = action.payload.query;
        state.searchResults = action.payload.summaries.map(cloneSummary);
        mergeDetailsIntoDraft(state.detailsById, action.payload.detailsById, true);
        state.searchError = null;
      })
      .addCase(searchRecipes.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.searchError = action.payload ?? 'Search failed.';
      });

    // --- Filter by category ---
    builder
      .addCase(filterRecipesByCategory.pending, (state, action) => {
        state.activeCategory = action.meta.arg;
        state.activeArea = null;
        state.searchQuery = '';
        state.searchStatus = 'loading';
        state.searchError = null;
      })
      .addCase(filterRecipesByCategory.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.activeCategory = action.payload.value;
        state.searchResults = action.payload.summaries.map(cloneSummary);
        state.searchError = null;
      })
      .addCase(filterRecipesByCategory.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.searchError = action.payload ?? 'Category filter failed.';
      });

    // --- Filter by area/cuisine ---
    builder
      .addCase(filterRecipesByArea.pending, (state, action) => {
        state.activeArea = action.meta.arg;
        state.activeCategory = null;
        state.searchQuery = '';
        state.searchStatus = 'loading';
        state.searchError = null;
      })
      .addCase(filterRecipesByArea.fulfilled, (state, action) => {
        state.searchStatus = 'succeeded';
        state.activeArea = action.payload.value;
        state.searchResults = action.payload.summaries.map(cloneSummary);
        state.searchError = null;
      })
      .addCase(filterRecipesByArea.rejected, (state, action) => {
        state.searchStatus = 'failed';
        state.searchError = action.payload ?? 'Cuisine filter failed.';
      });

    // --- Independent recipe details by ID ---
    builder
      .addCase(loadRecipeDetail.pending, (state, action) => {
        const id = action.meta.arg.recipeId;
        state.detailStatusById[id] = 'loading';
        state.detailErrorById[id] = null;
      })
      .addCase(loadRecipeDetail.fulfilled, (state, action) => {
        const detail = action.payload;
        state.detailsById[detail.id] = cloneDetail(detail);
        state.detailStatusById[detail.id] = 'succeeded';
        state.detailErrorById[detail.id] = null;
      })
      .addCase(loadRecipeDetail.rejected, (state, action) => {
        const id = action.meta.arg.recipeId;
        state.detailStatusById[id] = 'failed';
        state.detailErrorById[id] =
          action.payload ?? 'Unable to load recipe details.';
      });

    // --- Taxonomy (categories & areas) ---
    builder
      .addCase(loadRecipeTaxonomy.pending, (state) => {
        state.taxonomyStatus = 'loading';
        state.taxonomyError = null;
      })
      .addCase(loadRecipeTaxonomy.fulfilled, (state, action) => {
        state.taxonomyStatus = 'succeeded';
        state.categories = action.payload.categories.map((c) => ({ ...c }));
        state.areas = action.payload.areas.map((a) => ({ ...a }));
        state.taxonomyError = null;
      })
      .addCase(loadRecipeTaxonomy.rejected, (state, action) => {
        state.taxonomyStatus =
          state.categories.length > 0 || state.areas.length > 0
            ? 'succeeded'
            : 'failed';
        state.taxonomyError = action.payload ?? 'Unable to load categories.';
      });
  },
});

export const { setSearchQuery, clearSearchAndFilters } = recipesSlice.actions;
export const recipesReducer = recipesSlice.reducer;
