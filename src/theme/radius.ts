/**
 * Rasa Design System — Border Radius Tokens
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (board 2:153 & 36 mobile screens)
 *
 * Note on Figma drift:
 * Foundations board `2:153` documents `12 · 20 · 28`, but `28` is unused on mobile screens while
 * `2, 8, 14, 16, 18, 22, 24` are actively used across components and screens (`16` is the most
 * frequent radius with 124 usages). All actual Figma values are preserved here so components
 * match the screens faithfully without forcing everything into 12/20/28.
 */

/** Documented radius values listed on Foundations board `2:153` (for reference). */
export const figmaDocumentedRadius = {
  sm: 12,
  md: 20,
  /** Documented on `2:153`, 0 usages across the 36 mobile screens. */
  lg: 28,
} as const;

/**
 * Actual border radius tokens observed across Figma components and screens,
 * plus an implementation `pill` token for full capsule shapes.
 */
export const radius = {
  /** Sharp / unrounded edge (e.g. clipped top image inside rounded parent). */
  none: 0,
  /** Inferred: Cooking step progress bar segments (`169 × 4`). */
  progressBar: 2,
  /** Board only: Colour swatch rectangles on Foundations board (`2:100`). */
  swatch: 8,
  /** Explicit (`2:153`): `Text field` input (`345 × 48`), inline toast banners. */
  sm: 12,
  /** Inferred: `Search field` (`345 × 50`), `Connection / Offline` banner, recipe callouts. */
  md: 14,
  /** Inferred (124 usages): Buttons (`54px`), `Recipe / List` cards, `104 × 104` thumbnails. */
  lg: 16,
  /** Inferred: Explore cuisine cards (`345 × 104`), Profile offline storage card. */
  cuisineCard: 18,
  /** Explicit (`2:153`): `Recipe / Featured` card, Profile Account summary, screens 23–25 hero photos. */
  xl: 20,
  /** Inferred: Recipe detail (`345 × 248`), cooking step (`345 × 208`), ready-to-serve (`345 × 300`) photos. */
  heroPhoto: 22,
  /** Inferred: Filter/category chips (`h: 36`) & `01 · Welcome` editorial hero photo (`345 × 304`). */
  xxl: 24,
  /** Implementation addition: Guaranteed full capsule / pill radius in React Native. */
  pill: 9999,
} as const;

/** Numeric lookup preserving every exact Figma radius value directly. */
export const radiusScale = {
  0: radius.none,
  2: radius.progressBar,
  8: radius.swatch,
  12: radius.sm,
  14: radius.md,
  16: radius.lg,
  18: radius.cuisineCard,
  20: radius.xl,
  22: radius.heroPhoto,
  24: radius.xxl,
  pill: radius.pill,
} as const;

export type RadiusToken = keyof typeof radius;
export type RadiusScaleToken = keyof typeof radiusScale;
