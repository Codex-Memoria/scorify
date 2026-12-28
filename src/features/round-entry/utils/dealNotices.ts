import { traitsOf } from '@/domain/game/calculators';
import type { DealGame } from '@/domain/game/dealRounds';
import { DEAL_REFUSAL_KEYS, dealLockOf } from '@/domain/game/dealRounds';
import { canEnterOnSheet } from '@/domain/game/entrySheet';
import { dealLostByRescoring } from '@/domain/game/rounds';
import type { Dict } from '@/i18n';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

/**
 * What free entry tells of round `editIndex` (1-based) of a game that keeps its deals on a deal sheet: why that sheet does not
 * correct it, or that a correction by hand takes its deal off, and what it takes off the next deal. None for a new round or another game.
 */
export function dealNoticesOf(tr: Dict, game: DealGame, editIndex: number | undefined): NoticeContent[] {
  if (editIndex === undefined || !traitsOf(game.rulesSnapshot).keepsDeal || !canEnterOnSheet('belote', game.participants.length)) return [];
  const lock = dealLockOf(game, editIndex);
  const lost = dealLostByRescoring(game.rounds, editIndex);

  return [
    { kind: 'info', message: lock ? tr.errors[DEAL_REFUSAL_KEYS[lock]] : tr.belote.dropsDeal },
    ...(lost === undefined ? [] : [{ kind: 'warning', message: tr.belote.dropsNextDeal(lost) } as const]),
  ];
}
