import { useRouter } from 'expo-router';
import { dealerFor } from '@/domain/game/dealer';
import type { ParticipantId } from '@/domain/game/ids';
import { canDeleteRound, canEditRound } from '@/domain/game/rounds';
import type { Game } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { RemovedRoundModel } from '@/hooks/useRemovedRound';
import { useRemovedRound } from '@/hooks/useRemovedRound';
import { roundWordingOf } from '@/utils/roundWording';
import { correctionHref } from '@/features/play/utils/sheetRoute';
import type { SpokenLine } from '@/features/play/utils/spokenLine';
import type { Standing } from '@/features/play/utils/standings';
import { sheetProgress, standingsOf } from '@/features/play/utils/standings';

/** Everything the score sheet shows, worked out once per sheet and passed to its lines. */
export interface ScoreSheetModel {
  /** The seats from first to last, each with its gap to the leader and its last turn's score. */
  readonly standings: readonly Standing[];
  /** « Tour 2 / 5 », or a darts game's « Volées 4 / 10 », and how a screen reader says it (sheetProgress); none for a finish order. */
  readonly progress: SpokenLine | undefined;
  /** The seat dealing the next round of a running game. */
  readonly nextDealerId: ParticipantId | undefined;
  /**
   * Asks whether to edit or delete round `index` (1-based, as numbered on the sheet), then does it (a deletion goes through,
   * `removedRound` offers it back); undefined on a read-only sheet.
   */
  readonly chooseRoundAction: ((index: number) => void) | undefined;
  /** The round just deleted from this game, on either of its screens, whose banner the screen draws. */
  readonly removedRound: RemovedRoundModel;
}

/**
 * The standings, progress, dealer and round actions of `game`'s score sheet; none without a game.
 * The screens' hooks call it, and the sheet's components only draw what it gives (decision 0007).
 * @param readOnly - true for a sheet whose rounds offer no menu: `chooseRoundAction` is then undefined.
 */
export function useScoreSheet(game: Readonly<Game> | undefined, readOnly = false): ScoreSheetModel | undefined {
  const removed = useRemovedRound(game);
  const chooseRoundAction = useRoundAction(game, removed);
  const tr = useT();
  if (!game) return undefined;
  return {
    standings: standingsOf(tr, game),
    progress: sheetProgress(tr, game),
    nextDealerId: game.status === 'running' ? dealerFor(game, game.rounds.length + 1)?.id : undefined,
    chooseRoundAction: readOnly ? undefined : chooseRoundAction,
    removedRound: removed,
  };
}

/**
 * Asks whether to edit or delete a round of `game`, then does it: a deletion goes through at once, and
 * the games service keeps the round to be put back. Choosing a round is an action, which takes down the banner of the previous one.
 */
function useRoundAction(game: Readonly<Game> | undefined, removed: RemovedRoundModel): (index: number) => void {
  const tr = useT();
  const dialogs = useDialogs();
  const router = useRouter();
  const { games } = useServices();
  // A round scored from its record is only deleted, and a Belote deal in a litige (points held for the next deal, canDeleteRound) only
  // corrected; the deletion is still a choice, never a bare tap.
  const roundChoice = async (target: Readonly<Game>, index: number): Promise<'edit' | 'delete' | null> => {
    if (!canDeleteRound(target, index)) return 'edit';
    const deletion = { key: 'delete', text: tr.common.delete, destructive: true } as const;
    const edition = { key: 'edit', text: tr.rounds.editShort } as const;
    return dialogs.choose(
      roundWordingOf(tr, target.rulesSnapshot).title(index),
      '',
      canEditRound(target.rulesSnapshot) ? [edition, deletion] : [deletion]
    );
  };
  const [chooseRoundAction] = useAction(async (index: number) => {
    removed.dismiss();
    if (!game) return;
    const choice = await roundChoice(game, index);
    if (choice === 'edit') router.push(correctionHref(game, index));
    if (choice === 'delete') await games.deleteRound(game.id, index);
  });
  return chooseRoundAction;
}
