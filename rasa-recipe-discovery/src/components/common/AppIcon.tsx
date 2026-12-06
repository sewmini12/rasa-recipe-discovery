import type { ComponentProps } from 'react';
import { Feather } from '@expo/vector-icons';
import type { StyleProp, TextStyle } from 'react-native';
import { colors, layout } from '../../theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

/**
 * Semantic icon map aligned with the 15 Rasa Figma icons (`Icon library`, 2:154)
 * plus `eyeOff` for password visibility toggle.
 */
const RASA_ICON_MAP = {
  home: 'home',
  search: 'search',
  heart: 'heart',
  user: 'user',
  back: 'chevron-left',
  arrow: 'arrow-right',
  check: 'check',
  wifi: 'wifi',
  offline: 'wifi-off',
  filter: 'sliders',
  clock: 'clock',
  download: 'download',
  close: 'x',
  chevron: 'chevron-right',
  eye: 'eye',
  eyeOff: 'eye-off',
} as const satisfies Record<string, FeatherIconName>;

export type AppIconName = keyof typeof RASA_ICON_MAP;

export interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

/**
 * Centralized Rasa icon wrapper built on Feather (`@expo/vector-icons`).
 * Defaults to 24px and `colors.ink` (`#25231F`) matching Figma `Icon library` (2:154).
 */
export function AppIcon({
  name,
  size = layout.iconSize,
  color = colors.ink,
  style,
  accessibilityLabel,
}: AppIconProps) {
  return (
    <Feather
      name={RASA_ICON_MAP[name]}
      size={size}
      color={color}
      style={style}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
