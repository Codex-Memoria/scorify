import type { ParticipantId } from '@/domain/game/ids';
import { seatOf } from '@/domain/game/seats';
import type { Game, Participant } from '@/domain/game/types';
import type { HeartsByPlayer, HeartsResult } from '@/domain/rulesets/hearts/hearts';
import { HEARTS, heartsGiven, heartsScores, withHearts } from '@/domain/rulesets/hearts/hearts';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import { poolStatusOf, verdictOf } from '@/features/round-entry/hearts/utils/heartsView';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';

/** What the Dame de pique sheet shows, and what its steppers and queen buttons do. */
export interface HeartsSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  /** Hearts still to give out. */
  readonly left: number;
  /** How many hearts are left to give out, or that all are given. */
  readonly poolStatus: string;
  /** The seat colour each heart of the pool went to, in playing order. */
  readonly poolColors: readonly number[];
  readonly seats: readonly HeartsSeat[];
  /** Gives a player `delta` more hearts, or takes them back when negative. */
  readonly stepHearts: (participantId: ParticipantId, delta: number) => void;
  readonly takeQueen: (participantId: ParticipantId) => void;
  readonly takeJack: (participantId: ParticipantId) => void;
  readonly verdict: DealVerdictView;
}

/** A player's hearts, whether they took the queen, and their penalty once the deal adds up. */
export interface HeartsSeat {
  readonly participant: Participant;
  readonly name: string;
  readonly count: number;
  /** Whether the pool has a heart left for a step to give. */
  readonly canAdd: boolean;
  readonly hasQueen: boolean;
  /** Whether they took the jack of diamonds; undefined at a table that does not play it. */
  readonly hasJack: boolean | undefined;
  readonly score: number | undefined;
}

/** The deal as entered: the hearts each player took, and who took the queen and the jack once told. */
interface HeartsEntry {
  readonly hearts: HeartsByPlayer;
  readonly queenId: ParticipantId | undefined;
  readonly jackId: ParticipantId | undefined;
}

/** The Dame de pique sheet of the route's game: the hearts each player took and the queen in, the penalties out. */
export function useHeartsSheetScreen(): HeartsSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('hearts');
  const name = useParticipantName();
  const { drawn, latest, set } = useLatestState<HeartsEntry>(() => ({ hearts: {}, queenId: undefined, jackId: undefined }));
  if (!game) return unavailableView;

  const players = game.participants;
  const playsJack = game.rulesSnapshot.hearts?.jackOfDiamonds ?? false;
  const { hearts, queenId, jackId } = drawn;
  const result = resultOf(game, drawn);
  const scores = result?.ok ? result.scores : undefined;
  const left = HEARTS - heartsGiven(hearts);
  // A step moves the player's hearts and the pool together: both are said in one announcement, as a second would cut the first.
  const stepHearts = (participantId: ParticipantId, delta: number): void => {
    const entry = latest();
    const after = withHearts(entry.hearts, participantId, delta);
    set({ ...entry, hearts: after });
    announce(
      `${tr.common.labelled(name(seatOf(game, participantId)), tr.hearts.taken(after[participantId] ?? 0))}. ${poolStatusOf(tr, HEARTS - heartsGiven(after))}`
    );
  };
  return {
    exits,
    title: tr.hearts.title(game.rounds.length + 1),
    saving,
    canValidate: scores !== undefined,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = resultOf(game, latest());
      if (pressed?.ok) submit(pressed.scores);
    },
    left,
    poolStatus: poolStatusOf(tr, left),
    poolColors: players.flatMap((p) => Array.from({ length: hearts[p.id] ?? 0 }, () => p.color)),
    seats: players.map((p) => ({
      participant: p,
      name: name(p),
      count: hearts[p.id] ?? 0,
      canAdd: left > 0,
      hasQueen: queenId === p.id,
      hasJack: playsJack ? jackId === p.id : undefined,
      score: scores?.[p.id],
    })),
    stepHearts,
    takeQueen: (participantId) => set({ ...latest(), queenId: participantId }),
    takeJack: (participantId) => set({ ...latest(), jackId: participantId }),
    verdict: verdictOf(tr, name, { players, queenId, isJackMissing: playsJack && !jackId, result }),
  };
}

/** The deal's penalties once it says who took the queen, and the jack at a table that plays it. */
function resultOf({ participants, rulesSnapshot }: Readonly<Game>, { hearts, queenId, jackId }: Readonly<HeartsEntry>): HeartsResult | undefined {
  const variants = rulesSnapshot.hearts;
  if (!queenId || (variants?.jackOfDiamonds && !jackId)) return undefined;

  return heartsScores(
    participants.map((p) => p.id),
    { hearts, queenId, jackId },
    variants
  );
}
