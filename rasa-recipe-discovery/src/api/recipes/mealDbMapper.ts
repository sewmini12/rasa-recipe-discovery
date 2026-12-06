import type {
  IngredientItem,
  MealDbAreaDto,
  MealDbCategoryDto,
  MealDbMealDto,
  MealDbSummaryDto,
  RecipeArea,
  RecipeCategory,
  RecipeDetail,
  RecipeSummary,
} from '../../types';
import { parseInstructionsToSteps } from '../../utils/formatRecipeMeta';

const MAX_MEALDB_INGREDIENTS = 20;

const cleanString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const deduplicateByName = (names: readonly string[]): readonly string[] => {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of names) {
    const normalized = name.toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(name);
    }
  }
  return unique;
};

const parseTags = (rawTags: unknown): readonly string[] => {
  const cleaned = cleanString(rawTags);
  if (!cleaned) {
    return [];
  }
  return deduplicateByName(
    cleaned
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0),
  );
};

const extractIngredients = (dto: MealDbMealDto): readonly IngredientItem[] => {
  const ingredients: IngredientItem[] = [];

  for (let i = 1; i <= MAX_MEALDB_INGREDIENTS; i += 1) {
    const name = cleanString(dto[`strIngredient${i}`]);
    if (!name) {
      continue;
    }
    const measure = cleanString(dto[`strMeasure${i}`]) ?? '';
    ingredients.push({ name, measure });
  }

  return ingredients;
};

/** Maps a raw TheMealDB summary or full meal DTO into a normalized `RecipeSummary`. */
export const mapMealDtoToSummary = (
  dto: MealDbSummaryDto | MealDbMealDto,
): RecipeSummary | null => {
  const id = cleanString(dto.idMeal);
  const title = cleanString(dto.strMeal);
  if (!id || !title) {
    return null;
  }

  const full = dto as MealDbMealDto;
  return {
    id,
    title,
    thumbnailUrl: cleanString(dto.strMealThumb) ?? '',
    category: cleanString(full.strCategory),
    area: cleanString(full.strArea),
    tags: parseTags(full.strTags),
  };
};

/** Maps a raw full TheMealDB meal DTO into a normalized `RecipeDetail`. */
export const mapMealDtoToDetail = (
  dto: MealDbMealDto,
  cachedAt: string = new Date().toISOString(),
): RecipeDetail | null => {
  const summary = mapMealDtoToSummary(dto);
  if (!summary) {
    return null;
  }

  const instructions = cleanString(dto.strInstructions) ?? '';

  return {
    ...summary,
    instructions,
    steps: parseInstructionsToSteps(instructions),
    ingredients: extractIngredients(dto),
    youtubeUrl: cleanString(dto.strYoutube),
    sourceUrl: cleanString(dto.strSource),
    cachedAt,
  };
};

/** Maps raw category DTOs into deduplicated, non-empty `RecipeCategory[]`. */
export const mapCategoryDtos = (
  dtos: readonly MealDbCategoryDto[],
): readonly RecipeCategory[] =>
  deduplicateByName(
    dtos
      .map((dto) => cleanString(dto.strCategory))
      .filter((name): name is string => Boolean(name)),
  ).map((name) => ({ name }));

/** Maps raw area/cuisine DTOs into deduplicated, non-empty `RecipeArea[]`. */
export const mapAreaDtos = (
  dtos: readonly MealDbAreaDto[],
): readonly RecipeArea[] =>
  deduplicateByName(
    dtos
      .map((dto) => cleanString(dto.strArea))
      .filter((name): name is string => Boolean(name)),
  ).map((name) => ({ name }));
