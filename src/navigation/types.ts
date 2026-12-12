import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Unauthenticated flow mapped directly to Figma Auth screens (01–05).
 */
export type AuthStackParamList = {
  Welcome: undefined;
  Login: { prefillUsername?: string } | undefined;
  Register: undefined;
  ResetPassword: undefined;
  CheckEmail: { email: string };
};

/**
 * Authenticated bottom tabs preserving all 4 Figma tabs (Discover, Explore, Saved, Profile).
 */
export type MainTabParamList = {
  Discover: undefined;
  Explore: undefined;
  Saved: undefined;
  Profile: undefined;
};

/**
 * Authenticated main stack wrapping `MainTabs` + focused recipe & search flows.
 * `RecipeDetails` and `CookingMode` receive a strongly typed `recipeId: string`
 * and load full details independently through Redux (`loadRecipeDetail`).
 */
export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  SearchResults:
    | {
        initialQuery?: string;
        category?: string;
        area?: string;
      }
    | undefined;
  FilterRecipes:
    | {
        activeCategory?: string | null;
        activeArea?: string | null;
      }
    | undefined;
  RecipeDetails: { recipeId: string };
  CookingMode: { recipeId: string };
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainStackScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<MainStackParamList>
  >;
