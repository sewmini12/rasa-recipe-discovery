import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  AppButton,
  AppIcon,
  CategoryChip,
  OfflineBanner,
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import {
  clearSearchAndFilters,
  loadRecipeTaxonomy,
  selectRecipeAreas,
  selectRecipeCategories,
  selectTaxonomyStatus,
} from '../../features/recipes';
import type { MainStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors, layout, screenTypography, spacing } from '../../theme';

/**
 * Rasa Filter Recipes Screen — mapped to Figma `09 · Filter recipes` (2:34).
 *
 * TheMealDB supports independent filtering by Category (`/filter.php?c=`) or
 * Cuisine/Area (`/filter.php?a=`), not combined server-side intersection.
 * Selecting a category clears any selected cuisine (and vice versa) so filter
 * behaviour is transparent and accurate.
 */
export function FilterRecipesScreen({
  navigation,
  route,
}: MainStackScreenProps<'FilterRecipes'>) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const isOnline = useAppSelector(selectIsOnline);

  const categories = useAppSelector(selectRecipeCategories);
  const areas = useAppSelector(selectRecipeAreas);
  const taxonomyStatus = useAppSelector(selectTaxonomyStatus);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    route.params?.activeCategory ?? null,
  );
  const [selectedArea, setSelectedArea] = useState<string | null>(
    route.params?.activeArea ?? null,
  );

  useEffect(() => {
    if (isOnline && taxonomyStatus === 'idle') {
      void dispatch(loadRecipeTaxonomy());
    }
  }, [dispatch, isOnline, taxonomyStatus]);

  const handleSelectCategory = (name: string) => {
    if (selectedCategory === name) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(name);
      setSelectedArea(null);
    }
  };

  const handleSelectArea = (name: string) => {
    if (selectedArea === name) {
      setSelectedArea(null);
    } else {
      setSelectedArea(name);
      setSelectedCategory(null);
    }
  };

  const handleApply = () => {
    if (selectedCategory) {
      navigation.navigate('SearchResults', {
        initialQuery: undefined,
        category: selectedCategory,
        area: undefined,
      });
      return;
    }
    if (selectedArea) {
      navigation.navigate('SearchResults', {
        initialQuery: undefined,
        category: undefined,
        area: selectedArea,
      });
      return;
    }
    dispatch(clearSearchAndFilters());
    navigation.navigate('SearchResults', {
      initialQuery: undefined,
      category: undefined,
      area: undefined,
    });
  };

  const handleReset = () => {
    setSelectedCategory(null);
    setSelectedArea(null);
    dispatch(clearSearchAndFilters());
  };

  const isLoading =
    taxonomyStatus === 'loading' &&
    categories.length === 0 &&
    areas.length === 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.root}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Make it yours</Text>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
              testID="filter-close-button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon
                name="close"
                size={layout.iconSize}
                color={colors.ink}
              />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Filter your next good meal by category or cuisine.
          </Text>

          {!isOnline ? (
            <OfflineBanner
              variant="offline"
              subtitle="Applying new filters requires an internet connection."
            />
          ) : null}

          {isLoading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="small" color={colors.action} />
              <Text style={styles.stateText}>Loading filter options…</Text>
            </View>
          ) : (
            <>
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Category</Text>
                <View style={styles.chipsWrap}>
                  {categories.map((cat) => (
                    <CategoryChip
                      key={cat.name}
                      label={cat.name}
                      selected={selectedCategory === cat.name}
                      disabled={!isOnline}
                      onPress={() => handleSelectCategory(cat.name)}
                      testID={`filter-category-${cat.name.toLowerCase()}`}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.group}>
                <Text style={styles.groupTitle}>Cuisine</Text>
                <View style={styles.chipsWrap}>
                  {areas.map((area) => (
                    <CategoryChip
                      key={area.name}
                      label={area.name}
                      selected={selectedArea === area.name}
                      disabled={!isOnline}
                      onPress={() => handleSelectArea(area.name)}
                      testID={`filter-area-${area.name.toLowerCase()}`}
                    />
                  ))}
                </View>
              </View>

              <Text style={styles.helperNote}>
                Good food doesn’t have to be complicated. Choose one category or
                cuisine at a time.
              </Text>
            </>
          )}
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 32) },
          ]}
        >
          <AppButton
            label="Apply filter"
            variant="primary"
            onPress={handleApply}
            disabled={!isOnline && Boolean(selectedCategory || selectedArea)}
            testID="filter-apply-button"
          />
          <AppButton
            label="Reset filters"
            variant="secondary"
            onPress={handleReset}
            testID="filter-reset-button"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  root: {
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
    gap: spacing[12],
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
  subtitle: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  group: {
    gap: spacing[12],
  },
  groupTitle: {
    ...resolveTextStyle(screenTypography.filterGroupTitle, colors.ink),
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  helperNote: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  bottomActions: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    gap: spacing[12],
    backgroundColor: colors.cream,
  },
  stateBox: {
    paddingVertical: spacing[32],
    alignItems: 'center',
    gap: spacing[12],
  },
  stateText: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
});
