import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  layout,
  radius,
  screenTypography,
  semanticColors,
  shadows,
  spacing,
} from '../../theme';
import { AppIcon } from '../common/AppIcon';
import { resolveTextStyle } from '../common/fontStyle';

export type OfflineBannerVariant = 'offline' | 'reconnected';

export interface OfflineBannerProps {
  variant?: OfflineBannerVariant;
  title?: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const DEFAULT_OFFLINE_TITLE = 'You’re offline. Keep cooking.';
const DEFAULT_OFFLINE_SUBTITLE = 'Loaded recipes & favourites are ready.';
const DEFAULT_RECONNECTED_TITLE = 'Back online. Fresh ideas are ready.';

/**
 * Rasa connection status banner mapped to Figma `Connection / Offline` (2:336)
 * and inline `Connection restored` (`Discover · Back online`, 2:1865).
 */
export function OfflineBanner({
  variant = 'offline',
  title,
  subtitle,
  style,
  testID,
}: OfflineBannerProps) {
  const isOffline = variant === 'offline';
  const resolvedTitle =
    title ?? (isOffline ? DEFAULT_OFFLINE_TITLE : DEFAULT_RECONNECTED_TITLE);
  const resolvedSubtitle =
    subtitle ?? (isOffline ? DEFAULT_OFFLINE_SUBTITLE : undefined);

  return (
    <View
      accessibilityRole="alert"
      testID={testID}
      style={[
        styles.base,
        isOffline ? styles.offlineContainer : styles.reconnectedContainer,
        style,
      ]}
    >
      <AppIcon
        name={isOffline ? 'offline' : 'check'}
        size={isOffline ? layout.iconSize : 18}
        color={
          isOffline
            ? semanticColors.status.offlineIcon
            : semanticColors.status.reconnectedText
        }
      />

      <View style={styles.textGroup}>
        <Text style={styles.title}>{resolvedTitle}</Text>
        {resolvedSubtitle ? (
          <Text style={styles.subtitle}>{resolvedSubtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    backgroundColor: semanticColors.status.offlineBackground,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.none,
  },
  offlineContainer: {
    minHeight: layout.offlineBannerHeight,
    borderRadius: radius.md,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
    gap: spacing[12],
  },
  reconnectedContainer: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
    gap: spacing[8],
  },
  textGroup: {
    flex: 1,
    gap: spacing[2],
  },
  title: {
    ...resolveTextStyle(
      screenTypography.chipActive,
      semanticColors.status.offlineText,
    ),
  },
  subtitle: {
    ...resolveTextStyle(
      screenTypography.tabLabelInactive,
      semanticColors.status.offlineText,
    ),
  },
});
