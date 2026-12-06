/**
 * Rasa Design System — Colour Tokens
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (Page 1, board 2:90 & 36 screens)
 *
 * Explicitly separates:
 * 1. `figmaColors`    — Exact variables defined in Figma's `Rasa · Tokens` collection (Mode 1).
 * 2. `inferredColors` — Hardcoded hex colours consistently used across Figma components & screens
 *                       that are not bound to Figma variables.
 *
 * Note: No error, destructive, or warning colours are defined in the Figma file.
 * They are intentionally omitted here to avoid inventing unapproved visual styles.
 */

/** Explicit Figma variables from `Rasa · Tokens` (`VariableCollectionId:2:101`, Mode 1). */
export const figmaColors = {
  /** Screen / app canvas background (all 36 screens). VariableID:2:102 */
  cream: '#FFF9F3',
  /** Primary text, headings, status bar text, default icon stroke. VariableID:2:107 */
  ink: '#25231F',
  /** Secondary/helper text, placeholders, metadata, inactive tabs & chips. VariableID:2:112 */
  muted: '#756C63',
  /** Brand accent defined on swatch board (0 usages across mobile screens). VariableID:2:117 */
  primary: '#E86A33',
  /** Primary CTA fill, active tab icon & label, active chip fill, links, overlines, wordmark. VariableID:2:122 */
  action: '#C95124',
  /** Input border (1px), inactive cooking step progress segment. VariableID:2:127 */
  line: '#E9E0D6',
  /** Offline-available status text, offline/reconnected banner text, favourites offline count. VariableID:2:132 */
  green: '#38634A',
  /** Offline banner fill, reconnected/undo toast fill, cooking tip & offline storage card fill. VariableID:2:137 */
  soft: '#EDF2E9',
} as const;

/** Inferred surface & control colours observed on Figma components/screens without variable bindings. */
export const inferredColors = {
  /** Card surfaces, text/search input fill, tab bar background, primary button & active chip text. */
  white: '#FFFFFF',
  /** Inactive quick-category and filter chip background. */
  neutralChip: '#F3EDE5',
  /** `Button / Secondary` (2:212) background fill. */
  secondaryButton: '#F6E9DD',
  /** `Button / Disabled` (2:214) background fill (Foundations board). */
  disabledButton: '#EEE8E0',
  /** `Button / Disabled` (2:214) label text (Foundations board). */
  disabledText: '#958B80',
} as const;

/** Flat combined colour palette preserving all explicit Figma tokens and inferred surface tokens. */
export const colors = {
  ...figmaColors,
  ...inferredColors,
} as const;

/**
 * Semantic role mappings built strictly from `figmaColors` and `inferredColors`.
 * No invented colours are introduced.
 */
export const semanticColors = {
  background: {
    canvas: figmaColors.cream,
    surface: inferredColors.white,
    chipInactive: inferredColors.neutralChip,
    callout: figmaColors.soft,
  },
  text: {
    primary: figmaColors.ink,
    secondary: figmaColors.muted,
    accent: figmaColors.action,
    onAction: inferredColors.white,
    statusOffline: figmaColors.green,
    disabled: inferredColors.disabledText,
  },
  interactive: {
    primaryFill: figmaColors.action,
    primaryText: inferredColors.white,
    secondaryFill: inferredColors.secondaryButton,
    secondaryText: figmaColors.action,
    disabledFill: inferredColors.disabledButton,
    disabledText: inferredColors.disabledText,
    tabActive: figmaColors.action,
    tabInactive: figmaColors.muted,
    chipActiveFill: figmaColors.action,
    chipActiveText: inferredColors.white,
    chipInactiveFill: inferredColors.neutralChip,
    chipInactiveText: figmaColors.muted,
  },
  border: {
    input: figmaColors.line,
    progressInactive: figmaColors.line,
    progressActive: figmaColors.action,
  },
  status: {
    offlineBackground: figmaColors.soft,
    offlineText: figmaColors.green,
    offlineIcon: figmaColors.ink,
    reconnectedBackground: figmaColors.soft,
    reconnectedText: figmaColors.green,
  },
} as const;

export type FigmaColorToken = keyof typeof figmaColors;
export type InferredColorToken = keyof typeof inferredColors;
export type ColorToken = keyof typeof colors;
export type ColorValue = (typeof colors)[ColorToken];
