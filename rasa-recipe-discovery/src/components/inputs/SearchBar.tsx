import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  colors,
  layout,
  radius,
  screenTypography,
  shadows,
  spacing,
} from '../../theme';
import { AppIcon } from '../common/AppIcon';
import { resolveTextStyle } from '../common/fontStyle';

export interface SearchBarProps {
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  /** When provided, renders as a pressable search trigger (e.g. Discover / Explore). */
  onPress?: () => void;
  onSubmitEditing?: () => void;
  onClear?: () => void;
  editable?: boolean;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa search bar mapped to Figma `Search field` (2:224).
 * Height 50px, `#FFFFFF` fill, radius 14px, 16px horizontal padding, 12px gap.
 */
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search recipes, ingredients…',
  onPress,
  onSubmitEditing,
  onClear,
  editable = true,
  autoFocus = false,
  style,
  testID,
}: SearchBarProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={!editable}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
        testID={testID}
        style={({ pressed }) => [
          styles.container,
          !editable ? styles.disabled : undefined,
          pressed && editable ? styles.pressed : undefined,
          style,
        ]}
      >
        <AppIcon
          name="search"
          size={layout.iconSize}
          color={editable ? colors.ink : colors.disabledText}
        />
        <Text
          style={[
            styles.placeholderText,
            value.length > 0 ? styles.valueText : undefined,
          ]}
          numberOfLines={1}
        >
          {value.length > 0 ? value : placeholder}
        </Text>
      </Pressable>
    );
  }

  const showClear = editable && value.length > 0 && Boolean(onClear || onChangeText);

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChangeText?.('');
    }
  };

  return (
    <View
      style={[
        styles.container,
        !editable ? styles.disabled : undefined,
        style,
      ]}
    >
      <AppIcon
        name="search"
        size={layout.iconSize}
        color={editable ? colors.ink : colors.disabledText}
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        editable={editable}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel={placeholder}
        testID={testID}
        style={styles.input}
      />

      {showClear ? (
        <Pressable
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={({ pressed }) => [
            styles.clearButton,
            pressed ? styles.pressed : undefined,
          ]}
        >
          <AppIcon name="close" size={layout.iconSize} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: layout.searchFieldHeight,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingLeft: spacing[16],
    paddingRight: spacing[12],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    ...shadows.none,
  },
  disabled: {
    backgroundColor: colors.disabledButton,
  },
  pressed: {
    opacity: 0.8,
  },
  input: {
    flex: 1,
    paddingVertical: spacing[12],
    ...resolveTextStyle(screenTypography.body, colors.ink),
  },
  placeholderText: {
    flex: 1,
    ...resolveTextStyle(screenTypography.body, colors.muted),
  },
  valueText: {
    color: colors.ink,
  },
  clearButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
