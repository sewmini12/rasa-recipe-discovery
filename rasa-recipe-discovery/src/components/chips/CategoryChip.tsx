import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  layout,
  radius,
  screenTypography,
  semanticColors,
  shadows,
} from '../../theme';
import { resolveTextStyle } from '../common/fontStyle';

export interface CategoryChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa filter / category chip mapped to Figma Discover & Filter chips
 * (`2:474` active `#C95124` / `#FFFFFF`, `2:476` inactive `#F3EDE5` / `#756C63`).
 * Visual height 36px with vertical `hitSlop` to preserve ≥44pt touch targets.
 */
export function CategoryChip({
  label,
  selected = false,
  onPress,
  disabled = false,
  style,
  testID,
}: CategoryChipProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={{ top: 4, bottom: 4, left: 0, right: 0 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.unselected,
        disabled ? styles.disabled : undefined,
        pressed && !disabled ? styles.pressed : undefined,
        style,
      ]}
    >
      <Text
        style={selected ? styles.selectedLabel : styles.unselectedLabel}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.chipHeight,
    borderRadius: radius.xxl,
    paddingVertical: layout.chipPaddingVertical,
    paddingHorizontal: layout.chipPaddingHorizontal,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    ...shadows.none,
  },
  selected: {
    backgroundColor: semanticColors.interactive.chipActiveFill,
  },
  unselected: {
    backgroundColor: semanticColors.interactive.chipInactiveFill,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
  selectedLabel: {
    ...resolveTextStyle(
      screenTypography.chipActive,
      semanticColors.interactive.chipActiveText,
    ),
  },
  unselectedLabel: {
    ...resolveTextStyle(
      screenTypography.chipInactive,
      semanticColors.interactive.chipInactiveText,
    ),
  },
});
