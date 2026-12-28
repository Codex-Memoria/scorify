import { useAction } from '@/hooks/useAction';
import { useRoundWording } from '@/hooks/useRoundWording';
import { useT } from '@/i18n';
import type { RoundEnd } from '@/features/round-entry/utils/roundEnd';
import { roundConfirmText } from '@/features/round-entry/utils/roundEndText';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** The round a sheet's main button validates: what it does to the game, and how to save it. */
export interface RoundValidation {
  /** Why the round ends the game, none while it goes on. */
  readonly end: RoundEnd | undefined;
  readonly save: () => void;
}

/**
 * The main button of every round sheet: saves the round, after asking when it ends the game (decisions 0012 and 0013).
 * @param backLabel - what the way back says where the round has another name: « Revenir au classement ».
 */
export function useValidateRound(backLabel?: string): (round: Readonly<RoundValidation>) => void {
  const tr = useT();
  const words = useRoundWording();
  const dialogs = useDialogs();
  const [confirmEnd] = useAction(async (end: RoundEnd, save: () => void) => {
    const look = { cancelText: backLabel ?? words.backToRound, destructive: false };
    if (await dialogs.confirm(tr.game.finishTitle, roundConfirmText(tr, end), tr.round.validateAndEnd, look)) save();
  });
  return ({ end, save }) => {
    if (end) confirmEnd(end, save);
    else save();
  };
}
