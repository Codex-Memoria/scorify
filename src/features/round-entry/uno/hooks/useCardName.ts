import type { UnoCard } from '@/domain/rulesets/uno/uno';
import { useT } from '@/i18n';

/** The name of a card, for its label: « un 7 », « Passer ». */
export function useCardName(): (card: UnoCard) => string {
  const tr = useT();
  return (card) => (typeof card === 'number' ? tr.uno.number(card) : tr.uno.cards[card]);
}
