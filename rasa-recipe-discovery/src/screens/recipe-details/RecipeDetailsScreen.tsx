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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  AppButton,
  AppIcon,
  FavouriteButton,
  OfflineBanner,
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import { selectIsFavourite, toggleFavourite } from '../../features/favourites';
import {
  loadRecipeDetail,
  selectRecipeDetailById,
  selectRecipeDetailError,
  selectRecipeDetailStatus,
} from '../../features/recipes';
import type { MainStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  colors,
  layout,
  radius,
  screenTypography,
  spacing,
} from '../../theme';
import { parseInstructionsToSteps } from '../../utils/formatRecipeMeta';

/**
 * Rasa Recipe Details Screen — mapped to Figma:
 * - `11 · Recipe details` (2:42)
 * - `12 · Saved recipe` (2:46)
 * - `19 · Recipe · Offline` (2:74)
 * - `20 · Not available offline` (2:78)
 */
export function RecipeDetailsScreen({
  navigation,
  route,
}: MainStackScreenProps<'RecipeDetails'>) {
  const { recipeId } = route.params;
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const isOnline = useAppSelector(selectIsOnline);
  const detail = useAppSelector((state) =>
    selectRecipeDetailById(state, recipeId),
  );
  const status = useAppSelector((state) =>
    selectRecipeDetailStatus(state, recipeId),
  );
  const error = useAppSelector((state) =>
    selectRecipeDetailError(state, recipeId),
  );
  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, recipeId),
  );

  useEffect(() => {
    void dispatch(loadRecipeDetail({ recipeId }));
  }, [dispatch, recipeId]);

  const isLoadingWithoutCache = status === 'loading' && !detail;

  if (isLoadingWithoutCache) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.toolbar}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.iconButton}
          >
            <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
          </Pressable>
          <Text style={styles.toolbarOverline}>THE EVERYDAY TABLE</Text>
          <View style={styles.iconButton} />
        </View>
        <View style={styles.loadingBox} testID="recipe-details-loading">
          <ActivityIndicator size="small" color={colors.action} />
          <Text style={styles.loadingText}>Loading recipe…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Unavailable offline or unrecoverable fetch error with no cached copy (`20 · Not available offline`)
  if (!detail) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.toolbarInline}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
            </Pressable>
            <Text style={styles.toolbarOverline}>
              {isOnline ? 'RECIPE UNAVAILABLE' : 'CONNECTION NEEDED'}
            </Text>
            <View style={styles.iconButton} />
          </View>

          <View
            style={styles.unavailableContainer}
            testID="recipe-details-unavailable"
          >
            <AppIcon
              name={isOnline ? 'search' : 'offline'}
              size={layout.iconSize}
              color={colors.ink}
            />
            <Text style={styles.unavailableTitle}>
              {isOnline
                ? 'Recipe couldn’t\nbe loaded.'
                : 'Not in your\nkitchen just yet.'}
            </Text>
            <Text style={styles.unavailableSubtitle}>
              {error ??
                'You’re offline, and this content hasn’t been loaded on your device.'}
            </Text>

            <View style={styles.calloutBox}>
              <Text style={styles.calloutTitle}>
                Your favourites are still here.
              </Text>
              <Text style={styles.calloutCopy}>
                Open Saved or Discover to cook recipes stored on this device.
              </Text>
            </View>

            {isOnline ? (
              <AppButton
                label="Try again"
                variant="primary"
                onPress={() => {
                  void dispatch(loadRecipeDetail({ recipeId, force: true }));
                }}
              />
            ) : (
              <AppButton
                label="Go to Saved"
                variant="primary"
                onPress={() =>
                  navigation.navigate('MainTabs', { screen: 'Saved' })
                }
              />
            )}

            <AppButton
              label="Back to Discover"
              variant="secondary"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Discover' })
              }
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const steps =
    detail.steps.length > 0
      ? detail.steps
      : parseInstructionsToSteps(detail.instructions);

  const handleToggleFavourite = () => {
    void dispatch(toggleFavourite(detail));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.root}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.toolbarInline}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              testID="recipe-details-back-button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
            </Pressable>

            <Text style={styles.toolbarOverline} numberOfLines={1}>
              {isOnline ? 'THE EVERYDAY TABLE' : 'OFFLINE RECIPE'}
            </Text>

            <FavouriteButton
              isFavourite={isFavourite}
              onPress={handleToggleFavourite}
              testID="recipe-details-favourite-button"
            />
          </View>

          {!isOnline ? (
            <OfflineBanner
              variant="offline"
              testID="recipe-details-offline-banner"
            />
          ) : null}

          {detail.thumbnailUrl ? (
            <Image
              source={{ uri: detail.thumbnailUrl }}
              style={styles.heroPhoto}
              resizeMode="cover"
              accessibilityLabel={detail.title}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={styles.heroPhoto} />
          )}

          <Text style={styles.recipeTitle} testID="recipe-details-title">
            {detail.title}
          </Text>

          <View style={styles.factsRow}>
            {detail.area ? (
              <View style={styles.factItem}>
                <Text style={styles.factValue} numberOfLines={1}>
                  {detail.area}
                </Text>
                <Text style={styles.factLabel}>Cuisine</Text>
              </View>
            ) : null}
            {detail.category ? (
              <View style={styles.factItem}>
                <Text style={styles.factValue} numberOfLines={1}>
                  {detail.category}
                </Text>
                <Text style={styles.factLabel}>Category</Text>
              </View>
            ) : null}
            <View style={styles.factItem}>
              <Text style={styles.factValue}>{detail.ingredients.length}</Text>
              <Text style={styles.factLabel}>Ingredients</Text>
            </View>
          </View>

          {detail.tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {detail.tags.map((tag) => (
                <View key={tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.calloutBox}>
            <Text style={styles.calloutTitle}>
              {isFavourite
                ? 'Saved · Available offline'
                : 'Loaded · Available offline'}
            </Text>
            <Text style={styles.calloutCopy}>
              {isFavourite
                ? 'The full recipe is stored on this device.'
                : 'Save to keep it in your personal cookbook.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Ingredients</Text>
            <Text style={styles.sectionEyebrow}>
              {`${detail.ingredients.length} ${detail.ingredients.length === 1 ? 'INGREDIENT' : 'INGREDIENTS'}`}
            </Text>

            {detail.ingredients.length > 0 ? (
              <View style={styles.ingredientsList}>
                {detail.ingredients.map((item, idx) => (
                  <View
                    key={`${item.name}-${idx}`}
                    style={styles.ingredientRow}
                  >
                    <Text style={styles.ingredientName}>{item.name}</Text>
                    {item.measure ? (
                      <Text style={styles.ingredientMeasure}>
                        {item.measure}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptySectionCopy}>
                No ingredient list was provided for this recipe.
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Let’s make it</Text>

            {steps.length > 0 ? (
              <View style={styles.directionsList}>
                {steps.map((step) => (
                  <View key={step.stepNumber} style={styles.directionItem}>
                    <Text style={styles.stepTitle}>
                      {`${String(step.stepNumber).padStart(2, '0')}  Step ${step.stepNumber}`}
                    </Text>
                    <Text style={styles.stepInstruction}>
                      {step.instruction}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptySectionCopy}>
                No cooking instructions were provided for this recipe.
              </Text>
            )}
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <AppButton
            label="Start cooking"
            variant="primary"
            disabled={steps.length === 0}
            onPress={() => navigation.navigate('CookingMode', { recipeId })}
            testID="recipe-details-start-cooking-button"
          />

          <Pressable
            onPress={handleToggleFavourite}
            accessibilityRole="button"
            accessibilityLabel={
              isFavourite ? 'Remove from favourites' : 'Save for later'
            }
            testID="recipe-details-save-link"
            style={({ pressed }) => [
              styles.saveLinkButton,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <Text style={styles.saveLinkText}>
              {isFavourite ? '✓ Saved in Favourites' : '♡ Save for later'}
            </Text>
          </Pressable>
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
    paddingTop: spacing[8],
    paddingHorizontal: layout.screenHorizontalPadding,
    paddingBottom: spacing[24],
    gap: spacing[20],
  },
  toolbar: {
    paddingTop: spacing[8],
    paddingHorizontal: layout.screenHorizontalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  toolbarInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  toolbarOverline: {
    flex: 1,
    textAlign: 'center',
    ...resolveTextStyle(screenTypography.overlineRegular, colors.muted),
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
  heroPhoto: {
    width: '100%',
    aspectRatio: 345 / 248,
    maxHeight: 248,
    borderRadius: radius.heroPhoto,
    backgroundColor: colors.neutralChip,
  },
  recipeTitle: {
    ...resolveTextStyle(screenTypography.pageTitle, colors.ink),
  },
  factsRow: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  factItem: {
    flex: 1,
    gap: spacing[2],
  },
  factValue: {
    ...resolveTextStyle(screenTypography.featuredCardTitle, colors.ink),
  },
  factLabel: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  tagPill: {
    backgroundColor: colors.neutralChip,
    borderRadius: radius.xxl,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[12],
  },
  tagText: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  calloutBox: {
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    paddingVertical: spacing[14],
    paddingHorizontal: spacing[16],
    gap: spacing[4],
  },
  calloutTitle: {
    ...resolveTextStyle(screenTypography.chipActive, colors.green),
  },
  calloutCopy: {
    ...resolveTextStyle(screenTypography.caption, colors.green),
  },
  section: {
    gap: spacing[12],
  },
  sectionHeading: {
    ...resolveTextStyle(screenTypography.sectionHeading, colors.ink),
  },
  sectionEyebrow: {
    ...resolveTextStyle(screenTypography.tabLabelActive, colors.action),
  },
  ingredientsList: {
    gap: spacing[10],
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  ingredientName: {
    flex: 1,
    ...resolveTextStyle(screenTypography.body, colors.ink),
  },
  ingredientMeasure: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
    textAlign: 'right',
  },
  directionsList: {
    gap: spacing[16],
  },
  directionItem: {
    gap: spacing[4],
  },
  stepTitle: {
    ...resolveTextStyle(screenTypography.stepHeading, colors.ink),
  },
  stepInstruction: {
    ...resolveTextStyle(screenTypography.inputValue, colors.muted),
  },
  emptySectionCopy: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  bottomActions: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    gap: spacing[4],
    backgroundColor: colors.cream,
  },
  saveLinkButton: {
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveLinkText: {
    ...resolveTextStyle(screenTypography.chipActive, colors.action),
    textAlign: 'center',
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[12],
  },
  loadingText: {
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  unavailableContainer: {
    paddingTop: spacing[48],
    gap: spacing[20],
  },
  unavailableTitle: {
    ...resolveTextStyle(screenTypography.authDisplay, colors.ink),
  },
  unavailableSubtitle: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
});
