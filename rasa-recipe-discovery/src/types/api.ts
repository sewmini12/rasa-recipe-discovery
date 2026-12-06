/**
 * Shared API status, error, and raw external DTO types.
 * All external responses are validated/normalized before entering Redux state.
 */

export type LoadingStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'CLIENT_ERROR'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE';

/** Raw summary item returned by TheMealDB `/filter.php` endpoints. */
export interface MealDbSummaryDto {
  readonly idMeal: string;
  readonly strMeal: string;
  readonly strMealThumb: string | null;
}

/** Raw full meal object returned by TheMealDB `/search.php` and `/lookup.php`. */
export interface MealDbMealDto extends MealDbSummaryDto {
  readonly strCategory?: string | null;
  readonly strArea?: string | null;
  readonly strInstructions?: string | null;
  readonly strTags?: string | null;
  readonly strYoutube?: string | null;
  readonly strSource?: string | null;
  readonly [key: string]: string | null | undefined;
}

/** Raw category item returned by TheMealDB `/list.php?c=list`. */
export interface MealDbCategoryDto {
  readonly strCategory: string;
}

/** Raw area/cuisine item returned by TheMealDB `/list.php?a=list`. */
export interface MealDbAreaDto {
  readonly strArea: string;
}

/** Generic wrapper returned by TheMealDB endpoints (`meals` is `null` when empty). */
export interface MealDbListResponse<T> {
  readonly meals: readonly T[] | null;
}
