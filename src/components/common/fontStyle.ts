import type { TextStyle } from 'react-native';
import {
  fontFaces,
  fontFamilies,
  type FontWeightValue,
  type TypographyStyle,
} from '../../theme';

/**
 * Maps `(fontFamily, fontWeight)` from `src/theme/typography.ts` to the exact
 * font face key loaded via `useFonts` in `App.tsx`.
 *
 * On Android, React Native requires omitting `fontWeight` when using static
 * weighted font face names (such as `DMSans_700Bold`); otherwise Android may
 * ignore the custom font and fall back to the system typeface.
 */
const resolveFontFace = (
  fontFamily: string,
  fontWeight: FontWeightValue,
): string => {
  if (fontFamily === fontFamilies.lora) {
    return fontWeight === '500' ? fontFaces.loraMedium : fontFaces.loraRegular;
  }

  if (fontFamily === fontFamilies.dmSans) {
    if (fontWeight === '700') {
      return fontFaces.dmSansBold;
    }
    if (fontWeight === '500') {
      return fontFaces.dmSansMedium;
    }
    return fontFaces.dmSansRegular;
  }

  return fontFamily;
};

/**
 * Converts a Rasa `TypographyStyle` token into a React Native `TextStyle`
 * bound to the loaded Expo Google Font face for consistent iOS & Android rendering.
 */
export const resolveTextStyle = (
  style: TypographyStyle,
  color?: string,
): TextStyle => ({
  fontFamily: resolveFontFace(style.fontFamily, style.fontWeight),
  fontSize: style.fontSize,
  lineHeight: style.lineHeight,
  letterSpacing: style.letterSpacing,
  ...(color !== undefined ? { color } : {}),
});
