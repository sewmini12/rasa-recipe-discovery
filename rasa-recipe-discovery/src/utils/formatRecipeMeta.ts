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

const STANDALONE_STEP_MARKER = /^(?:step\s*)?\d+\s*[.):\-]*$/i;
const LEADING_STEP_PREFIX = /^(?:(?:step\s*)?\d+\s*[.):\-]+\s*|step\s+\d+\s+|[-•*]\s+)/i;
const HAS_LETTER = /[a-zA-Z]/;

/**
 * Splits TheMealDB raw instruction text into clean numbered `CookingStep` items.
 * - Handles CRLF/LF newline-separated instructions and numbered prefixes.
 * - Drops standalone numeric markers (e.g. `"1"`, `"2."`, `"STEP 1"`) and empty fragments.
 * - Preserves original API wording without rewriting source text.
 */
export const parseInstructionsToSteps = (
  rawInstructions: string,
): readonly CookingStep[] => {
  const normalized = rawInstructions.replace(/\r\n?/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const rawChunks = normalized
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !STANDALONE_STEP_MARKER.test(line))
    .map((line) => line.replace(LEADING_STEP_PREFIX, '').trim())
    .filter((line) => line.length > 0 && HAS_LETTER.test(line));

  if (rawChunks.length === 0) {
    return [];
  }

  // If TheMealDB returned a single dense paragraph, split into readable sentences.
  const chunks =
    rawChunks.length === 1 && rawChunks[0].length > 220
      ? rawChunks[0]
          .split(/(?<=[.!?])\s+(?=[A-Z])/)
          .map((sentence) => sentence.trim())
          .filter((sentence) => sentence.length > 0 && HAS_LETTER.test(sentence))
      : rawChunks;

  return chunks.map((instruction, index) => ({
    stepNumber: index + 1,
    instruction,
  }));
};
