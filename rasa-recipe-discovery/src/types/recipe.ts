/**
 * Normalized recipe and favourite domain models used throughout Rasa.
 */

export interface IngredientItem {
  readonly name: string;
  readonly measure: string;
}

export interface CookingStep {
  readonly stepNumber: number;
  readonly instruction: string;
}

export interface RecipeSummary {
  readonly id: string;
  readonly title: string;
  readonly thumbnailUrl: string;
  readonly category?: string;
  readonly area?: string;
  readonly tags: readonly string[];
}

export interface RecipeDetail extends RecipeSummary {
  readonly instructions: string;
  readonly steps: readonly CookingStep[];
  readonly ingredients: readonly IngredientItem[];
  readonly youtubeUrl?: string;
  readonly sourceUrl?: string;
  /** ISO-8601 timestamp indicating when this detail record was fetched/cached. */
  readonly cachedAt: string;
}

export interface FavouriteRecipe extends RecipeDetail {
  /** ISO-8601 timestamp indicating when the user saved this recipe. */
  readonly savedAt: string;
}

export interface RecipeCategory {
  readonly name: string;
}

export interface RecipeArea {
  readonly name: string;
}

export interface CachedRecipeList {
  readonly items: readonly RecipeSummary[];
  readonly cachedAt: string;
}
