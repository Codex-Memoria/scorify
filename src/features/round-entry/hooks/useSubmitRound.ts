import { useRouter } from 'expo-router';
import type { GameId, ParticipantId } from '@/domain/game/ids';
import type { DealRecord, Game, SheetEntries } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useRoundWordingFor } from '@/hooks/useRoundWording';
import { useServices } from '@/hooks/useServices';
import type { RoundOptions } from '@/services/games/createGamesService';

/** Saving a round from an entry sheet, and whether a save is running. */
export interface RoundSubmit {
  /** Saves the round, then runs `onSaved`, as a match clearing its draft; a failure is shown instead. */
  readonly submit: (scores: Readonly<Record<ParticipantId, number>>, options?: RoundOptions, onSaved?: () => void) => void;
  /**
   * Saves a Belote or Coinche deal as the next round, or in place of round `replaceIndex`, its scores worked out from
   * the deal; a refusal is shown instead.
   */
  readonly submitDeal: (deal: Readonly<DealRecord>, replaceIndex?: number) => void;
  /** Saves the end-of-game sheet as the next round, or in place of round `replaceIndex`, then runs `onSaved`. */
  readonly submitSheet: (sheet: SheetEntries, replaceIndex?: number, onSaved?: () => void) => void;
  readonly saving: boolean;
}

/** What a save does: whether its sheet stays open until the game ends, and what a failure says. */
export interface SubmitOptions {
  readonly stayOpen?: boolean;
  /** False for the game's own screen, which has no screen to go back to and opens the end screen itself once the game ends. */
  readonly closeOnSave?: boolean;
  readonly failure?: string;
}

/**
 * Saves a round from any entry sheet and closes it, or with `stayOpen` keeps it open until the game ends; the game screen
 * underneath opens the end screen if the round finished the game. `failure` is what a failed save says where the game has its own words for it.
 */
export function useSubmitRound(gameId: GameId, { stayOpen = false, closeOnSave = true, failure }: Readonly<SubmitOptions> = {}): RoundSubmit {
  const words = useRoundWordingFor(gameId);
  const router = useRouter();
  const { device, games } = useServices();
  const [save, saving] = useAction(
    async (write: () => Promise<Game>, onSaved?: () => void) => {
      const game = await write();
      // A screen that stays on a running game takes one press after another: each clicks, the success is for its end.
      if (closeOnSave || game.status === 'finished') device.haptics.success();
      else device.haptics.selection();
      onSaved?.();
      // A sheet entering one throw at a time stays open for the next one, until the game ends.
      if (closeOnSave && (!stayOpen || game.status === 'finished')) router.back();
    },
    { fallback: failure ?? words.saveFailed }
  );
  return {
    submit: (scores, options, onSaved) => save(() => games.submitRound(gameId, scores, options), onSaved),
    submitDeal: (deal, replaceIndex) =>
      save(() => (replaceIndex === undefined ? games.submitDeal(gameId, deal) : games.replaceDeal(gameId, replaceIndex, deal))),
    submitSheet: (sheet, replaceIndex, onSaved) => save(() => games.submitSheet(gameId, sheet, replaceIndex), onSaved),
    saving,
  };
}
