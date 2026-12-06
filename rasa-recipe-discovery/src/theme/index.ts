/**
 * Rasa Design System — Unified Theme Entry Point
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (Page 1, board 2:90 & 36 screens)
 */

import { colors, figmaColors, inferredColors, semanticColors } from './colors';
import { figmaDocumentedRadius, radius, radiusScale } from './radius';
import { shadows } from './shadows';
import { figmaSpacing, inferredSpacing, layout, spacing } from './spacing';
import {
  DEFAULT_LETTER_SPACING,
  DEFAULT_LINE_HEIGHT_MULTIPLIER,
  figmaTextStyles,
  fontFaces,
  fontFamilies,
  fontWeights,
  lineHeightFor,
  screenTypography,
  typography,
} from './typography';

export {
  colors,
  figmaColors,
  inferredColors,
  semanticColors,
  typography,
  figmaTextStyles,
  screenTypography,
  fontFamilies,
  fontFaces,
  fontWeights,
  lineHeightFor,
  DEFAULT_LINE_HEIGHT_MULTIPLIER,
  DEFAULT_LETTER_SPACING,
  spacing,
  figmaSpacing,
  inferredSpacing,
  layout,
  radius,
  radiusScale,
  figmaDocumentedRadius,
  shadows,
};

export type {
  ColorToken,
  ColorValue,
  FigmaColorToken,
  InferredColorToken,
} from './colors';
export type {
  FigmaTextStyleToken,
  FontWeightValue,
  ScreenTypographyToken,
  TypographyStyle,
} from './typography';
export type {
  FigmaSpacingToken,
  InferredSpacingToken,
  LayoutToken,
  SpacingToken,
} from './spacing';
export type { RadiusScaleToken, RadiusToken } from './radius';
export type { FlatShadowStyle, ShadowToken } from './shadows';

export const theme = {
  colors,
  semanticColors,
  typography,
  spacing,
  layout,
  radius,
  radiusScale,
  shadows,
} as const;

export type Theme = typeof theme;
