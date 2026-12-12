import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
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
import { resolveTextStyle } from '../common/fontStyle';

export interface FeaturedRecipeCardProps {
  title: string;
  meta: string;
  categoryLabel: string;
  imageSource: ImageSourcePropType;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa editorial featured recipe card mapped to Figma `Recipe / Featured` (2:324).
 * Height 300px, `#FFFFFF` fill, radius 20px, 196px top photograph, 12/16px body padding.
 */
export function FeaturedRecipeCard({
  title,
  meta,
  categoryLabel,
  imageSource,
  onPress,
  disabled = false,
  style,
  testID,
}: FeaturedRecipeCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${meta}, ${categoryLabel}`}
      accessibilityState={{ disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.card,
        disabled ? styles.disabled : undefined,
        pressed && !disabled ? styles.pressed : undefined,
        style,
      ]}
    >
      <Image
        source={imageSource}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />

      <View style={styles.summary}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
        <Text style={styles.category} numberOfLines={1}>
          {categoryLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: layout.featuredCardHeight,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    overflow: 'hidden',
    ...shadows.none,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.9,
  },
  photo: {
    width: '100%',
    height: layout.featuredCardImageHeight,
    backgroundColor: colors.neutralChip,
  },
  summary: {
    paddingTop: spacing[12],
    paddingHorizontal: spacing[16],
    paddingBottom: spacing[16],
    gap: spacing[4],
  },
  title: {
    ...resolveTextStyle(screenTypography.featuredCardTitle, colors.ink),
  },
  meta: {
    ...resolveTextStyle(screenTypography.chipInactive, colors.muted),
  },
  category: {
    ...resolveTextStyle(screenTypography.overlineBold, colors.action),
    textTransform: 'uppercase',
  },
});
