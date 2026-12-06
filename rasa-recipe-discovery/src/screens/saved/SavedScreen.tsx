import { useEffect, useMemo, useState } from 'react';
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
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import {
  clearLastRemovedFavourite,
  hydrateFavourites,
  removeFavourite,
  selectFavouritesHydrated,
  selectFavouritesList,
  selectLastRemovedFavourite,
  undoRemoveFavourite,
} from '../../features/favourites';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  colors,
  layout,
  radius,
  screenTypography,
  spacing,
} from '../../theme';
import { formatRecipeMeta } from '../../utils/formatRecipeMeta';

/**
 * Rasa Saved / Favourites Screen — mapped to Figma:
 * - `16 · Favourites` (2:62)
 * - `17 · Favourites · Empty` (2:66)
 * - `22 · Favourites · Removed` (2:86)
 * - `Offline · Favourites` (2:1604)
 */
export function SavedScreen({ navigation }: MainTabScreenProps<'Saved'>) {
  const dispatch = useAppDispatch();
  const isOnline = useAppSelector(selectIsOnline);
  const favourites = useAppSelector(selectFavouritesList);
  const hydrated = useAppSelector(selectFavouritesHydrated);
  const lastRemoved = useAppSelector(selectLastRemovedFavourite);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) {
      void dispatch(hydrateFavourites());
    }
  }, [dispatch, hydrated]);

  useEffect(() => {
    return () => {
      dispatch(clearLastRemovedFavourite());
    };
  }, [dispatch]);

  const savedCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of favourites) {
      if (item.category?.trim()) {
        set.add(item.category.trim());
      }
    }
    return Array.from(set);
  }, [favourites]);

  const effectiveCategory =
    selectedCategory && savedCategories.includes(selectedCategory)
      ? selectedCategory
      : null;

  const visibleFavourites = useMemo(() => {
    if (!effectiveCategory) {
      return favourites;
    }
    return favourites.filter(
      (item) => item.category?.trim() === effectiveCategory,
    );
  }, [favourites, effectiveCategory]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingGroup}>
          <Text style={styles.pageTitle}>Your little cookbook.</Text>
          <Text
            style={
              favourites.length > 0
                ? styles.countSubtitleActive
                : styles.countSubtitleEmpty
            }
            testID="saved-count-label"
          >
            {favourites.length > 0
              ? `${favourites.length} ${favourites.length === 1 ? 'favourite' : 'favourites'} · All available offline`
              : '0 favourites'}
          </Text>
        </View>

        {!isOnline ? (
          <OfflineBanner variant="offline" testID="saved-offline-banner" />
        ) : null}

        {lastRemoved ? (
          <View
            style={styles.undoBanner}
            accessibilityRole="alert"
            testID="saved-undo-banner"
          >
            <Text style={styles.undoText} numberOfLines={1}>
              {`Removed “${lastRemoved.title}”.`}
            </Text>
            <Pressable
              onPress={() => {
                void dispatch(undoRemoveFavourite());
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Undo remove favourite"
              testID="saved-undo-button"
              style={({ pressed }) => (pressed ? styles.pressed : undefined)}
            >
              <Text style={styles.undoAction}>Undo</Text>
            </Pressable>
          </View>
        ) : null}

        {!hydrated ? (
          <View style={styles.loadingBox} testID="saved-loading">
            <ActivityIndicator size="small" color={colors.action} />
            <Text style={styles.loadingText}>Loading your cookbook…</Text>
          </View>
        ) : favourites.length === 0 ? (
          <View style={styles.emptyContainer} testID="saved-empty-state">
            <AppIcon name="heart" size={layout.iconSize} color={colors.ink} />
            <Text style={styles.emptyTitle}>{'Save a little\ninspiration.'}</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart on a recipe to keep it here. Your favourites will be
              ready offline, too.
            </Text>
            <AppButton
              label="Explore Discover"
              variant="primary"
              onPress={() => navigation.navigate('Discover')}
              testID="saved-empty-discover-button"
            />
          </View>
        ) : (
          <>
            {savedCategories.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                <CategoryChip
                  label="All saved"
                  selected={effectiveCategory === null}
                  onPress={() => setSelectedCategory(null)}
                  testID="saved-filter-all"
                />
                {savedCategories.map((category) => (
                  <CategoryChip
                    key={category}
                    label={category}
                    selected={effectiveCategory === category}
                    onPress={() => setSelectedCategory(category)}
                    testID={`saved-filter-${category.toLowerCase()}`}
                  />
                ))}
              </ScrollView>
            ) : null}

            <View style={styles.listStack}>
              {visibleFavourites.map((recipe) => (
                <View key={recipe.id} style={styles.cardWrapper}>
                  <RecipeCard
                    title={recipe.title}
                    meta={formatRecipeMeta(recipe)}
                    imageSource={{ uri: recipe.thumbnailUrl }}
                    availableOffline
                    onPress={() =>
                      navigation.navigate('RecipeDetails', {
                        recipeId: recipe.id,
                      })
                    }
                    style={styles.listCardWithFav}
                    testID={`saved-recipe-${recipe.id}`}
                  />
                  <View style={styles.listFavouriteOverlay}>
                    <FavouriteButton
                      isFavourite
                      onPress={() => {
                        void dispatch(removeFavourite(recipe.id));
                      }}
                      testID={`saved-remove-${recipe.id}`}
                    />
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.reassuranceRow}>
              <AppIcon
                name="download"
                size={layout.iconSize}
                color={colors.ink}
              />
              <Text style={styles.reassuranceText}>
                Saved here. Ready wherever you cook.
              </Text>
            </View>
          </>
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
  headingGroup: {
    gap: spacing[8],
  },
  pageTitle: {
    ...resolveTextStyle(screenTypography.pageTitle, colors.ink),
  },
  countSubtitleActive: {
    ...resolveTextStyle(screenTypography.body, colors.green),
  },
  countSubtitleEmpty: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  undoBanner: {
    backgroundColor: colors.soft,
    borderRadius: radius.sm,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
  },
  undoText: {
    flex: 1,
    ...resolveTextStyle(screenTypography.chipInactive, colors.green),
  },
  undoAction: {
    ...resolveTextStyle(screenTypography.chipActive, colors.action),
  },
  pressed: {
    opacity: 0.7,
  },
  chipsRow: {
    gap: spacing[8],
    paddingRight: spacing[8],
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
  reassuranceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  reassuranceText: {
    flex: 1,
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
  },
  emptyContainer: {
    paddingTop: spacing[48],
    gap: spacing[20],
  },
  emptyTitle: {
    ...resolveTextStyle(screenTypography.pageTitle, colors.ink),
  },
  emptySubtitle: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
  loadingBox: {
    paddingVertical: spacing[32],
    alignItems: 'center',
    gap: spacing[12],
  },
  loadingText: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
});
