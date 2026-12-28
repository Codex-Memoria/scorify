import type { TarotContract } from '@/domain/rulesets/tarot/tarot';
import { tarotScores } from '@/domain/rulesets/tarot/tarot';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { lineupReducer } from '@/features/round-entry/tarot/utils/lineupReducer';
import { dealOf, NEW_TAROT_ENTRY } from '@/features/round-entry/tarot/utils/tarotEntry';
import type { ChangeEntry, TarotLineupView, TarotPrimesView, TarotResultView, TarotTricksView } from '@/features/round-entry/tarot/utils/tarotSheet';
import { lineupViewOf, primesViewOf, resultViewOf, tricksViewOf } from '@/features/round-entry/tarot/utils/tarotSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';

/** What the Tarot deal sheet shows, card by card, and what its controls do. */
export interface TarotSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly lineup: TarotLineupView;
  readonly contract: TarotContract;
  readonly setContract: (contract: TarotContract) => void;
  readonly tricks: TarotTricksView;
  readonly primes: TarotPrimesView;
  readonly result: TarotResultView;
}

/** The Tarot deal sheet of the route's game: the line-up, contract, tricks and bonuses in, each score out. */
export function useTarotSheetScreen(): TarotSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('tarot');
  const name = useParticipantName();
  const { drawn: entry, latest, set } = useLatestState(() => NEW_TAROT_ENTRY);
  if (!game) return unavailableView;

  const change: ChangeEntry = (next) => set({ ...latest(), ...next(latest()) });
  const roundNumber = game.rounds.length + 1;
  const ids = game.participants.map((p) => p.id);
  const lineup = { seats: ids.length, ...entry.pick };
  const deal = dealOf(entry, ids.length);
  const scores = deal && tarotScores(ids, deal);
  const tricks = tricksViewOf(tr, entry, change);

  return {
    exits,
    title: tr.tarot.title(roundNumber),
    saving,
    canValidate: scores !== undefined,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = dealOf(latest(), ids.length);
      if (pressed) submit(tarotScores(ids, pressed));
    },
    lineup: lineupViewOf({
      tr,
      name,
      game,
      roundNumber,
      lineup,
      dispatch: (action) => change((now) => ({ pick: lineupReducer(now.pick, action) })),
    }),
    contract: entry.contract,
    setContract: (contract) => change(() => ({ contract })),
    tricks,
    primes: primesViewOf(tr, { entry, seats: ids.length, change }),
    result: resultViewOf({ tr, name, game, lineup, deal, scores, tricks }),
  };
}
