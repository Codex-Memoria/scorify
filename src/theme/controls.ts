import { legibleOn, shownOver, withAlpha } from './color';
import type { ButtonLook, Theme, ThemeSource } from './theme.types';

/**
 * Looks of the shared controls, worked out once per theme from its own tokens, so components draw
 * them without asking which theme is active (decision 0005).
 */

/** Lifts the chosen option of a segmented control off its track. */
const SEGMENT_SHADOW = '0 1px 2px rgba(60,40,20,0.1)';
/** The track's room around its options. */
const SEGMENT_PADDING_PT = 3;

/** The offsets at the start of a shadow layer: x then y, in points, with or without the unit. */
const SHADOW_OFFSETS = /^(-?\d*\.?\d+)(?:px)?\s+(-?\d*\.?\d+)(?:px)?(?:\s|$)/;

type Colors = Theme['colors'];

/** `radius` grown or shrunk by `delta`; square themes (radius 0) stay square. */
export const nudgeRadius = (radius: number, delta: number): number => (radius === 0 ? 0 : Math.max(0, radius + delta));

/** Panels: the theme's shadow, or a neon outline and glow. */
export function cardShadow(source: ThemeSource): string | undefined {
  const neon = source.effects?.neon;
  return neon ? `0 0 0 1px ${withAlpha(neon, 0.4)}, 0 0 14px ${withAlpha(neon, 0.33)}` : source.shadow.card;
}

/** The four button looks: the primary and danger faces in the display font, the secondary and ghost ones in the bold body font. */
export function buttonLooks(source: ThemeSource, c: Colors): Theme['button'] {
  const { fonts, shadow } = source;
  const neon = source.effects?.neon;
  const plain = { font: fonts.bodyBold, fontSize: 'callout', pressDepth: 2 } as const;
  const mainFace = { font: fonts.display, fontSize: 'button', border: null, pressDepth: 2 } as const;
  return {
    height: 56,
    primary: { ...mainFace, bg: c.primary, fg: c.onPrimary, ...shadowed(primaryShadow(c, shadow.button, neon)) },
    // The primary's face in the danger colours; the relief and the neon glow belong to the primary colour.
    danger: { ...mainFace, bg: c.danger, fg: c.onDanger, ...shadowed(shadow.button) },
    secondary: { ...plain, bg: c.surface, fg: c.text, border: c.outline, ...shadowed(shadow.button) },
    ghostOnDark: { ...plain, bg: withAlpha(c.onHero, 0.06), fg: c.onHero, border: withAlpha(c.onHero, 0.45), ...shadowed(undefined) },
  };
}

/** A button's shadow with the relief it leaves under the box, so the two never disagree. */
function shadowed(shadow: string | undefined): Pick<ButtonLook, 'shadow' | 'relief'> {
  return { shadow, relief: shadowDropPt(shadow) };
}

/** The primary button's solid relief, or its shadow with the neon glow of themes that have one. */
function primaryShadow(c: Colors, buttonShadow: string, neon: string | undefined): string {
  if (c.primaryRelief) return `0 5px 0 ${c.primaryRelief}`;
  return neon ? `${buttonShadow}, 0 0 18px ${withAlpha(c.primary, 0.53)}` : buttonShadow;
}

/**
 * How far the first layer of a CSS box shadow hangs below the box: its vertical offset, 0 for no shadow or one
 * cast upward. Blur, spread and the layers after the first (a neon glow) are not counted.
 * @throws Error when the layer does not start with its two offsets.
 */
export function shadowDropPt(shadow: string | undefined): number {
  if (shadow === undefined) return 0;
  const match = SHADOW_OFFSETS.exec(shadow);
  if (!match) throw new Error(`Expected a box shadow starting with its two offsets, got "${shadow}"`);
  return Math.max(0, Number(match[2]));
}

/** Segments are rounded rectangles at the theme's control radius, the choice raised as a card on a surface and filled with the theme's `heroPrimary` on the header. */
export function segmentLooks(source: ThemeSource, c: Colors): Theme['segment'] {
  const { control } = source.radius;
  return {
    surface: {
      track: c.border,
      radius: control,
      padding: SEGMENT_PADDING_PT,
      itemRadius: nudgeRadius(control, -2),
      fontSize: 'small',
      // Read on the track as it shows: the contrast theme's grey track takes black text.
      text: legibleOn(shownOver(c.border, c.surface), c.chipText),
      on: { bg: c.surface, fg: c.text, shadow: SEGMENT_SHADOW },
    },
    hero: {
      track: c.heroSoft,
      radius: nudgeRadius(control, 2),
      padding: SEGMENT_PADDING_PT,
      itemRadius: control,
      fontSize: 'small',
      text: legibleOn(shownOver(c.heroSoft, c.hero), c.heroSegText),
      on: { ...c.heroPrimary, shadow: undefined },
    },
  };
}
