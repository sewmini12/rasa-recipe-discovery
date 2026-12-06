/**
 * Rasa Design System — Spacing & Layout Tokens
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (board 2:153, 2:1877 & 36 mobile screens)
 *
 * Explicitly separates:
 * 1. `figmaSpacing`    — Documented spacing scale on Foundations board (2:153): 4, 8, 12, 16, 24, 32, 48.
 * 2. `inferredSpacing` — Frequently used actual auto-layout gap/padding values on screens: 2, 10, 14, 20.
 * 3. `layout`          — Reference viewport, touch target, screen margin, and component dimension tokens.
 */

/** Documented spacing scale from Foundations board `2:153`. */
export const figmaSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

/** Frequently used actual spacing values inferred from the 36 mobile screens. */
export const inferredSpacing = {
  /** Banner title-to-subtitle vertical gap (21 usages). */
  xxs: 2,
  /** Compact gap observed in screen sub-layouts (5 usages). */
  smPlus: 10,
  /** List card image-to-text gap & chip/banner horizontal padding (58 usages). */
  mdPlus: 14,
  /** Primary vertical section gap on screens & tab bar bottom padding (38 usages). */
  lgPlus: 20,
} as const;

/** Complete numeric spacing scale combining documented and inferred Figma values. */
export const spacing = {
  0: 0,
  /** Inferred from screens (banner text stack gap). */
  2: inferredSpacing.xxs,
  /** Explicit Figma token (2:153). */
  4: figmaSpacing.xs,
  /** Explicit Figma token (2:153). */
  8: figmaSpacing.sm,
  /** Inferred from screens. */
  10: inferredSpacing.smPlus,
  /** Explicit Figma token (2:153). */
  12: figmaSpacing.md,
  /** Inferred from screens (list card gap, banner/chip horizontal padding). */
  14: inferredSpacing.mdPlus,
  /** Explicit Figma token (2:153). */
  16: figmaSpacing.lg,
  /** Inferred from screens (primary vertical section gap). */
  20: inferredSpacing.lgPlus,
  /** Explicit Figma token (2:153) — standard screen horizontal margin. */
  24: figmaSpacing.xl,
  /** Explicit Figma token (2:153). */
  32: figmaSpacing.xxl,
  /** Explicit Figma token (2:153). */
  48: figmaSpacing.xxxl,
} as const;

/** Screen, navigation, and component layout dimensions extracted from Figma. */
export const layout = {
  // --- Explicit platform rules (2:153 & 2:1877) ---
  referenceWidth: 393,
  referenceHeight: 852,
  minTouchTarget: 44,

  // --- Screen grid (inferred across all 36 screens) ---
  screenHorizontalPadding: 24,
  contentWidth: 345, // 393 - (24 * 2)
  sectionGap: 20,

  // --- System & navigation bars ---
  statusBarHeight: 48,
  tabBarHeight: 86,
  tabBarPaddingTop: 12,
  tabBarPaddingHorizontal: 12,
  tabBarPaddingBottom: 20,
  tabItemGap: 4,

  // --- Core component heights & dimensions ---
  buttonHeight: 54,
  textInputHeight: 48,
  searchFieldHeight: 50,
  chipHeight: 36,
  chipPaddingVertical: 9,
  chipPaddingHorizontal: 14,
  offlineBannerHeight: 68,
  featuredCardHeight: 300,
  featuredCardImageHeight: 196,
  listCardHeight: 104,
  listCardThumbnailSize: 104,
  iconSize: 24,
  confirmationIconSize: 48,
} as const;

export type FigmaSpacingToken = keyof typeof figmaSpacing;
export type InferredSpacingToken = keyof typeof inferredSpacing;
export type SpacingToken = keyof typeof spacing;
export type LayoutToken = keyof typeof layout;
