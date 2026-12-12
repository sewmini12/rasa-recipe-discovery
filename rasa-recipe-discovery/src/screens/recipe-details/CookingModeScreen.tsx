import { useEffect, useState } from 'react';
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
  OfflineBanner,
  resolveTextStyle,
} from '../../components';
import { selectIsOnline } from '../../features/connectivity';
import { selectIsFavourite, toggleFavourite } from '../../features/favourites';
import {
  loadRecipeDetail,
  selectRecipeDetailById,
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

const MAX_SEGMENTED_STEPS = 8;

/**
 * Rasa Cooking Mode Screen — mapped to Figma:
 * - `13 · Cooking · Step 1` (2:50)
 * - `14 · Cooking · Step 2` (2:54)
 * - `15 · Ready to serve` (2:58)
 */
export function CookingModeScreen({
  navigation,
  route,
}: MainStackScreenProps<'CookingMode'>) {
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
  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, recipeId),
  );

  const [progress, setProgress] = useState({
    recipeId,
    stepIndex: 0,
    isComplete: false,
  });

  const currentStepIndex =
    progress.recipeId === recipeId ? progress.stepIndex : 0;
  const isComplete =
    progress.recipeId === recipeId ? progress.isComplete : false;

  const hasDetail = detail !== null;

  useEffect(() => {
    if (!hasDetail) {
      void dispatch(loadRecipeDetail({ recipeId }));
    }
  }, [dispatch, hasDetail, recipeId]);

  if (!detail && status === 'loading') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.action} />
          <Text style={styles.loadingText}>Preparing cooking mode…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const parsedSteps = detail
    ? parseInstructionsToSteps(detail.instructions)
    : [];
  const steps = detail
    ? parsedSteps.length > 0
      ? parsedSteps
      : detail.steps
    : [];

  if (!detail || steps.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.fallbackBody}>
          <View style={styles.toolbar}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back to recipe"
              style={styles.iconButton}
            >
              <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
            </Pressable>
            <Text style={styles.toolbarTitle}>COOKING MODE</Text>
            <View style={styles.iconButton} />
          </View>

          <View style={styles.fallbackContent}>
            <Text style={styles.stepHeading}>No steps available.</Text>
            <Text style={styles.fallbackCopy}>
              This recipe does not include step-by-step instructions to walk
              through in Cooking Mode.
            </Text>
            <AppButton
              label="Back to recipe"
              variant="primary"
              onPress={() => navigation.goBack()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // `15 · Ready to serve` (2:58)
  if (isComplete) {
    const handleCompletePrimaryAction = () => {
      if (!isFavourite) {
        void dispatch(toggleFavourite(detail));
      } else {
        navigation.navigate('MainTabs', { screen: 'Saved' });
      }
    };

    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.root}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.readyEyebrow}>MADE WITH A LITTLE LOVE</Text>

            {detail.thumbnailUrl ? (
              <Image
                source={{ uri: detail.thumbnailUrl }}
                style={styles.readyPhoto}
                resizeMode="cover"
                accessibilityLabel={detail.title}
                accessibilityIgnoresInvertColors
              />
            ) : (
              <View style={styles.readyPhoto} />
            )}

            <Text style={styles.readyTitle}>
              {'You made\nsomething good.'}
            </Text>

            <Text style={styles.readyRecipeName}>{detail.title}</Text>

            <Text style={styles.readyCopy}>
              {'Take a seat. Enjoy the first bite.\nYour next kitchen adventure can wait.'}
            </Text>

            <View style={styles.calloutBox}>
              <Text style={styles.calloutTitle}>Keep this one close.</Text>
              <Text style={styles.calloutCopy}>
                {isFavourite
                  ? 'Saved in your personal cookbook for offline cooking.'
                  : 'Save this recipe for another delicious day.'}
              </Text>
            </View>
          </ScrollView>

          <View
            style={[
              styles.bottomActions,
              { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
            ]}
          >
            <AppButton
              label={isFavourite ? 'View Favourites' : 'Save to Favourites'}
              variant="primary"
              onPress={handleCompletePrimaryAction}
              testID="cooking-complete-primary-button"
            />
            <AppButton
              label="Back to recipe"
              variant="secondary"
              onPress={() => navigation.goBack()}
              testID="cooking-complete-back-button"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const clampedIndex = Math.min(Math.max(currentStepIndex, 0), steps.length - 1);
  const currentStep = steps[clampedIndex];
  const isFirstStep = clampedIndex === 0;
  const isLastStep = clampedIndex === steps.length - 1;
  const progressRatio = (clampedIndex + 1) / steps.length;

  const handleNext = () => {
    if (isLastStep) {
      setProgress({ recipeId, stepIndex: clampedIndex, isComplete: true });
    } else {
      setProgress({
        recipeId,
        stepIndex: Math.min(clampedIndex + 1, steps.length - 1),
        isComplete: false,
      });
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setProgress({
        recipeId,
        stepIndex: Math.max(clampedIndex - 1, 0),
        isComplete: false,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.root}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.toolbar}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Exit cooking mode"
              testID="cooking-back-button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppIcon name="back" size={layout.iconSize} color={colors.ink} />
            </Pressable>

            <Text style={styles.toolbarTitle}>COOKING MODE</Text>

            <View style={styles.iconButton}>
              <AppIcon
                name="download"
                size={layout.iconSize}
                color={colors.ink}
              />
            </View>
          </View>

          {!isOnline ? (
            <OfflineBanner
              variant="offline"
              testID="cooking-offline-banner"
            />
          ) : null}

          {steps.length <= MAX_SEGMENTED_STEPS ? (
            <View
              style={styles.progressSegmentsRow}
              accessibilityRole="progressbar"
              accessibilityValue={{
                min: 1,
                max: steps.length,
                now: clampedIndex + 1,
              }}
            >
              {steps.map((s, idx) => (
                <View
                  key={s.stepNumber}
                  style={[
                    styles.progressSegment,
                    idx <= clampedIndex
                      ? styles.progressActive
                      : styles.progressInactive,
                  ]}
                />
              ))}
            </View>
          ) : (
            <View
              style={styles.continuousTrack}
              accessibilityRole="progressbar"
              accessibilityValue={{
                min: 1,
                max: steps.length,
                now: clampedIndex + 1,
              }}
            >
              <View
                style={[
                  styles.continuousFill,
                  { width: `${Math.round(progressRatio * 100)}%` },
                ]}
              />
            </View>
          )}

          <Text style={styles.recipeName} numberOfLines={2}>
            {detail.title}
          </Text>

          {detail.thumbnailUrl ? (
            <Image
              source={{ uri: detail.thumbnailUrl }}
              style={styles.stepPhoto}
              resizeMode="cover"
              accessibilityLabel={detail.title}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={styles.stepPhoto} />
          )}

          <Text style={styles.stepEyebrow} testID="cooking-step-counter">
            {`STEP ${clampedIndex + 1} OF ${steps.length}`}
          </Text>

          <Text style={styles.stepHeading}>{`Step ${currentStep.stepNumber}`}</Text>

          <Text style={styles.stepBody} testID="cooking-step-instruction">
            {currentStep.instruction}
          </Text>

          {isFirstStep ? (
            <View style={styles.calloutBox}>
              <Text style={styles.calloutTitle}>Before you begin</Text>
              <Text style={styles.calloutCopy}>
                Have your ingredients measured and ready.
              </Text>
            </View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.bottomActions,
            { paddingBottom: Math.max(insets.bottom + spacing[12], 28) },
          ]}
        >
          <AppButton
            label={isLastStep ? 'Finish cooking' : 'Next step'}
            variant="primary"
            onPress={handleNext}
            testID="cooking-next-button"
          />
          {!isFirstStep ? (
            <AppButton
              label="Previous step"
              variant="secondary"
              onPress={handlePrevious}
              testID="cooking-previous-button"
            />
          ) : null}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  toolbarTitle: {
    flex: 1,
    textAlign: 'center',
    ...resolveTextStyle(screenTypography.tabLabelInactive, colors.muted),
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
  progressSegmentsRow: {
    flexDirection: 'row',
    gap: spacing[8],
    height: 4,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: radius.progressBar,
  },
  progressActive: {
    backgroundColor: colors.action,
  },
  progressInactive: {
    backgroundColor: colors.line,
  },
  continuousTrack: {
    width: '100%',
    height: 4,
    borderRadius: radius.progressBar,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  continuousFill: {
    height: 4,
    borderRadius: radius.progressBar,
    backgroundColor: colors.action,
  },
  recipeName: {
    ...resolveTextStyle(screenTypography.inputValue, colors.muted),
  },
  stepPhoto: {
    width: '100%',
    aspectRatio: 345 / 208,
    maxHeight: 208,
    borderRadius: radius.heroPhoto,
    backgroundColor: colors.neutralChip,
  },
  stepEyebrow: {
    ...resolveTextStyle(screenTypography.tabLabelActive, colors.action),
  },
  stepHeading: {
    ...resolveTextStyle(screenTypography.authDisplay, colors.ink),
  },
  stepBody: {
    ...resolveTextStyle(screenTypography.cookingBody, colors.ink),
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
  bottomActions: {
    paddingTop: spacing[12],
    paddingHorizontal: layout.screenHorizontalPadding,
    gap: spacing[12],
    backgroundColor: colors.cream,
  },
  readyEyebrow: {
    paddingTop: spacing[8],
    ...resolveTextStyle(screenTypography.tabLabelActive, colors.action),
  },
  readyPhoto: {
    width: '100%',
    aspectRatio: 345 / 300,
    maxHeight: 300,
    borderRadius: radius.heroPhoto,
    backgroundColor: colors.neutralChip,
  },
  readyTitle: {
    ...resolveTextStyle(screenTypography.heroDisplay, colors.ink),
  },
  readyRecipeName: {
    ...resolveTextStyle(screenTypography.stepHeading, colors.ink),
  },
  readyCopy: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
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
  fallbackBody: {
    flex: 1,
    paddingTop: spacing[8],
    paddingHorizontal: layout.screenHorizontalPadding,
    gap: spacing[24],
  },
  fallbackContent: {
    gap: spacing[16],
  },
  fallbackCopy: {
    ...resolveTextStyle(screenTypography.bodyLead, colors.muted),
  },
});
