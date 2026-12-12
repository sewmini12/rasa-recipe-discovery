import { useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  CategoryChip,
  OfflineBanner,
  SearchBar,
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import {
  loadRecipeTaxonomy,
  selectRecipeAreas,
  selectRecipeCategories,
  selectTaxonomyStatus,
} from '../../features/recipes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  colors,
  layout,
  radius,
  screenTypography,
  shadows,
  spacing,
} from '../../theme';

interface FeaturedCuisineMeta {
  readonly area: string;
  readonly tagline: string;
  readonly imageUri: string;
}

/**
 * Editorial descriptions and real TheMealDB imagery for top cuisines
 * matching Figma `07 · Explore cuisines` (2:26) card layout.
 */
const FEATURED_CUISINES: readonly FeaturedCuisineMeta[] = [
  {
    area: 'Italian',
    tagline: 'Comfort, the classic way',
    imageUri: 'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg',
  },
  {
    area: 'Greek',
    tagline: 'Bright, fresh & full of flavour',
    imageUri: 'https://www.themealdb.com/images/media/meals/k29viq1585565980.jpg',
  },
  {
    area: 'Indian',
    tagline: 'Warm spices & bold aromas',
    imageUri: 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg',
  },
  {
    area: 'Mexican',
    tagline: 'Vibrant, zesty & crowd-pleasing',
    imageUri: 'https://www.themealdb.com/images/media/meals/uvuyxu1503067369.jpg',
  },
];

/**
 * Rasa Explore Screen — mapped to Figma `07 · Explore cuisines` (2:26).
 */
export function ExploreScreen({ navigation }: MainTabScreenProps<'Explore'>) {
  const dispatch = useAppDispatch();
  const isOnline = useAppSelector(selectIsOnline);
  const categories = useAppSelector(selectRecipeCategories);
  const areas = useAppSelector(selectRecipeAreas);
  const taxonomyStatus = useAppSelector(selectTaxonomyStatus);
  const taxonomyError = useAppSelector((state) => state.recipes.taxonomyError);

  useEffect(() => {
    if (isOnline && taxonomyStatus === 'idle') {
      void dispatch(loadRecipeTaxonomy());
    }
  }, [dispatch, isOnline, taxonomyStatus]);

  const availableAreaNames = new Set(areas.map((a) => a.name));
  const featuredCuisines =
    availableAreaNames.size > 0
      ? FEATURED_CUISINES.filter((item) => availableAreaNames.has(item.area))
      : [];

  const featuredAreaSet = new Set(featuredCuisines.map((c) => c.area));
  const additionalAreas = areas.filter((a) => !featuredAreaSet.has(a.name));

  const isLoading =
    taxonomyStatus === 'loading' &&
    categories.length === 0 &&
    areas.length === 0;
  const hasError =
    !isLoading &&
    categories.length === 0 &&
    areas.length === 0 &&
    Boolean(taxonomyError);

  const handleOpenArea = (area: string) => {
    navigation.navigate('SearchResults', { area });
  };

  const handleOpenCategory = (category: string) => {
    navigation.navigate('SearchResults', { category });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingGroup}>
          <Text style={styles.pageTitle}>Find your flavour.</Text>
          <Text style={styles.subtitle}>
            A little curiosity goes a delicious way.
          </Text>
        </View>

        {!isOnline ? (
          <OfflineBanner
            variant="offline"
            subtitle="Browsing new cuisines and categories requires an internet connection."
            testID="explore-offline-banner"
          />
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
          testID="explore-search-bar"
        />

        {isLoading ? (
          <View style={styles.stateBox} testID="explore-loading">
            <ActivityIndicator size="small" color={colors.action} />
            <Text style={styles.stateText}>Loading cuisines & categories…</Text>
          </View>
        ) : hasError ? (
          <View style={styles.stateBox} testID="explore-error">
            <Text style={styles.stateHeading}>Couldn’t load cuisines</Text>
            <Text style={styles.stateText}>{taxonomyError}</Text>
            <AppButton
              label="Try again"
              variant="primary"
              onPress={() => {
                void dispatch(loadRecipeTaxonomy({ force: true }));
              }}
            />
          </View>
        ) : areas.length === 0 && categories.length === 0 ? (
          <View style={styles.stateBox} testID="explore-empty">
            <Text style={styles.stateHeading}>Cuisines unavailable offline</Text>
            <Text style={styles.stateText}>
              Connect to the internet to browse cuisines and categories, or view
              your cached recipes in Discover and Saved.
            </Text>
            {isOnline ? (
              <AppButton
                label="Load cuisines"
                variant="secondary"
                onPress={() => {
                  void dispatch(loadRecipeTaxonomy({ force: true }));
                }}
              />
            ) : null}
          </View>
        ) : (
          <>
            {featuredCuisines.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Explore by cuisine</Text>
                <View style={styles.cuisineCardsStack}>
                  {featuredCuisines.map((cuisine) => (
                    <Pressable
                      key={cuisine.area}
                      onPress={() => handleOpenArea(cuisine.area)}
                      disabled={!isOnline}
                      accessibilityRole="button"
                      accessibilityLabel={`${cuisine.area} cuisine`}
                      testID={`explore-cuisine-card-${cuisine.area.toLowerCase()}`}
                      style={({ pressed }) => [
                        styles.cuisineCard,
                        !isOnline ? styles.disabledCard : undefined,
                        pressed && isOnline ? styles.pressed : undefined,
                      ]}
                    >
                      <Image
                        source={{ uri: cuisine.imageUri }}
                        style={styles.cuisineImage}
                        resizeMode="cover"
                        accessibilityIgnoresInvertColors
                      />
                      <View style={styles.cuisineCopy}>
                        <Text style={styles.cuisineTitle} numberOfLines={1}>
                          {cuisine.area}
                        </Text>
                        <Text style={styles.cuisineTagline} numberOfLines={2}>
                          {cuisine.tagline}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {categories.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Browse by category</Text>
                <View style={styles.chipsWrap}>
                  {categories.map((cat) => (
                    <CategoryChip
                      key={cat.name}
                      label={cat.name}
                      selected={false}
                      disabled={!isOnline}
                      onPress={() => handleOpenCategory(cat.name)}
                      testID={`explore-category-${cat.name.toLowerCase()}`}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {additionalAreas.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>More cuisines</Text>
                <View style={styles.chipsWrap}>
                  {additionalAreas.map((area) => (
                    <CategoryChip
                      key={area.name}
                      label={area.name}
                      selected={false}
                      disabled={!isOnline}
                      onPress={() => handleOpenArea(area.name)}
                      testID={`explore-area-${area.name.toLowerCase()}`}
                    />
                  ))}
                </View>
              </View>
            ) : null}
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
  subtitle: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  section: {
    gap: spacing[12],
  },
  sectionTitle: {
    ...resolveTextStyle(screenTypography.sectionSubheading, colors.ink),
  },
  cuisineCardsStack: {
    gap: spacing[12],
  },
  cuisineCard: {
    width: '100%',
    minHeight: layout.listCardHeight,
    borderRadius: radius.cuisineCard,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
    overflow: 'hidden',
    ...shadows.none,
  },
  disabledCard: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
  cuisineImage: {
    width: layout.listCardThumbnailSize,
    height: layout.listCardThumbnailSize,
    borderRadius: radius.lg,
    backgroundColor: colors.neutralChip,
  },
  cuisineCopy: {
    flex: 1,
    paddingRight: spacing[12],
    gap: spacing[4],
  },
  cuisineTitle: {
    ...resolveTextStyle(screenTypography.cuisineCardTitle, colors.ink),
  },
  cuisineTagline: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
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
