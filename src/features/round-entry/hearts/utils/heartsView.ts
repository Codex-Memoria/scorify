import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import type { Participant } from '@/domain/game/types';
import type { HeartsResult } from '@/domain/rulesets/hearts/hearts';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { Dict } from '@/i18n';

interface DealState {
  readonly players: readonly Participant[];
  readonly queenId: ParticipantId | undefined;
  /** The table plays the jack of diamonds, and nobody has it yet. */
  readonly isJackMissing: boolean;
  readonly result: HeartsResult | undefined;
}

/** How many hearts are left to give out, or that all are given. */
export function poolStatusOf(tr: Dict, left: number): string {
  return left === 0 ? tr.hearts.poolDone : tr.hearts.missingHearts(left);
}

/** The moon shot first, then the queen and the jack to place, then whether the hearts add up. */
export function verdictOf(tr: Dict, name: NameOf, { players, queenId, isJackMissing, result }: Readonly<DealState>): DealVerdictView {
  const shooter = result?.ok ? players.find((p) => p.id === result.moonId) : undefined;
  if (shooter) return { text: tr.hearts.moonShot(name(shooter)), tone: 'success' };
  if (!queenId) return { text: tr.hearts.queen, tone: 'muted' };
  if (isJackMissing) return { text: tr.hearts.jack, tone: 'muted' };
  if (result?.ok) return { text: tr.hearts.ready, tone: 'success' };
  return { text: tr.hearts.allHearts, tone: 'muted' };
}
