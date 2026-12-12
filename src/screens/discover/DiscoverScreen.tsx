import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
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
  FeaturedRecipeCard,
  OfflineBanner,
  RecipeCard,
  SearchBar,
  resolveTextStyle,
} from '../../components';
import { selectCurrentUser } from '../../features/auth';
import {
  dismissBackOnlineBanner,
  selectIsOnline,
  selectShowBackOnlineBanner,
} from '../../features/connectivity';
import {
  selectFavouritesById,
  toggleFavourite,
} from '../../features/favourites';
import {
  loadDiscoverRecipes,
  loadRecipeDetail,
  loadRecipeTaxonomy,
  selectDiscoverError,
  selectDiscoverRecipes,
  selectDiscoverStatus,
  selectFeaturedRecipe,
  selectRecipeCategories,
  selectWeeknightRecipes,
} from '../../features/recipes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors, layout, radius, screenTypography, spacing } from '../../theme';
import type { RecipeSummary } from '../../types';
import {
  formatRecipeCategoryOverline,
  formatRecipeMeta,
} from '../../utils/formatRecipeMeta';

const MAX_QUICK_CATEGORIES = 6;

/**
 * Rasa Discover Screen — mapped to Figma:
 * - `06 · Discover` (2:22)
 * - `18 · Discover · Offline` (2:70)
 * - `Discover · Back online` (2:1837)
 */
export function DiscoverScreen({
  navigation,
}: MainTabScreenProps<'Discover'>) {
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const user = useAppSelector(selectCurrentUser);
  const isOnline = useAppSelector(selectIsOnline);
  const showBackOnlineBanner = useAppSelector(selectShowBackOnlineBanner);

  const discoverItems = useAppSelector(selectDiscoverRecipes);
  const featuredRecipe = useAppSelector(selectFeaturedRecipe);
  const weeknightRecipes = useAppSelector(selectWeeknightRecipes);
  const discoverStatus = useAppSelector(selectDiscoverStatus);
  const discoverError = useAppSelector(selectDiscoverError);
  const categories = useAppSelector(selectRecipeCategories);
  const detailsById = useAppSelector((state) => state.recipes.detailsById);
  const favouritesById = useAppSelector(selectFavouritesById);

  const displayName = user?.firstName?.trim() || user?.username || 'Chef';

  useEffect(() => {
    if (isOnline && discoverStatus === 'idle') {
      void dispatch(loadDiscoverRecipes());
      void dispatch(loadRecipeTaxonomy());
    }
  }, [dispatch, isOnline, discoverStatus]);

  useEffect(() => {
    if (!showBackOnlineBanner) {
      return;
    }
    const timer = setTimeout(() => {
      dispatch(dismissBackOnlineBanner());
    }, 4000);
    return () => clearTimeout(timer);
  }, [dispatch, showBackOnlineBanner]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await dispatch(loadDiscoverRecipes({ force: true })).unwrap();
      if (categories.length === 0) {
        void dispatch(loadRecipeTaxonomy());
      }
    } catch {
      // Cached recipes remain intact in Redux on failure.
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch, categories.length]);

  const handleOpenRecipe = useCallback(
    (recipeId: string) => {
      navigation.navigate('RecipeDetails', { recipeId });
    },
    [navigation],
  );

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
        // Ignore if detail lookup fails; offline state is preserved.
      }
    },
    [detailsById, dispatch, favouritesById, isOnline],
  );

  const quickCategories = categories.slice(0, MAX_QUICK_CATEGORIES);
  const isInitialLoading =
    discoverStatus === 'loading' && discoverItems.length === 0;
  const isEmptyAfterLoad =
    !isInitialLoading && discoverItems.length === 0 && !discoverError;
  const isBlockingError =
    !isInitialLoading && discoverItems.length === 0 && Boolean(discoverError);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={colors.action}
            colors={[colors.action]}
          />
        }
      >
        {isOnline ? (
          <View style={styles.greetingRow}>
            <View style={styles.greetingTextGroup}>
              <Text style={styles.eyebrow}>GOOD FOOD, GOOD MOOD</Text>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                {`Hello, ${displayName}.`}
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel="Open Profile"
              testID="discover-profile-button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon
                name="user"
                size={layout.iconSize}
                color={colors.ink}
              />
            </Pressable>
          </View>
        ) : (
          <View style={styles.offlineHeaderRow}>
            <Text style={styles.offlineTitle}>
              {'Still something\ndelicious here.'}
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel="Open Profile"
              testID="discover-offline-profile-button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon
                name="user"
                size={layout.iconSize}
                color={colors.ink}
              />
            </Pressable>
          </View>
        )}

        {!isOnline ? (
          <OfflineBanner variant="offline" testID="discover-offline-banner" />
        ) : showBackOnlineBanner ? (
          <Pressable
            onPress={() => dispatch(dismissBackOnlineBanner())}
            accessibilityRole="button"
            accessibilityLabel="Dismiss back online notice"
          >
            <OfflineBanner
              variant="reconnected"
              testID="discover-reconnected-banner"
            />
          </Pressable>
        ) : null}

        <SearchBar
          value=""
          editable={isOnline}
          placeholder={
            isOnline
              ? 'Search recipes, ingredients…'
              : 'Search requires an internet connection'
          }
          onPress={
            isOnline ? () => navigation.navigate('SearchResults') : undefined
          }
          testID="discover-search-bar"
        />

        {isOnline ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <CategoryChip
              label="For you"
              selected
              onPress={() => {
                void handleRefresh();
              }}
              testID="discover-chip-for-you"
            />
            {quickCategories.map((cat) => (
              <CategoryChip
                key={cat.name}
                label={cat.name}
                selected={false}
                onPress={() =>
                  navigation.navigate('SearchResults', { category: cat.name })
                }
                testID={`discover-chip-${cat.name.toLowerCase()}`}
              />
            ))}
          </ScrollView>
        ) : null}

        {isInitialLoading ? (
          <View style={styles.stateBox} testID="discover-loading">
            <ActivityIndicator size="small" color={colors.action} />
            <Text style={styles.stateText}>Loading today’s recipes…</Text>
          </View>
        ) : isBlockingError ? (
          <View style={styles.stateBox} testID="discover-error">
            <Text style={styles.stateHeading}>Couldn’t load recipes</Text>
            <Text style={styles.stateText}>{discoverError}</Text>
            <AppButton
              label="Try again"
              variant="primary"
              onPress={() => {
                void handleRefresh();
              }}
            />
          </View>
        ) : isEmptyAfterLoad ? (
          <View style={styles.stateBox} testID="discover-empty">
            <Text style={styles.stateHeading}>No recipes cached yet</Text>
            <Text style={styles.stateText}>
              {isOnline
                ? 'Pull down or tap refresh to load fresh recipes.'
                : 'Connect to the internet once to load recipes for offline cooking.'}
            </Text>
            <AppButton
              label="Refresh"
              variant="secondary"
              onPress={() => {
                void handleRefresh();
              }}
            />
          </View>
        ) : isOnline ? (
          <>
            {featuredRecipe ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>On the menu today</Text>
                <View style={styles.cardWrapper}>
                  <FeaturedRecipeCard
                    title={featuredRecipe.title}
                    meta={formatRecipeMeta(featuredRecipe)}
                    categoryLabel={formatRecipeCategoryOverline(featuredRecipe)}
                    imageSource={{ uri: featuredRecipe.thumbnailUrl }}
                    onPress={() => handleOpenRecipe(featuredRecipe.id)}
                    testID="discover-featured-card"
                  />
                  <View style={styles.featuredFavouriteBadge}>
                    <FavouriteButton
                      isFavourite={Boolean(favouritesById[featuredRecipe.id])}
                      onPress={() => {
                        void handleToggleFavourite(featuredRecipe);
                      }}
                      testID="discover-featured-favourite"
                    />
                  </View>
                </View>
              </View>
            ) : null}

            {weeknightRecipes.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.weeknightTitle}>Weeknight favourites</Text>
                <View style={styles.listStack}>
                  {weeknightRecipes.map((recipe) => {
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
                          onPress={() => handleOpenRecipe(recipe.id)}
                          style={styles.listCardWithFav}
                          testID={`discover-recipe-${recipe.id}`}
                        />
                        <View style={styles.listFavouriteOverlay}>
                          <FavouriteButton
                            isFavourite={isFav}
                            onPress={() => {
                              void handleToggleFavourite(recipe);
                            }}
                            testID={`discover-favourite-${recipe.id}`}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <Text style={styles.footerCaption}>
              Fresh ideas, selected for your everyday.
            </Text>
          </>
        ) : (
          <View style={styles.section}>
            <View style={styles.offlineListHeader}>
              <Text style={styles.sectionTitle}>Recently loaded</Text>
              <Text style={styles.offlineCount}>
                {`${discoverItems.length} ${discoverItems.length === 1 ? 'recipe' : 'recipes'} · Full instructions ready to read`}
              </Text>
            </View>

            <View style={styles.listStack}>
              {discoverItems.map((recipe) => {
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
                      onPress={() => handleOpenRecipe(recipe.id)}
                      style={styles.listCardWithFav}
                      testID={`discover-offline-recipe-${recipe.id}`}
                    />
                    <View style={styles.listFavouriteOverlay}>
                      <FavouriteButton
                        isFavourite={isFav}
                        onPress={() => {
                          void handleToggleFavourite(recipe);
                        }}
                        disabled={!isOfflineReady}
                        testID={`discover-offline-favourite-${recipe.id}`}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            <AppButton
              label="Try refreshing"
              variant="secondary"
              onPress={() => {
                void handleRefresh();
              }}
              loading={isRefreshing}
              testID="discover-offline-refresh-button"
            />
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
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  greetingTextGroup: {
    flex: 1,
    gap: spacing[2],
  },
  eyebrow: {
    ...resolveTextStyle(screenTypography.overlineBold, colors.action),
  },
  greetingTitle: {
    ...resolveTextStyle(screenTypography.greeting, colors.ink),
  },
  offlineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[12],
  },
  offlineTitle: {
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
  chipsRow: {
    gap: spacing[8],
    paddingRight: spacing[8],
  },
  section: {
    gap: spacing[16],
  },
  sectionTitle: {
    ...resolveTextStyle(screenTypography.sectionSubheading, colors.ink),
  },
  weeknightTitle: {
    ...resolveTextStyle(screenTypography.weeknightHeading, colors.ink),
  },
  offlineListHeader: {
    gap: spacing[4],
  },
  offlineCount: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
  },
  listStack: {
    gap: spacing[12],
  },
  cardWrapper: {
    position: 'relative',
  },
  featuredFavouriteBadge: {
    position: 'absolute',
    top: spacing[12],
    right: spacing[12],
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
  },
  listCardWithFav: {
    paddingRight: layout.minTouchTarget + spacing[8],
  },
  listFavouriteOverlay: {
    position: 'absolute',
    right: spacing[4],
    top: (layout.listCardHeight - layout.minTouchTarget) / 2,
  },
  footerCaption: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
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
});
