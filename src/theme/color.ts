/**
 * Colour arithmetic on opaque `#RRGGBB` strings, the format of every theme colour: parsing, blending,
 * transparency and WCAG 2 contrast.
 */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** `color` blended into `base` (weight 0 = base, 1 = color), as an opaque `#RRGGBB`. */
export function blend(base: string, color: string, weight: number): string {
  const from = parseHex(base);
  const to = parseHex(color);
  const mix = (a: number, b: number): string => byte(a + (b - a) * weight);
  return `#${mix(from.r, to.r)}${mix(from.g, to.g)}${mix(from.b, to.b)}`;
}

/** The three 0–255 channels of an opaque `#RRGGBB` colour; anything else throws. */
function parseHex(hex: string): Rgb {
  if (!HEX.test(hex)) throw new Error(`Expected an opaque #RRGGBB colour, got "${hex}"`);
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 0xff, g: (value >> 8) & 0xff, b: value & 0xff };
}

const byte = (value: number): string => Math.round(value).toString(16).padStart(2, '0').toUpperCase();

/** `hex` at the given opacity (0–1), as `#RRGGBBAA`. */
export function withAlpha(hex: string, alpha: number): string {
  if (!(alpha >= 0 && alpha <= 1)) throw new Error(`Expected an opacity between 0 and 1, got ${alpha}`);
  parseHex(hex);
  return `${hex.toUpperCase()}${byte(alpha * 255)}`;
}

/** WCAG 2 relative luminance, from 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  const linear = (channel: number): number => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2 contrast ratio between two opaque colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * Whether a colour is dark enough to need light text on it. The 0.345 luminance threshold sits above
 * WCAG's equal-contrast point (about 0.18) so mid-tones such as #5A8F9E keep light text, as in the palettes.
 */
export function isDark(hex: string): boolean {
  return luminance(hex) <= 0.345;
}

/** WCAG AA's least contrast for text. */
export const AA_TEXT_CONTRAST = 4.5;

/**
 * The text colour to draw on the opaque `bg`: `preferred` when it reaches WCAG AA, else white or black,
 * whichever reads best. One of those two always reaches 4.58:1, mid-tones included.
 */
export function legibleOn(bg: string, preferred: string): string {
  if (contrastRatio(preferred, bg) >= AA_TEXT_CONTRAST) return preferred;
  return contrastRatio('#FFFFFF', bg) >= contrastRatio('#000000', bg) ? '#FFFFFF' : '#000000';
}

/** WCAG 1.4.11's least contrast for a graphic needed to understand the content, such as a chart's line. */
export const GRAPHIC_CONTRAST = 3;
/** How far each try moves a colour toward its ink: twenty tries at most. */
const STROKE_STEP = 0.05;

/**
 * `color` as a line drawn on the opaque `bg`: itself when it stands out at 3:1, else moved toward `ink`
 * (the theme's text, which reads on `bg`) just far enough to, so a pale palette colour keeps its hue.
 */
export function strokeOn(color: string, bg: string, ink: string): string {
  for (let weight = 0; weight < 1; weight += STROKE_STEP) {
    const stroke = blend(color, ink, weight);
    if (contrastRatio(stroke, bg) >= GRAPHIC_CONTRAST) return stroke;
  }
  return ink;
}

const RGBA = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/;

/** `color`, opaque or `rgba()`, as it shows over the opaque `base`, so it can be measured. */
export function shownOver(color: string, base: string): string {
  const rgba = RGBA.exec(color);
  if (!rgba) return color;
  const [, r, g, b, alpha] = rgba;
  // RGBA's four groups always take part in a match.
  if (r === undefined || g === undefined || b === undefined || alpha === undefined) throw new Error(`Unreadable rgba() colour "${color}"`);
  return blend(base, `#${byte(Number(r))}${byte(Number(g))}${byte(Number(b))}`, Number(alpha));
}
