/**
 * Rasa Design System — Shadows & Elevation
 *
 * Source of truth: Figma file LZF0mEySBplLVojF1sBLJq (Page 1, board 2:90 & 36 mobile screens)
 *
 * Audit result:
 * - Local Effect Styles: 0
 * - Visible shadow / blur effects across entire page: 0
 *
 * Rasa uses a 100% flat design system. Visual separation is achieved purely through
 * surface contrast (`#FFFFFF` cards on `#FFF9F3` cream canvas, `#EDF2E9` soft callouts,
 * `#F3EDE5` chips) and `1px` `#E9E0D6` borders on text inputs.
 *
 * No drop shadows or elevation effects are exported.
 */

export interface FlatShadowStyle {
  readonly shadowColor: 'transparent';
  readonly shadowOffset: { readonly width: 0; readonly height: 0 };
  readonly shadowOpacity: 0;
  readonly shadowRadius: 0;
  readonly elevation: 0;
}

/** Explicit zero-elevation style object confirming the flat design system. */
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
} as const satisfies Record<'none', FlatShadowStyle>;

export type ShadowToken = keyof typeof shadows;
