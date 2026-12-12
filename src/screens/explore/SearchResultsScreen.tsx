import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  AppIcon,
  CategoryChip,
  FavouriteButton,
  OfflineBanner,
  RecipeCard,
  SearchBar,
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import {
  selectFavouritesById,
  toggleFavourite,
} from '../../features/favourites';
import {
  clearSearchAndFilters,
  filterRecipesByArea,
  filterRecipesByCategory,
  loadRecipeDetail,
  searchRecipes,
  selectActiveArea,
  selectActiveCategory,
  selectSearchError,
  selectSearchQuery,
  selectSearchResults,
  selectSearchStatus,
} from '../../features/recipes';
import type { MainStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors, layout, screenTypography, spacing } from '../../theme';
import type { RecipeSummary } from '../../types';
import { formatRecipeMeta } from '../../utils/formatRecipeMeta';

const SUGGESTED_SEARCHES = ['Pasta', 'Salmon', 'Chicken', 'Curry'] as const;

/**
 * Rasa Search Results Screen — mapped to Figma `08 · Search results` (2:30)
 * and `10 · No results` (2:38).
 */
export function SearchResultsScreen({
  navigation,
  route,
}: MainStackScreenProps<'SearchResults'>) {
  const dispatch = useAppDispatch();
  const isOnline = useAppSelector(selectIsOnline);

  const searchResults = useAppSelector(selectSearchResults);
  const searchStatus = useAppSelector(selectSearchStatus);
  const searchError = useAppSelector(selectSearchError);
  const storeQuery = useAppSelector(selectSearchQuery);
  const activeCategory = useAppSelector(selectActiveCategory);
  const activeArea = useAppSelector(selectActiveArea);
  const detailsById = useAppSelector((state) => state.recipes.detailsById);
  const favouritesById = useAppSelector(selectFavouritesById);

  const initialQuery = route.params?.initialQuery ?? '';
  const routeCategory = route.params?.category;
  const routeArea = route.params?.area;
  const paramKey = `${initialQuery}|${routeCategory ?? ''}|${routeArea ?? ''}`;

  const [inputState, setInputState] = useState({
    paramKey,
    text: routeCategory || routeArea ? '' : initialQuery || storeQuery,
  });

  const inputText =
    inputState.paramKey === paramKey
      ? inputState.text
      : routeCategory || routeArea
        ? ''
        : initialQuery;

  const setInputText = useCallback(
    (text: string) => {
      setInputState({ paramKey, text });
    },
    [paramKey],
  );

  const lastDispatchedKeyRef = useRef<string | null>(null);

  // Sync incoming navigation params once per distinct param combination.
  useEffect(() => {
    if (lastDispatchedKeyRef.current === paramKey) {
      return;
    }

    if (routeCategory) {
      lastDispatchedKeyRef.current = paramKey;
      if (isOnline) {
        void dispatch(filterRecipesByCategory(routeCategory));
      }
      return;
    }

    if (routeArea) {
      lastDispatchedKeyRef.current = paramKey;
      if (isOnline) {
        void dispatch(filterRecipesByArea(routeArea));
      }
      return;
    }

    if (initialQuery.trim().length > 0) {
      lastDispatchedKeyRef.current = paramKey;
      if (isOnline) {
        void dispatch(searchRecipes(initialQuery.trim()));
      }
    }
  }, [dispatch, initialQuery, isOnline, paramKey, routeArea, routeCategory]);

  const executeSearch = useCallback(
    (queryToRun: string) => {
      const trimmed = queryToRun.trim();
      if (!trimmed) {
        lastDispatchedKeyRef.current = null;
        dispatch(clearSearchAndFilters());
        return;
      }

      if (!isOnline) {
        return;
      }

      const key = `search:${trimmed.toLowerCase()}`;
      if (lastDispatchedKeyRef.current === key && searchStatus === 'loading') {
        return;
      }
      lastDispatchedKeyRef.current = key;
      void dispatch(searchRecipes(trimmed));
    },
    [dispatch, isOnline, searchStatus],
  );

  const handleClearSearch = () => {
    setInputText('');
    lastDispatchedKeyRef.current = null;
    dispatch(clearSearchAndFilters());
    navigation.setParams({
      initialQuery: undefined,
      category: undefined,
      area: undefined,
    });
  };

  const handleOpenFilter = () => {
    navigation.navigate('FilterRecipes', {
      activeCategory,
      activeArea,
    });
  };

  const handleToggleFavourite = useCallback(
    async (recipe: RecipeSummary) => {
      const existingDetail =
        detailsById[recipe.id] ?? favouritesById[recipe.id];
      if (existingDetail) {
        void dispatch(toggleFavourite(existingDetail));
        return;
      }
      if (!isOnline) {
        return;
      }
      try {
        const fetched = await dispatch(
          loadRecipeDetail({ recipeId: recipe.id }),
        ).unwrap();
        void dispatch(toggleFavourite(fetched));
      } catch {
        // Preserve existing state on failure.
      }
    },
    [detailsById, dispatch, favouritesById, isOnline],
  );

  const isLoading = searchStatus === 'loading';
  const hasActiveFilterOrQuery = Boolean(
    activeCategory || activeArea || storeQuery.trim().length > 0,
  );
  const isNoResults =
    searchStatus === 'succeeded' &&
    hasActiveFilterOrQuery &&
    searchResults.length === 0;
  const isError = searchStatus === 'failed' && Boolean(searchError);

  const headingText = isNoResults
    ? 'Nothing simmering.'
    : activeCategory
      ? activeCategory
      : activeArea
        ? `${activeArea} cuisine`
        : storeQuery.trim().length > 0
          ? `“${storeQuery.trim()}”`
          : 'Search recipes';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            testID="search-back-button"
            style={({ pressed }) => [
              styles.iconButton,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
          </Pressable>

          <Text style={styles.pageTitle} numberOfLines={1}>
            {headingText}
          </Text>

          <Pressable
            onPress={handleOpenFilter}
            accessibilityRole="button"
            accessibilityLabel="Filter recipes"
            testID="search-filter-button"
            style={({ pressed }) => [
              styles.iconButton,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <AppIcon name="filter" size={layout.iconSize} color={colors.ink} />
          </Pressable>
        </View>

        {!isOnline ? (
          <OfflineBanner
            variant="offline"
            subtitle="Live search and filters need an internet connection. Previously loaded results remain visible."
            testID="search-offline-banner"
          />
        ) : null}

        <SearchBar
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={() => executeSearch(inputText)}
          onClear={handleClearSearch}
          editable={isOnline}
          autoFocus={!routeCategory && !routeArea && !initialQuery}
          placeholder={
            isOnline
              ? 'Search recipes, ingredients…'
              : 'Search requires an internet connection'
          }
          testID="search-input-bar"
        />

        {activeCategory || activeArea ? (
          <View style={styles.appliedFiltersRow}>
            {activeCategory ? (
              <CategoryChip
                label={activeCategory}
                selected
                onPress={handleOpenFilter}
                testID="search-active-category-chip"
              />
            ) : null}
            {activeArea ? (
              <CategoryChip
                label={activeArea}
                selected
                onPress={handleOpenFilter}
                testID="search-active-area-chip"
              />
            ) : null}
            <CategoryChip
              label="Clear filter"
              selected={false}
              onPress={handleClearSearch}
              testID="search-clear-filter-chip"
            />
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.stateBox} testID="search-loading">
            <ActivityIndicator size="small" color={colors.action} />
            <Text style={styles.stateText}>Searching recipes…</Text>
          </View>
        ) : isError ? (
          <View style={styles.stateBox} testID="search-error">
            <Text style={styles.stateHeading}>Search couldn’t complete</Text>
            <Text style={styles.stateText}>{searchError}</Text>
            {isOnline && inputText.trim().length > 0 ? (
              <AppButton
                label="Try again"
                variant="primary"
                onPress={() => executeSearch(inputText)}
              />
            ) : null}
          </View>
        ) : isNoResults ? (
          <View style={styles.noResultsContainer} testID="search-no-results">
            <AppIcon name="search" size={layout.iconSize} color={colors.ink} />
            <Text style={styles.noResultsTitle}>No recipes found</Text>
            <Text style={styles.noResultsCopy}>
              Try a different ingredient or loosen your filters. Something
              delicious is out there.
            </Text>
            <AppButton
              label="Explore cuisines"
              variant="primary"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Explore' })
              }
              testID="search-no-results-explore-button"
            />

            <View style={styles.suggestionsBlock}>
              <Text style={styles.suggestionsLabel}>TRY SOMETHING SIMPLE</Text>
              <View style={styles.suggestionsRow}>
                {SUGGESTED_SEARCHES.map((term) => (
                  <CategoryChip
                    key={term}
                    label={term}
                    selected={false}
                    disabled={!isOnline}
                    onPress={() => {
                      setInputText(term);
                      executeSearch(term);
                    }}
                    testID={`search-suggestion-${term.toLowerCase()}`}
                  />
                ))}
              </View>
            </View>
          </View>
        ) : searchResults.length > 0 ? (
          <>
            <Text style={styles.resultsCount}>
              {`${searchResults.length} ${searchResults.length === 1 ? 'recipe' : 'recipes'} to make your day`}
            </Text>

            <View style={styles.listStack}>
              {searchResults.map((recipe) => {
                const isOfflineReady = Boolean(
                  detailsById[recipe.id] || favouritesById[recipe.id],
                );
                const isFav = Boolean(favouritesById[recipe.id]);

                return (
                  <View key={recipe.id} style={styles.cardWrapper}>
                    <RecipeCard
                      title={recipe.title}
                      meta={formatRecipeMeta(recipe)}
                      imageSource={{ uri: recipe.thumbnailUrl }}
                      availableOffline={isOfflineReady}
                      onPress={() =>
                        navigation.navigate('RecipeDetails', {
                          recipeId: recipe.id,
                        })
                      }
                      style={styles.listCardWithFav}
                      testID={`search-result-${recipe.id}`}
                    />
                    <View style={styles.listFavouriteOverlay}>
                      <FavouriteButton
                        isFavourite={isFav}
                        onPress={() => {
                          void handleToggleFavourite(recipe);
                        }}
                        disabled={!isOnline && !isOfflineReady}
                        testID={`search-favourite-${recipe.id}`}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <View style={styles.suggestionsBlock} testID="search-initial-prompt">
            <Text style={styles.suggestionsLabel}>TRY SOMETHING SIMPLE</Text>
            <View style={styles.suggestionsRow}>
              {SUGGESTED_SEARCHES.map((term) => (
                <CategoryChip
                  key={term}
                  label={term}
                  selected={false}
                  disabled={!isOnline}
                  onPress={() => {
                    setInputText(term);
                    executeSearch(term);
                  }}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scroll: {
    flex: 1,
  },
  body: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    paddingBottom: spacing[24],
    gap: spacing[20],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  pageTitle: {
    flex: 1,
    ...resolveTextStyle(screenTypography.pageTitle, colors.ink),
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  appliedFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  resultsCount: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
  },
  listStack: {
    gap: spacing[12],
  },
  cardWrapper: {
    position: 'relative',
  },
  listCardWithFav: {
    paddingRight: layout.minTouchTarget + spacing[8],
  },
  listFavouriteOverlay: {
    position: 'absolute',
    right: spacing[4],
    top: (layout.listCardHeight - layout.minTouchTarget) / 2,
  },
  stateBox: {
    paddingVertical: spacing[32],
    alignItems: 'center',
    gap: spacing[12],
  },
  stateHeading: {
    ...resolveTextStyle(screenTypography.sectionSubheading, colors.ink),
    textAlign: 'center',
  },
  stateText: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
    textAlign: 'center',
  },
  noResultsContainer: {
    paddingTop: spacing[32],
    gap: spacing[16],
  },
  noResultsTitle: {
    ...resolveTextStyle(screenTypography.emptyHeading, colors.ink),
  },
  noResultsCopy: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
  suggestionsBlock: {
    paddingTop: spacing[8],
    gap: spacing[12],
  },
  suggestionsLabel: {
    ...resolveTextStyle(screenTypography.tabLabelActive, colors.muted),
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
});
