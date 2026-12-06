/**
 * Rasa Design System — Typography Scale
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (5 local Text Styles & 36 mobile screens)
 *
 * Font families from Figma:
 * - Lora    (Regular 400, Medium 500) — Editorial display, page titles, section headings, wordmark
 * - DM Sans (Regular 400, Medium 500, Bold 700) — UI, body copy, labels, buttons, tabs, metadata
 *
 * Defaults observed across all Figma styles & screens:
 * - Line height: 140% (`1.4 * fontSize`)
 * - Letter spacing: 0
 *
 * Font loading note:
 * Neither `expo-font` nor Google Font packages (`@expo-google-fonts/lora`, `@expo-google-fonts/dm-sans`)
 * are currently installed in this project. Once loaded via Expo, map the font face names below
 * (or pass the loaded PostScript/Expo font keys) to ensure Android & iOS render exact weights.
 */

export type FontWeightValue = '400' | '500' | '700';

export interface TypographyStyle {
  readonly fontFamily: string;
  readonly fontWeight: FontWeightValue;
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing: number;
}

/** Raw Figma font family names. */
export const fontFamilies = {
  /** Serif — editorial display & headings. */
  lora: 'Lora',
  /** Sans-serif — UI controls, body copy, labels & metadata. */
  dmSans: 'DM Sans',
} as const;

/**
 * Recommended Expo / React Native font face keys once `@expo-google-fonts/lora`
 * and `@expo-google-fonts/dm-sans` are installed and loaded via `expo-font`.
 * (Implementation addition — not Figma tokens.)
 */
export const fontFaces = {
  loraRegular: 'Lora_400Regular',
  loraMedium: 'Lora_500Medium',
  dmSansRegular: 'DMSans_400Regular',
  dmSansMedium: 'DMSans_500Medium',
  dmSansBold: 'DMSans_700Bold',
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  bold: '700',
} as const satisfies Record<string, FontWeightValue>;

export const DEFAULT_LINE_HEIGHT_MULTIPLIER = 1.4;
export const DEFAULT_LETTER_SPACING = 0;

/** Computes the exact 140% line-height used across the Figma file. */
export const lineHeightFor = (
  fontSize: number,
  multiplier: number = DEFAULT_LINE_HEIGHT_MULTIPLIER,
): number => Number((fontSize * multiplier).toFixed(1));

const makeStyle = (
  fontFamily: (typeof fontFamilies)[keyof typeof fontFamilies],
  fontWeight: FontWeightValue,
  fontSize: number,
): TypographyStyle => ({
  fontFamily,
  fontWeight,
  fontSize,
  lineHeight: lineHeightFor(fontSize),
  letterSpacing: DEFAULT_LETTER_SPACING,
});

/**
 * Explicit Local Text Styles defined in Figma (5 styles).
 * Note: Screen layers are not formally bound to these IDs in Figma, so `screenTypography`
 * below preserves all additional sizes observed across the 36 mobile screens.
 */
export const figmaTextStyles = {
  /** `Rasa/Display` — Lora Regular 32 */
  display: makeStyle(fontFamilies.lora, fontWeights.regular, 32),
  /** `Rasa/Heading` — Lora Regular 24 */
  heading: makeStyle(fontFamilies.lora, fontWeights.regular, 24),
  /** `Rasa/Body` — DM Sans Regular 16 */
  body: makeStyle(fontFamilies.dmSans, fontWeights.regular, 16),
  /** `Rasa/Label` — DM Sans Regular 14 */
  label: makeStyle(fontFamilies.dmSans, fontWeights.regular, 14),
  /** `Rasa/Caption` — DM Sans Regular 12 */
  caption: makeStyle(fontFamilies.dmSans, fontWeights.regular, 12),
} as const satisfies Record<string, TypographyStyle>;

/**
 * Inferred Typography Presets observed across the 36 mobile screens and Foundations components.
 * Preserves exact Figma font family, weight, size, 140% line-height, and 0 letter-spacing
 * so individual screens can be reproduced accurately.
 */
export const screenTypography = {
  // --- Lora (Editorial / Display / Headings) ---
  /** Board wordmark `"rasa"` (Foundations board 2:97). */
  wordmarkBoard: makeStyle(fontFamilies.lora, fontWeights.medium, 58),
  /** Welcome screen wordmark `"rasa"` (01 · Welcome). */
  wordmarkWelcome: makeStyle(fontFamilies.lora, fontWeights.medium, 48),
  /** Hero display: `"Good food. Everyday joy."`, `"You made something good."` */
  heroDisplay: makeStyle(fontFamilies.lora, fontWeights.regular, 34),
  /** Auth & cooking step display: `"Welcome back."`, `"Prep the pan."` */
  authDisplay: makeStyle(fontFamilies.lora, fontWeights.regular, 32),
  /** Standard screen title: `"Find your flavour."`, `"Quick & delicious"`, `"Make it yours"` */
  pageTitle: makeStyle(fontFamilies.lora, fontWeights.regular, 30),
  /** Discover greeting: `"Hello, Maya."` */
  greeting: makeStyle(fontFamilies.lora, fontWeights.regular, 29),
  /** Empty state title: `"No recipes found"` */
  emptyHeading: makeStyle(fontFamilies.lora, fontWeights.regular, 25),
  /** Recipe detail section heading: `"Ingredients"`, `"Let's make it"` */
  sectionHeading: makeStyle(fontFamilies.lora, fontWeights.regular, 24),
  /** Profile user name: `"Maya Chen"` */
  profileName: makeStyle(fontFamilies.lora, fontWeights.regular, 23),
  /** Discover/Explore section subheading: `"On the menu today"`, `"Explore by cuisine"` */
  sectionSubheading: makeStyle(fontFamilies.lora, fontWeights.regular, 22),
  /** Discover weeknight heading: `"Weeknight favourites"` */
  weeknightHeading: makeStyle(fontFamilies.lora, fontWeights.regular, 21),
  /** Profile card heading: `"Your kitchen travels with you."` */
  profileCardTitle: makeStyle(fontFamilies.lora, fontWeights.regular, 19),
  /** Filter group heading: `"Cooking time"`, `"Dietary preference"`, `"Difficulty"` */
  filterGroupTitle: makeStyle(fontFamilies.lora, fontWeights.regular, 18),
  /** Explore cuisine card title: `"Mediterranean"`, `"Italian"` */
  cuisineCardTitle: makeStyle(fontFamilies.lora, fontWeights.regular, 17),

  // --- DM Sans (UI / Body / Controls / Metadata) ---
  /** Featured recipe card title & recipe fact stats (`"25 min"`, `"Easy"`). */
  featuredCardTitle: makeStyle(fontFamilies.dmSans, fontWeights.bold, 18),
  /** Recipe direction step heading (`"01 Prep the pan · 5 min"`). */
  stepHeading: makeStyle(fontFamilies.dmSans, fontWeights.bold, 17),
  /** Active cooking step instruction body copy. */
  cookingBody: makeStyle(fontFamilies.dmSans, fontWeights.regular, 17),
  /** Primary, Secondary, and Disabled button label. */
  buttonLabel: makeStyle(fontFamilies.dmSans, fontWeights.bold, 16),
  /** Subtitle / intro lead paragraph. */
  bodyLead: makeStyle(fontFamilies.dmSans, fontWeights.regular, 16),
  /** Recipe list card title (`"Basil pesto pappardelle"`). */
  listCardTitle: makeStyle(fontFamilies.dmSans, fontWeights.bold, 15),
  /** Text field input value and placeholder. */
  inputValue: makeStyle(fontFamilies.dmSans, fontWeights.regular, 15),
  /** Standard UI body, search placeholder, ingredient rows. */
  body: makeStyle(fontFamilies.dmSans, fontWeights.regular, 14),
  /** Inline action links (`"Already a member? Log in"`) & status bar time. */
  inlineLink: makeStyle(fontFamilies.dmSans, fontWeights.bold, 14),
  /** Active filter/category chip & offline banner title. */
  chipActive: makeStyle(fontFamilies.dmSans, fontWeights.bold, 13),
  /** `Text field` label (`"Email address"`). */
  fieldLabel: makeStyle(fontFamilies.dmSans, fontWeights.medium, 13),
  /** Inactive chip, featured card metadata, helper notes. */
  chipInactive: makeStyle(fontFamilies.dmSans, fontWeights.regular, 13),
  /** List card metadata (`"20 min · Italian"`), small helper captions. */
  caption: makeStyle(fontFamilies.dmSans, fontWeights.regular, 12),
  /** Status bar indicators & Foundations board eyebrow. */
  captionBold: makeStyle(fontFamilies.dmSans, fontWeights.bold, 12),
  /** Active bottom tab bar label. */
  tabLabelActive: makeStyle(fontFamilies.dmSans, fontWeights.bold, 11),
  /** `"Available offline"` status tag on list cards. */
  offlineTag: makeStyle(fontFamilies.dmSans, fontWeights.medium, 11),
  /** Inactive bottom tab bar label & offline banner subtitle. */
  tabLabelInactive: makeStyle(fontFamilies.dmSans, fontWeights.regular, 11),
  /** Uppercase eyebrow/overline (`"GOOD FOOD, GOOD MOOD"`, `"MEDITERRANEAN / HIGH PROTEIN"`). */
  overlineBold: makeStyle(fontFamilies.dmSans, fontWeights.bold, 10),
  /** Uppercase recipe category overline (`"THE EVERYDAY TABLE"`, `"OFFLINE RECIPE"`). */
  overlineRegular: makeStyle(fontFamilies.dmSans, fontWeights.regular, 10),
} as const satisfies Record<string, TypographyStyle>;

export const typography = {
  fontFamilies,
  fontFaces,
  fontWeights,
  lineHeightMultiplier: DEFAULT_LINE_HEIGHT_MULTIPLIER,
  defaultLetterSpacing: DEFAULT_LETTER_SPACING,
  figmaStyles: figmaTextStyles,
  styles: screenTypography,
} as const;

export type FigmaTextStyleToken = keyof typeof figmaTextStyles;
export type ScreenTypographyToken = keyof typeof screenTypography;
