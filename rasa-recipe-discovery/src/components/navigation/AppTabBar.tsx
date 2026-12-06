import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  colors,
  layout,
  screenTypography,
  semanticColors,
  shadows,
} from '../../theme';
import { AppIcon, type AppIconName } from '../common/AppIcon';
import { resolveTextStyle } from '../common/fontStyle';

export type AppTabKey = 'discover' | 'explore' | 'saved' | 'profile';

export interface AppTabItem {
  readonly key: AppTabKey;
  readonly label: string;
  readonly icon: AppIconName;
}

export const APP_TABS: readonly AppTabItem[] = [
  { key: 'discover', label: 'Discover', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'search' },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'profile', label: 'Profile', icon: 'user' },
] as const;

export interface AppTabBarProps {
  activeTab: AppTabKey;
  onSelectTab: (tab: AppTabKey) => void;
  /** Bottom safe-area inset override; defaults to Figma's 20px bottom padding. */
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Rasa bottom navigation bar mapped to Figma `Tab bar / Discover` (2:231),
 * `Explore` (2:254), `Saved` (2:277), and `Profile` (2:300).
 *
 * Height 86px, `#FFFFFF` fill, flat (no border/shadow), padding [12, 12, 20, 12].
 * Active: `#C95124` (`action`) + DM Sans Bold 11.
 * Inactive: `#756C63` (`muted`) + DM Sans Regular 11.
 */
export function AppTabBar({
  activeTab,
  onSelectTab,
  bottomInset = layout.tabBarPaddingBottom,
  style,
  testID,
}: AppTabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      testID={testID}
      style={[
        styles.container,
        { paddingBottom: Math.max(bottomInset, layout.tabBarPaddingBottom) },
        style,
      ]}
    >
      {APP_TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const tintColor = isActive
          ? semanticColors.interactive.tabActive
          : semanticColors.interactive.tabInactive;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            testID={testID ? `${testID}-${tab.key}` : undefined}
            style={({ pressed }) => [
              styles.tabItem,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <AppIcon
              name={tab.icon}
              size={layout.iconSize}
              color={tintColor}
            />
            <Text
              style={isActive ? styles.activeLabel : styles.inactiveLabel}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: layout.tabBarHeight,
    backgroundColor: colors.white,
    paddingTop: layout.tabBarPaddingTop,
    paddingHorizontal: layout.tabBarPaddingHorizontal,
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadows.none,
  },
  tabItem: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: layout.tabItemGap,
  },
  pressed: {
    opacity: 0.75,
  },
  activeLabel: {
    ...resolveTextStyle(
      screenTypography.tabLabelActive,
      semanticColors.interactive.tabActive,
    ),
  },
  inactiveLabel: {
    ...resolveTextStyle(
      screenTypography.tabLabelInactive,
      semanticColors.interactive.tabInactive,
    ),
  },
});
