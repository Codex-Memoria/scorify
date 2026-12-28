import type { TextStyle } from 'react-native';
import { LEADING } from '@/theme/scale';
import type { Leading } from './textSize';

type Side = 'Top' | 'Bottom';

/**
 * How far, in em, the farthest glyph of any title font reaches from the middle of its line (Ǻ in Baloo 2, 0.801): Android
 * clips a line at its view's edges, so a glyph reaching past half the line height is cut.
 */
export const GLYPH_REACH_EM = 0.81;

/** The room a title needs above its first line and below its last, so no glyph of its fonts is clipped. */
export function glyphRoomPt(pt: number, leading: Leading): number {
  return Math.ceil(pt * Math.max(0, GLYPH_REACH_EM - LEADING[leading] / 2));
}

/**
 * `style` with `roomPt` of padding added above and below the text and taken back by its margins: the text
 * draws into the room, and the layout around it does not move.
 */
export function withGlyphRoom(style: Readonly<TextStyle>, roomPt: number): TextStyle {
  if (roomPt === 0) return style;
  return {
    ...style,
    paddingTop: sideOf(style, 'padding', 'Top') + roomPt,
    paddingBottom: sideOf(style, 'padding', 'Bottom') + roomPt,
    marginTop: sideOf(style, 'margin', 'Top') - roomPt,
    marginBottom: sideOf(style, 'margin', 'Bottom') - roomPt,
  };
}

/** A side's padding or margin as the style sets it, from its own key, then the vertical one, then the shorthand. */
function sideOf(style: Readonly<TextStyle>, kind: 'padding' | 'margin', side: Side): number {
  const value = style[`${kind}${side}`] ?? style[`${kind}Vertical`] ?? style[kind] ?? 0;
  if (typeof value !== 'number') throw new Error(`A title's ${kind} must be in points to make room for its glyphs, got "${String(value)}"`);
  return value;
}
