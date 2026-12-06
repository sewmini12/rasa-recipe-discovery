export { ApiError, getErrorMessage, isApiError } from './client/apiError';
export { requestJson } from './client/httpClient';
export type { HttpRequestOptions } from './client/httpClient';

export { authApi } from './auth/authApi';

export { mealDbApi } from './recipes/mealDbApi';
export type { DiscoverMealsPayload } from './recipes/mealDbApi';
export {
  mapAreaDtos,
  mapCategoryDtos,
  mapMealDtoToDetail,
  mapMealDtoToSummary,
} from './recipes/mealDbMapper';
