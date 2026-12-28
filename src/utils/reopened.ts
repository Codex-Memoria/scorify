import type { FinishedGame } from '@/domain/game/types';
import type { Dict } from '@/i18n';

/** Why a game ended by its rules plays on after a correction: nobody reaches the target, or its rule does not end it. */
export type ReopenedReason = 'target' | 'rule';

/** The route parameter that carries the reason from the end screen to the game screen it sends the player back to. */
export const REOPENED_PARAM = 'reopened';

/** The reason `ended` plays on once reopened; none for a game ended by hand, which the player chose to resume. */
export function reopenedReasonOf(ended: Readonly<FinishedGame>): ReopenedReason | undefined {
  if (ended.endReason === 'manual') return undefined;
  return ended.endReason === 'target' ? 'target' : 'rule';
}

/** The reason a route parameter carries, none for any other value. */
export function parseReopenedReason(value: string | undefined): ReopenedReason | undefined {
  return value === 'target' || value === 'rule' ? value : undefined;
}

/** What tells the player why the game plays on: the target nobody reaches, or the rule whose end does not hold. */
export function reopenedMessage(tr: Dict, reason: ReopenedReason, targetScore: number | undefined): string {
  return reason === 'target' && targetScore !== undefined ? tr.end.reopenedTarget(targetScore) : tr.end.reopenedRule;
}
