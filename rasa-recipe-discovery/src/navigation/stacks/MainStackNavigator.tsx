import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FilterRecipesScreen, SearchResultsScreen } from '../../screens/explore';
import {
  CookingModeScreen,
  RecipeDetailsScreen,
} from '../../screens/recipe-details';
import { colors } from '../../theme';
import { MainTabNavigator } from '../MainTabNavigator';
import type { MainStackParamList } from '../types';

const Stack = createNativeStackNavigator<MainStackParamList>();

/**
 * Authenticated application stack wrapping `MainTabs` and focused recipe flows
 * (`SearchResults`, `FilterRecipes`, `RecipeDetails`, `CookingMode`).
 */
export function MainStackNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.cream },
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
      <Stack.Screen name="FilterRecipes" component={FilterRecipesScreen} />
      <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} />
      <Stack.Screen name="CookingMode" component={CookingModeScreen} />
    </Stack.Navigator>
  );
}
