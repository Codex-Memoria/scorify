import type { FlipSide, UnoCard, UnoCardValue } from '@/domain/rulesets/uno/uno';
import type { Theme } from '@/theme/theme.types';

/** The colours a card face is drawn in. */
export interface CardFace {
  readonly bg: string;
  /** The glyph's colour. */
  readonly ink: string;
  /** The outline; the ink outlines a card that has none. */
  readonly border?: string;
  /** The points under an action or a wild card. */
  readonly sub: string;
}

// Uno Flip's dark side, as printed: anthracite faces, cream digits and gold actions.
const DARK_FACE = '#3E4247';
const DARK_DIGIT = '#FFFDF8';
const DARK_ACTION = '#F2CC6B';
// The four colours outlining digit cards on each side of Uno Flip.
const LIGHT_SUITS = ['#C8372D', '#C9910E', '#2E8B57', '#2F6DB5'];
const DARK_SUITS = ['#D6408F', '#1A9E9E', '#E07A1F', '#8A5BC4'];

/** A card's face: numbers and wild cards in ink, actions outlined in the accent, and Uno Flip's own colours on each side. */
export function cardFace(th: Theme, { card, kind }: Readonly<Pick<UnoCardValue, 'card' | 'kind'>>, side: FlipSide | undefined): CardFace {
  const suit = suitOf(card, side);
  if (side === 'dark') return { bg: DARK_FACE, ink: kind === 'action' ? DARK_ACTION : DARK_DIGIT, ...borderOf(suit), sub: DARK_DIGIT };
  return {
    bg: th.colors.surface,
    ink: kind === 'action' ? th.colors.accent : th.colors.text,
    ...borderOf(suit ?? (kind === 'number' ? th.colors.inputBorder : undefined)),
    sub: th.colors.textMuted,
  };
}

function borderOf(border: string | undefined): Pick<CardFace, 'border'> {
  return border === undefined ? {} : { border };
}

function suitOf(card: UnoCard, side: FlipSide | undefined): string | undefined {
  if (typeof card !== 'number' || !side) return undefined;
  return (side === 'dark' ? DARK_SUITS : LIGHT_SUITS)[card % 4];
}
