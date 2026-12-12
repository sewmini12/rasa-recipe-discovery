import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  colors,
  layout,
  radius,
  screenTypography,
  semanticColors,
  shadows,
  spacing,
} from '../../theme';
import { resolveTextStyle } from '../common/fontStyle';

export type AppButtonVariant = 'primary' | 'secondary';

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa CTA button mapped to Figma `Button / Primary` (2:210),
 * `Button / Secondary` (2:212), and `Button / Disabled` (2:214).
 */
export function AppButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityLabel,
  style,
  testID,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  const backgroundColor = isDisabled
    ? semanticColors.interactive.disabledFill
    : variant === 'primary'
      ? semanticColors.interactive.primaryFill
      : semanticColors.interactive.secondaryFill;

  const labelColor = isDisabled
    ? semanticColors.interactive.disabledText
    : variant === 'primary'
      ? semanticColors.interactive.primaryText
      : semanticColors.interactive.secondaryText;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor },
        pressed && !isDisabled ? styles.pressed : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <Text
          style={[styles.label, { color: labelColor }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    minHeight: layout.buttonHeight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing[16],
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...shadows.none,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...resolveTextStyle(screenTypography.buttonLabel),
    color: colors.white,
  },
});
