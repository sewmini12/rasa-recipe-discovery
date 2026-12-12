import { useEffect, useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, layout, radius } from '../../theme';
import { AppIcon } from '../common/AppIcon';

export type FavouriteSavedVisual = 'check' | 'heart';

export interface FavouriteButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  /**
   * Controls the icon shown when `isFavourite` is true.
   * Defaults to `'check'` to match Figma `12 · Saved recipe` (`2:984`).
   * Pass `'heart'` to highlight the heart icon in `colors.action` instead.
   */
  savedVisual?: FavouriteSavedVisual;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa 44×44 animated save/saved icon toggle mapped to Figma `Recipe actions` on
 * `11 · Recipe details` (`2:916`, unsaved `Icon / heart`) and
 * `12 · Saved recipe` (`2:984`, saved `Icon / check`).
 *
 * Driven purely by the controlled `isFavourite` prop (Redux remains the single
 * source of truth). Uses React Native Reanimated shared values for smooth
 * scale-spring and colour/state transitions on iOS and Android.
 */
export function FavouriteButton({
  isFavourite,
  onPress,
  savedVisual = 'check',
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: FavouriteButtonProps) {
  const scale = useSharedValue(1);
  const progress = useSharedValue(isFavourite ? 1 : 0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      progress.value = isFavourite ? 1 : 0;
      return;
    }

    cancelAnimation(scale);
    cancelAnimation(progress);

    if (isFavourite) {
      scale.value = withSequence(
        withTiming(0.86, { duration: 70 }),
        withSpring(1.22, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 240 }),
      );
      progress.value = withTiming(1, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      scale.value = withSequence(
        withTiming(0.84, { duration: 90 }),
        withSpring(1, { damping: 15, stiffness: 260 }),
      );
      progress.value = withTiming(0, {
        duration: 180,
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }, [isFavourite, progress, scale]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const unsavedLayerStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ scale: interpolate(progress.value, [0, 1], [1, 0.78]) }],
  }));

  const savedLayerStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.78, 1]) }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45, 1], [0, 0.9, 0]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.65, 1.18]) }],
  }));

  const unsavedColor = disabled ? colors.disabledText : colors.ink;
  const savedColor = disabled
    ? colors.disabledText
    : savedVisual === 'heart'
      ? colors.action
      : colors.ink;
  const savedIconName = savedVisual === 'check' ? 'check' : 'heart';
  const haloColor =
    savedVisual === 'heart' ? colors.secondaryButton : colors.soft;

  const defaultLabel = isFavourite
    ? 'Remove from favourites'
    : 'Save to favourites';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? defaultLabel}
      accessibilityState={{ selected: isFavourite, disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled ? styles.pressed : undefined,
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.halo, { backgroundColor: haloColor }, haloStyle]}
      />

      <Animated.View style={[styles.iconBox, containerAnimatedStyle]}>
        <Animated.View style={[styles.iconLayer, unsavedLayerStyle]}>
          <AppIcon name="heart" size={layout.iconSize} color={unsavedColor} />
        </Animated.View>

        <Animated.View style={[styles.iconLayer, savedLayerStyle]}>
          <AppIcon
            name={savedIconName}
            size={layout.iconSize}
            color={savedColor}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  halo: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: radius.pill,
  },
  iconBox: {
    width: layout.iconSize,
    height: layout.iconSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
