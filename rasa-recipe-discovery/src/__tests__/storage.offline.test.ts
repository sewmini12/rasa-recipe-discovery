import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { asyncCacheStorage } from '../services/storage/asyncCacheStorage';
import { secureAuthStorage } from '../services/storage/secureAuthStorage';
import type { FavouriteRecipe, RecipeDetail, RecipeSummary } from '../types';
import { ASYNC_STORAGE_KEYS } from '../utils/storageKeys';

const mockAsyncMemoryStore = new Map<string, string>();
const mockSecureMemoryStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockAsyncMemoryStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockAsyncMemoryStore.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockAsyncMemoryStore.delete(key);
    }),
  },
}));

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureMemoryStore.set(key, value);
  }),
  getItemAsync: jest.fn(async (key: string) => mockSecureMemoryStore.get(key) ?? null),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureMemoryStore.delete(key);
  }),
}));

const sampleSummary: RecipeSummary = {
  id: '52772',
  title: 'Teriyaki Chicken Casserole',
  thumbnailUrl: 'https://example.com/teriyaki.jpg',
  category: 'Chicken',
  area: 'Japanese',
  tags: ['Meat'],
};

const sampleDetail: RecipeDetail = {
  ...sampleSummary,
  instructions: 'Bake for 25 minutes.',
  steps: [{ stepNumber: 1, instruction: 'Bake for 25 minutes.' }],
  ingredients: [{ name: 'Chicken', measure: '2 breasts' }],
  cachedAt: '2026-12-06T12:00:00.000Z',
};

const sampleFavourite: FavouriteRecipe = {
  ...sampleDetail,
  savedAt: '2026-12-06T12:05:00.000Z',
};

describe('Offline storage and SecureStore security boundaries', () => {
  beforeEach(() => {
    mockAsyncMemoryStore.clear();
    mockSecureMemoryStore.clear();
    jest.clearAllMocks();
  });

  it('saves and retrieves the cached recipe list from AsyncStorage', async () => {
    const saved = await asyncCacheStorage.saveRecipeList([sampleSummary]);
    const restored = await asyncCacheStorage.getRecipeList();

    expect(saved.items).toEqual([sampleSummary]);
    expect(restored?.items).toEqual([sampleSummary]);
    expect(typeof restored?.cachedAt).toBe('string');
  });

  it('returns null or empty map safely when cached data is missing or corrupted', async () => {
    expect(await asyncCacheStorage.getRecipeList()).toBeNull();
    expect(await asyncCacheStorage.getRecipeDetailsMap()).toEqual({});
    expect(await asyncCacheStorage.getFavouritesMap()).toEqual({});

    mockAsyncMemoryStore.set(ASYNC_STORAGE_KEYS.cachedRecipeList, '{bad-json');
    mockAsyncMemoryStore.set(ASYNC_STORAGE_KEYS.favouriteRecipes, 'not-an-object');

    expect(await asyncCacheStorage.getRecipeList()).toBeNull();
    expect(await asyncCacheStorage.getFavouritesMap()).toEqual({});
  });

  it('persists and restores saved favourite recipes independently', async () => {
    await asyncCacheStorage.saveFavouritesMap({
      [sampleFavourite.id]: sampleFavourite,
    });

    const restored = await asyncCacheStorage.getFavouritesMap();
    expect(restored[sampleFavourite.id]).toEqual(sampleFavourite);
  });

  it('stores auth tokens exclusively in Expo SecureStore and never in AsyncStorage', async () => {
    await secureAuthStorage.saveTokens({
      accessToken: 'jwt-access-123',
      refreshToken: 'jwt-refresh-456',
    });

    expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(2);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(mockAsyncMemoryStore.size).toBe(0);

    const tokens = await secureAuthStorage.getTokens();
    expect(tokens).toEqual({
      accessToken: 'jwt-access-123',
      refreshToken: 'jwt-refresh-456',
    });

    await secureAuthStorage.clearTokens();
    expect(await secureAuthStorage.getTokens()).toBeNull();
  });
});
