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

export interface RecipeCardProps {
  title: string;
  meta: string;
  imageSource: ImageSourcePropType;
  availableOffline?: boolean;
  offlineLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa horizontal recipe list card mapped to Figma `Recipe / List` (2:330).
 * Height 104px, `#FFFFFF` fill, radius 16px, 104×104 square thumbnail, 14px gap.
 */
export function RecipeCard({
  title,
  meta,
  imageSource,
  availableOffline = false,
  offlineLabel = 'Available offline',
  onPress,
  disabled = false,
  style,
  testID,
}: RecipeCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${meta}${availableOffline ? `, ${offlineLabel}` : ''}`}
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
        style={styles.thumbnail}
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
        {availableOffline ? (
          <Text style={styles.offlineTag} numberOfLines={1}>
            {offlineLabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: layout.listCardHeight,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[14],
    paddingRight: spacing[12],
    ...shadows.none,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
  thumbnail: {
    width: layout.listCardThumbnailSize,
    height: layout.listCardThumbnailSize,
    borderRadius: radius.lg,
    backgroundColor: colors.neutralChip,
  },
  summary: {
    flex: 1,
    gap: spacing[4],
    paddingVertical: spacing[12],
  },
  title: {
    ...resolveTextStyle(screenTypography.listCardTitle, colors.ink),
  },
  meta: {
    ...resolveTextStyle(screenTypography.caption, colors.muted),
  },
  offlineTag: {
    ...resolveTextStyle(screenTypography.offlineTag, colors.green),
  },
});
