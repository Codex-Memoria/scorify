import type { Trump } from '@/domain/rulesets/belote/belote';
import { useT } from '@/i18n';

const SUIT_GLYPHS: Readonly<Record<Exclude<Trump, 'noTrump' | 'allTrump'>, string>> = { hearts: '♥', diamonds: '♦', spades: '♠', clubs: '♣' };

/** The mark of a trump after a bid: its suit symbol, or SA / TA. */
export function useTrumpMark(): (trump: Trump) => string {
  const tr = useT();
  return (trump) => {
    if (trump === 'noTrump' || trump === 'allTrump') return tr.belote.trumpMark[trump];
    return SUIT_GLYPHS[trump];
  };
}
