import type { ParticipantId } from '@/domain/game/ids';
import { matchScoresOf } from '@/domain/rulesets/match/match';
import type { MatchClosing } from '@/features/round-entry/match/utils/matchClosing';
import { useAction } from '@/hooks/useAction';
import { useT } from '@/i18n';
import type { RoundSubmit } from '@/features/round-entry/hooks/useSubmitRound';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** Closes a match, none when nothing is in it yet, its sides called by `nameOf`. */
type CloseMatch = (closing: MatchClosing | undefined, nameOf: (sideId: ParticipantId) => string) => void;

/**
 * Saves a match as a round: at its end for its winner; closed ahead of it, after asking, for the side ahead,
 * or as a draw when level. A match with nothing in it is not saved.
 * @param submit - the sheet's round save.
 * @param clear - drops the match's draft once it is saved.
 * @returns the save, given the match as it closes and how its sides are called.
 */
export function useCloseMatch(submit: RoundSubmit['submit'], clear: () => void): CloseMatch {
  const tr = useT();
  const dialogs = useDialogs();
  const [confirmStop] = useAction(async (name: string | undefined, save: () => void) => {
    const outcome = name === undefined ? tr.match.stopDraw : tr.match.stopWinner(name);
    const look = { cancelText: tr.match.stopCancel, destructive: false };
    if (await dialogs.confirm(tr.match.stopTitle, outcome, tr.match.stopConfirm, look)) save();
  });

  return (closing, nameOf) => {
    if (!closing) return;
    const { ids, record, winnerId, leaderId } = closing;
    const save = (id: ParticipantId | undefined): void => submit(matchScoresOf(ids, id), { match: record }, clear);
    if (winnerId) save(winnerId);
    else confirmStop(leaderId && nameOf(leaderId), () => save(leaderId));
  };
}
