import type {
  MealDbAreaDto,
  MealDbCategoryDto,
  MealDbListResponse,
  MealDbMealDto,
  MealDbSummaryDto,
  RecipeArea,
  RecipeCategory,
  RecipeDetail,
  RecipeSummary,
} from '../../types';
import { ApiError } from '../client/apiError';
import { requestJson } from '../client/httpClient';
import {
  mapAreaDtos,
  mapCategoryDtos,
  mapMealDtoToDetail,
  mapMealDtoToSummary,
} from './mealDbMapper';

const MEALDB_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

const isMealDbResponse = <T>(data: unknown): data is MealDbListResponse<T> => {
  if (typeof data !== 'object' || data === null || !('meals' in data)) {
    return false;
  }
  const meals = (data as { meals: unknown }).meals;
  return meals === null || Array.isArray(meals);
};

const assertMealDbList = <T>(data: unknown): readonly T[] => {
  if (!isMealDbResponse<T>(data)) {
    throw new ApiError(
      'INVALID_RESPONSE',
      'Unexpected response format from TheMealDB.',
    );
  }
  return data.meals ?? [];
};

export interface DiscoverMealsPayload {
  readonly summaries: readonly RecipeSummary[];
  readonly details: readonly RecipeDetail[];
}

/**
 * TheMealDB Recipe API client (`https://www.themealdb.com/api/json/v1/1`).
 * All responses are validated and normalized via `mealDbMapper`.
 */
export const mealDbApi = {
  /**
   * Fetches the initial Discover feed using `GET /search.php?s=`.
   * Returns both `summaries` and full `details` so the initial load immediately
   * warms the offline detail cache.
   */
  async fetchDiscoverMeals(): Promise<DiscoverMealsPayload> {
    const data = await requestJson(`${MEALDB_BASE_URL}/search.php?s=`);
    const rawMeals = assertMealDbList<MealDbMealDto>(data);
    const cachedAt = new Date().toISOString();

    const details = rawMeals
      .map((dto) => mapMealDtoToDetail(dto, cachedAt))
      .filter((item): item is RecipeDetail => item !== null);

    const summaries: RecipeSummary[] = details.map(
      ({ id, title, thumbnailUrl, category, area, tags }) => ({
        id,
        title,
        thumbnailUrl,
        category,
        area,
        tags,
      }),
    );

    return { summaries, details };
  },

  /** Searches recipes by keyword via `GET /search.php?s={query}`. */
  async searchMeals(query: string): Promise<DiscoverMealsPayload> {
    const encoded = encodeURIComponent(query.trim());
    const data = await requestJson(`${MEALDB_BASE_URL}/search.php?s=${encoded}`);
    const rawMeals = assertMealDbList<MealDbMealDto>(data);
    const cachedAt = new Date().toISOString();

    const details = rawMeals
      .map((dto) => mapMealDtoToDetail(dto, cachedAt))
      .filter((item): item is RecipeDetail => item !== null);

    const summaries: RecipeSummary[] = details.map(
      ({ id, title, thumbnailUrl, category, area, tags }) => ({
        id,
        title,
        thumbnailUrl,
        category,
        area,
        tags,
      }),
    );

    return { summaries, details };
  },

  /** Filters recipes by category via `GET /filter.php?c={category}`. */
  async filterByCategory(category: string): Promise<readonly RecipeSummary[]> {
    const encoded = encodeURIComponent(category.trim());
    const data = await requestJson(`${MEALDB_BASE_URL}/filter.php?c=${encoded}`);
    const rawMeals = assertMealDbList<MealDbSummaryDto>(data);

    return rawMeals
      .map((dto) => mapMealDtoToSummary(dto))
      .filter((item): item is RecipeSummary => item !== null)
      .map((item) => ({ ...item, category: item.category ?? category.trim() }));
  },

  /** Filters recipes by cuisine / area via `GET /filter.php?a={area}`. */
  async filterByArea(area: string): Promise<readonly RecipeSummary[]> {
    const encoded = encodeURIComponent(area.trim());
    const data = await requestJson(`${MEALDB_BASE_URL}/filter.php?a=${encoded}`);
    const rawMeals = assertMealDbList<MealDbSummaryDto>(data);

    return rawMeals
      .map((dto) => mapMealDtoToSummary(dto))
      .filter((item): item is RecipeSummary => item !== null)
      .map((item) => ({ ...item, area: item.area ?? area.trim() }));
  },

  /** Fetches full recipe details independently by ID via `GET /lookup.php?i={id}`. */
  async fetchMealById(recipeId: string): Promise<RecipeDetail | null> {
    const encoded = encodeURIComponent(recipeId.trim());
    const data = await requestJson(`${MEALDB_BASE_URL}/lookup.php?i=${encoded}`);
    const rawMeals = assertMealDbList<MealDbMealDto>(data);

    if (rawMeals.length === 0) {
      return null;
    }

    return mapMealDtoToDetail(rawMeals[0]);
  },

  /** Fetches available recipe categories via `GET /list.php?c=list`. */
  async fetchCategories(): Promise<readonly RecipeCategory[]> {
    const data = await requestJson(`${MEALDB_BASE_URL}/list.php?c=list`);
    const rawCategories = assertMealDbList<MealDbCategoryDto>(data);
    return mapCategoryDtos(rawCategories);
  },

  /** Fetches available cuisines / areas via `GET /list.php?a=list`. */
  async fetchAreas(): Promise<readonly RecipeArea[]> {
    const data = await requestJson(`${MEALDB_BASE_URL}/list.php?a=list`);
    const rawAreas = assertMealDbList<MealDbAreaDto>(data);
    return mapAreaDtos(rawAreas);
  },
} as const;
