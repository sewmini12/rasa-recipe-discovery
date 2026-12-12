import { configureStore } from '@reduxjs/toolkit';
import { ApiError, authApi, mealDbApi } from '../api';
import {
  authReducer,
  loginUser,
  logoutUser,
  registerUser,
} from '../features/auth';
import {
  connectivityReducer,
  dismissBackOnlineBanner,
  setNetworkSnapshot,
} from '../features/connectivity';
import {
  addFavourite,
  favouritesReducer,
  hydrateFavourites,
  removeFavourite,
  selectFavouritesList,
  undoRemoveFavourite,
} from '../features/favourites';
import {
  loadDiscoverRecipes,
  loadRecipeDetail,
  recipesReducer,
  selectWeeknightRecipes,
} from '../features/recipes';
import { asyncCacheStorage, secureAuthStorage } from '../services';
import type { FavouriteRecipe, RecipeDetail, RecipeSummary, User } from '../types';

jest.mock('../api', () => {
  const actual = jest.requireActual<typeof import('../api')>('../api');
  return {
    ...actual,
    authApi: {
      login: jest.fn(),
      getCurrentUser: jest.fn(),
      refreshSession: jest.fn(),
      register: jest.fn(),
    },
    mealDbApi: {
      fetchDiscoverMeals: jest.fn(),
      searchMeals: jest.fn(),
      filterByCategory: jest.fn(),
      filterByArea: jest.fn(),
      fetchMealById: jest.fn(),
      fetchCategories: jest.fn(),
      fetchAreas: jest.fn(),
    },
  };
});

jest.mock('../services', () => ({
  secureAuthStorage: {
    saveTokens: jest.fn(async () => undefined),
    getTokens: jest.fn(async () => null),
    getAccessToken: jest.fn(async () => null),
    clearTokens: jest.fn(async () => undefined),
  },
  asyncCacheStorage: {
    saveUserProfile: jest.fn(async () => undefined),
    getUserProfile: jest.fn(async () => null),
    clearUserProfile: jest.fn(async () => undefined),
    saveRecipeList: jest.fn(async (items: readonly RecipeSummary[]) => ({
      items,
      cachedAt: '2026-12-06T12:00:00.000Z',
    })),
    getRecipeList: jest.fn(async () => null),
    getRecipeDetailsMap: jest.fn(async () => ({})),
    saveRecipeDetailsBatch: jest.fn(async (details: readonly RecipeDetail[]) =>
      Object.fromEntries(details.map((d) => [d.id, d])),
    ),
    saveRecipeDetail: jest.fn(async () => undefined),
    getFavouritesMap: jest.fn(async () => ({})),
    saveFavouritesMap: jest.fn(async () => undefined),
  },
  networkMonitor: {
    getSnapshot: jest.fn(async () => ({
      isConnected: true,
      isInternetReachable: true,
      isOnline: true,
    })),
    subscribe: jest.fn(() => () => undefined),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      recipes: recipesReducer,
      favourites: favouritesReducer,
      connectivity: connectivityReducer,
    },
  });

const mockUser: User = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};

const mockDetail: RecipeDetail = {
  id: '52772',
  title: 'Teriyaki Chicken Casserole',
  thumbnailUrl: 'https://example.com/teriyaki.jpg',
  category: 'Chicken',
  area: 'Japanese',
  tags: ['Meat'],
  instructions: 'Cook and serve.',
  steps: [{ stepNumber: 1, instruction: 'Cook and serve.' }],
  ingredients: [{ name: 'Chicken', measure: '2 breasts' }],
  cachedAt: '2026-12-06T12:00:00.000Z',
};

describe('Redux store integration (auth, favourites, connectivity, offline recipes)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('authenticates on loginUser, keeps registration unauthenticated, and clears SecureStore on logout', async () => {
    const store = createTestStore();

    (authApi.register as jest.Mock).mockResolvedValueOnce({
      id: 209,
      firstName: 'Maya',
      lastName: 'Chen',
      email: 'maya@example.com',
      username: 'mayachen',
    });

    await store.dispatch(
      registerUser({
        firstName: 'Maya',
        lastName: 'Chen',
        email: 'maya@example.com',
        username: 'mayachen',
        password: 'Password1',
      }),
    );

    // Registration must NOT create a fake authenticated session
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.registerStatus).toBe('succeeded');
    expect(secureAuthStorage.saveTokens).not.toHaveBeenCalled();

    (authApi.login as jest.Mock).mockResolvedValueOnce({
      user: mockUser,
      tokens: { accessToken: 'tok-a', refreshToken: 'tok-r' },
    });

    await store.dispatch(
      loginUser({ username: 'emilys', password: 'validPassword1' }),
    );

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user?.username).toBe('emilys');
    expect(secureAuthStorage.saveTokens).toHaveBeenCalledWith({
      accessToken: 'tok-a',
      refreshToken: 'tok-r',
    });

    await store.dispatch(logoutUser());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
    expect(secureAuthStorage.clearTokens).toHaveBeenCalledTimes(1);
  });

  it('adds, deduplicates, removes, undoes, and hydrates favourites via asyncCacheStorage', async () => {
    const store = createTestStore();

    await store.dispatch(addFavourite(mockDetail));
    await store.dispatch(addFavourite(mockDetail)); // duplicate prevented

    expect(selectFavouritesList(store.getState())).toHaveLength(1);
    expect(asyncCacheStorage.saveFavouritesMap).toHaveBeenCalledTimes(1);

    await store.dispatch(removeFavourite(mockDetail.id));
    expect(selectFavouritesList(store.getState())).toHaveLength(0);
    expect(store.getState().favourites.lastRemoved?.id).toBe(mockDetail.id);

    await store.dispatch(undoRemoveFavourite());
    expect(selectFavouritesList(store.getState())).toHaveLength(1);

    const persistedFav: FavouriteRecipe = {
      ...mockDetail,
      savedAt: '2026-12-06T12:10:00.000Z',
    };
    (asyncCacheStorage.getFavouritesMap as jest.Mock).mockResolvedValueOnce({
      [persistedFav.id]: persistedFav,
    });

    const freshStore = createTestStore();
    await freshStore.dispatch(hydrateFavourites());
    expect(selectFavouritesList(freshStore.getState())).toHaveLength(1);
  });

  it('tracks offline transition and shows back-online banner on reconnection', () => {
    const store = createTestStore();

    store.dispatch(
      setNetworkSnapshot({
        isConnected: false,
        isInternetReachable: false,
        isOnline: false,
      }),
    );
    expect(store.getState().connectivity.isOnline).toBe(false);
    expect(store.getState().connectivity.wasOffline).toBe(true);
    expect(store.getState().connectivity.showBackOnlineBanner).toBe(false);

    store.dispatch(
      setNetworkSnapshot({
        isConnected: true,
        isInternetReachable: true,
        isOnline: true,
      }),
    );
    expect(store.getState().connectivity.isOnline).toBe(true);
    expect(store.getState().connectivity.showBackOnlineBanner).toBe(true);

    store.dispatch(dismissBackOnlineBanner());
    expect(store.getState().connectivity.showBackOnlineBanner).toBe(false);
  });

  it('preserves cached Discover recipes when a subsequent API refresh fails and serves cached details offline', async () => {
    const store = createTestStore();

    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockResolvedValueOnce({
      summaries: [
        {
          id: mockDetail.id,
          title: mockDetail.title,
          thumbnailUrl: mockDetail.thumbnailUrl,
          category: mockDetail.category,
          area: mockDetail.area,
          tags: mockDetail.tags,
        },
      ],
      details: [mockDetail],
    });

    await store.dispatch(loadDiscoverRecipes());
    expect(store.getState().recipes.discoverItems).toHaveLength(1);

    // Subsequent refresh fails: cached Discover recipes MUST remain intact
    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockRejectedValueOnce(
      new Error('Network down'),
    );
    await store.dispatch(loadDiscoverRecipes({ force: true }));

    expect(store.getState().recipes.discoverItems).toHaveLength(1);
    expect(store.getState().recipes.discoverItems[0]?.id).toBe(mockDetail.id);

    // Go offline: cached recipe detail loads cleanly, uncached recipe fails honestly
    store.dispatch(
      setNetworkSnapshot({
        isConnected: false,
        isInternetReachable: false,
        isOnline: false,
      }),
    );

    const cachedResult = await store.dispatch(
      loadRecipeDetail({ recipeId: mockDetail.id }),
    );
    expect(cachedResult.meta.requestStatus).toBe('fulfilled');

    const uncachedResult = await store.dispatch(
      loadRecipeDetail({ recipeId: 'unknown-999' }),
    );
    expect(uncachedResult.meta.requestStatus).toBe('rejected');
  });

  it('transitions to failed on empty-cache Discover network error and recovers on forced retry', async () => {
    const store = createTestStore();

    expect(store.getState().recipes.discoverItems).toEqual([]);
    expect(store.getState().recipes.discoverStatus).toBe('idle');

    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockRejectedValueOnce(
      new ApiError(
        'NETWORK_ERROR',
        'Unable to reach the server. Check your internet connection.',
      ),
    );

    const failedResult = await store.dispatch(loadDiscoverRecipes());

    expect(failedResult.meta.requestStatus).toBe('rejected');
    expect(store.getState().recipes.discoverStatus).toBe('failed');
    expect(store.getState().recipes.discoverError).toBe(
      'Unable to reach the server. Check your internet connection.',
    );
    expect(store.getState().recipes.discoverItems).toHaveLength(0);

    const recoveredSummary: RecipeSummary = {
      id: mockDetail.id,
      title: mockDetail.title,
      thumbnailUrl: mockDetail.thumbnailUrl,
      category: mockDetail.category,
      area: mockDetail.area,
      tags: mockDetail.tags,
    };

    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockResolvedValueOnce({
      summaries: [recoveredSummary],
      details: [mockDetail],
    });

    const retryResult = await store.dispatch(
      loadDiscoverRecipes({ force: true }),
    );

    expect(retryResult.meta.requestStatus).toBe('fulfilled');
    expect(store.getState().recipes.discoverStatus).toBe('succeeded');
    expect(store.getState().recipes.discoverError).toBeNull();
    expect(store.getState().recipes.discoverItems).toEqual([recoveredSummary]);
    expect(store.getState().recipes.detailsById[mockDetail.id]?.title).toBe(
      mockDetail.title,
    );
    expect(mealDbApi.fetchDiscoverMeals).toHaveBeenCalledTimes(2);
  });

  it('memoizes selectWeeknightRecipes and recomputes only when discoverItems changes', async () => {
    const store = createTestStore();

    const firstSummary: RecipeSummary = {
      id: '101',
      title: 'Featured Salmon',
      thumbnailUrl: 'https://example.com/101.jpg',
      category: 'Seafood',
      area: 'British',
      tags: [],
    };
    const secondSummary: RecipeSummary = {
      id: '102',
      title: 'Basil Pesto Pasta',
      thumbnailUrl: 'https://example.com/102.jpg',
      category: 'Pasta',
      area: 'Italian',
      tags: [],
    };
    const thirdSummary: RecipeSummary = {
      id: '103',
      title: 'Crispy Chickpea Bowl',
      thumbnailUrl: 'https://example.com/103.jpg',
      category: 'Vegetarian',
      area: 'Greek',
      tags: [],
    };

    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockResolvedValueOnce({
      summaries: [firstSummary, secondSummary, thirdSummary],
      details: [],
    });

    await store.dispatch(loadDiscoverRecipes());

    const state1 = store.getState();
    const weeknight1 = selectWeeknightRecipes(state1);
    const weeknight2 = selectWeeknightRecipes(state1);

    // Excludes featured recipe at index 0 and preserves exact order
    expect(weeknight1).toEqual([secondSummary, thirdSummary]);
    // Same input state returns the exact same memoized array reference
    expect(weeknight2).toBe(weeknight1);

    // Unrelated state change (connectivity) still returns the same reference
    store.dispatch(
      setNetworkSnapshot({
        isConnected: false,
        isInternetReachable: false,
        isOnline: false,
      }),
    );
    expect(selectWeeknightRecipes(store.getState())).toBe(weeknight1);

    // Updating discoverItems recomputes and returns a new array
    (mealDbApi.fetchDiscoverMeals as jest.Mock).mockResolvedValueOnce({
      summaries: [firstSummary, thirdSummary],
      details: [],
    });
    await store.dispatch(loadDiscoverRecipes({ force: true }));

    const weeknightUpdated = selectWeeknightRecipes(store.getState());
    expect(weeknightUpdated).not.toBe(weeknight1);
    expect(weeknightUpdated).toEqual([thirdSummary]);
  });
});
