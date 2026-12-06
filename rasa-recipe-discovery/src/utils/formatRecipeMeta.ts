import type { CookingStep, RecipeSummary } from '../types';

/**
 * Formats a concise metadata string for `RecipeCard` and `FeaturedRecipeCard`
 * (e.g. `"Italian · Pasta"` or `"Mediterranean"`).
 */
export const formatRecipeMeta = (
  recipe: Pick<RecipeSummary, 'area' | 'category'>,
): string => {
  const parts = [recipe.area, recipe.category]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));

  return parts.length > 0 ? parts.join(' · ') : 'Everyday recipe';
};

/**
 * Formats an uppercase overline label for `FeaturedRecipeCard`
 * (e.g. `"ITALIAN  /  PASTA"`).
 */
export const formatRecipeCategoryOverline = (
  recipe: Pick<RecipeSummary, 'area' | 'category' | 'tags'>,
): string => {
  const parts: string[] = [];
  if (recipe.area?.trim()) {
    parts.push(recipe.area.trim().toUpperCase());
  }
  if (recipe.category?.trim()) {
    parts.push(recipe.category.trim().toUpperCase());
  } else if (recipe.tags.length > 0) {
    parts.push(recipe.tags[0].trim().toUpperCase());
  }

  return parts.length > 0 ? parts.join('  /  ') : 'FEATURED RECIPE';
};

/**
 * Splits TheMealDB raw instruction text into clean numbered `CookingStep` items.
 * Handles CRLF/LF paragraph breaks and strips redundant leading step numbers.
 */
export const parseInstructionsToSteps = (
  rawInstructions: string,
): readonly CookingStep[] => {
  const normalized = rawInstructions.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const rawChunks = normalized
    .split(/\n+/)
    .map((chunk) => chunk.replace(/^\s*(?:step\s*)?\d+[.):\-\s]+/i, '').trim())
    .filter((chunk) => chunk.length > 0);

  // If TheMealDB returned a single dense paragraph, split into readable sentences.
  const chunks =
    rawChunks.length === 1 && rawChunks[0].length > 220
      ? rawChunks[0]
          .split(/(?<=[.!?])\s+(?=[A-Z])/)
          .map((sentence) => sentence.trim())
          .filter((sentence) => sentence.length > 0)
      : rawChunks;

  return chunks.map((instruction, index) => ({
    stepNumber: index + 1,
    instruction,
  }));
};
