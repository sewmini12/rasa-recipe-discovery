import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type StyleProp,
  type TargetedEvent,
  type TextInputProps,
  type TextStyle,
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
import { AppIcon } from '../common/AppIcon';
import { resolveTextStyle } from '../common/fontStyle';

export interface AppInputProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  helperText?: string;
  error?: string;
  showPasswordToggle?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * Rasa labeled text field mapped to Figma `Text field` (2:220)
 * with optional password visibility toggle using `Icon / eye` (2:205).
 *
 * Focus and validation states reuse `colors.action` (`#C95124`) so no
 * unapproved colours are introduced.
 */
export function AppInput({
  label,
  value,
  onChangeText,
  helperText,
  error,
  secureTextEntry = false,
  showPasswordToggle = false,
  editable = true,
  onFocus,
  onBlur,
  containerStyle,
  inputStyle,
  testID,
  ...rest
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error);
  const shouldHideText = secureTextEntry && !isPasswordVisible;
  const displayPasswordToggle = secureTextEntry && showPasswordToggle;

  const handleFocus = (e: NativeSyntheticEvent<TargetedEvent>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: NativeSyntheticEvent<TargetedEvent>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const borderColor =
    hasError || isFocused ? colors.action : semanticColors.border.input;

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          { borderColor },
          !editable ? styles.inputDisabled : undefined,
        ]}
      >
        <TextInput
          {...rest}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          secureTextEntry={shouldHideText}
          placeholderTextColor={colors.muted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          testID={testID}
          style={[
            styles.input,
            !editable ? styles.textDisabled : undefined,
            inputStyle,
          ]}
        />

        {displayPasswordToggle ? (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            disabled={!editable}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? 'Hide password' : 'Show password'
            }
            style={({ pressed }) => [
              styles.eyeButton,
              pressed ? styles.eyePressed : undefined,
            ]}
          >
            <AppIcon
              name={isPasswordVisible ? 'eyeOff' : 'eye'}
              size={layout.iconSize}
              color={editable ? colors.muted : colors.disabledText}
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing[8],
  },
  label: {
    ...resolveTextStyle(screenTypography.fieldLabel, colors.ink),
  },
  inputWrapper: {
    width: '100%',
    minHeight: layout.textInputHeight,
    borderRadius: radius.sm,
    borderWidth: 1,
    backgroundColor: colors.white,
    paddingLeft: spacing[16],
    paddingRight: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    ...shadows.none,
  },
  inputDisabled: {
    backgroundColor: colors.disabledButton,
  },
  input: {
    flex: 1,
    paddingVertical: spacing[12],
    paddingRight: spacing[12],
    ...resolveTextStyle(screenTypography.inputValue, colors.ink),
  },
  textDisabled: {
    color: colors.disabledText,
  },
  eyeButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePressed: {
    opacity: 0.7,
  },
  helperText: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  errorText: {
    ...resolveTextStyle(screenTypography.caption, colors.action),
  },
});
