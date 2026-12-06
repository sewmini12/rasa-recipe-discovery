import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, layout } from '../../theme';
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
 * Rasa 44×44 save/saved icon toggle mapped to Figma `Recipe actions` on
 * `11 · Recipe details` (`2:916`, unsaved `Icon / heart`) and
 * `12 · Saved recipe` (`2:984`, saved `Icon / check`).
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
  const iconName = isFavourite && savedVisual === 'check' ? 'check' : 'heart';
  const iconColor = disabled
    ? colors.disabledText
    : isFavourite && savedVisual === 'heart'
      ? colors.action
      : colors.ink;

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
      <AppIcon name={iconName} size={layout.iconSize} color={iconColor} />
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
    opacity: 0.7,
  },
});
