import { restingDealer } from '@/domain/game/dealer';
import type { ParticipantId } from '@/domain/game/ids';
import { scoresForSeat } from '@/domain/game/scoring';
import { seatOf } from '@/domain/game/seats';
import type { SkatDeal, SkatGame, SkatResult } from '@/domain/rulesets/skat/skat';
import { mostMatadors, SKAT_BIDS, skatScore } from '@/domain/rulesets/skat/skat';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the Skat sheet shows, and what its controls do. */
export interface SkatSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  /** The players who can be the declarer. */
  readonly players: readonly SkatPlayer[];
  /** That the dealer plays no card, at a table of four. */
  readonly sitsOut: string | undefined;
  readonly deal: SkatEntry;
  /** Changes part of the deal. */
  readonly change: (part: Partial<SkatEntry>) => void;
  /** Moves the matadors by `delta`, within what the game allows. */
  readonly stepMatadors: (delta: number) => void;
  /** Goes to the next bid up (1) or down (−1). */
  readonly stepBid: (delta: 1 | -1) => void;
  readonly verdict: DealVerdictView;
}

/** A player who can be the declarer. */
export interface SkatPlayer {
  readonly id: ParticipantId;
  readonly name: string;
}

/** The deal as entered: who plays alone, what, and how it ended, each undefined until told. */
export interface SkatEntry extends Omit<SkatDeal, 'game' | 'won'> {
  readonly declarerId: ParticipantId | undefined;
  readonly game: SkatGame | undefined;
  readonly won: boolean | undefined;
}

/** Who holds cards: a table of four rests its dealer. */
const PLAYING = 3;

const INITIAL_DEAL: SkatEntry = {
  declarerId: undefined,
  game: undefined,
  matadors: 1,
  hand: false,
  tricks: 'none',
  announced: 'none',
  bid: 18,
  won: undefined,
};

/** The Skat sheet of the route's game: who played alone, the game, its bid and its end in; the declarer's score out. */
export function useSkatSheetScreen(): SkatSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('skat');
  const name = useParticipantName();
  const { drawn: deal, latest, set } = useLatestState<SkatEntry>(() => INITIAL_DEAL);
  if (!game) return unavailableView;

  const change = (part: Partial<SkatEntry>): void => set(withinGame({ ...latest(), ...part }));
  const seatIds = game.participants.map(({ id }) => id);
  const resting = restingDealer(game, PLAYING);
  const result = resultOf(deal);

  return {
    exits,
    title: tr.belote.title(game.rounds.length + 1),
    saving,
    canValidate: result?.ok === true,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = latest();
      const scored = resultOf(pressed);
      if (scored?.ok && pressed.declarerId) submit(scoresForSeat(seatIds, pressed.declarerId, scored.score));
    },
    players: game.participants.filter(({ id }) => id !== resting?.id).map((seat) => ({ id: seat.id, name: name(seat) })),
    sitsOut: resting && tr.skat.sitsOut(name(resting)),
    deal,
    change,
    stepMatadors: (delta) => change({ matadors: latest().matadors + delta }),
    stepBid: (delta) => change({ bid: SKAT_BIDS[SKAT_BIDS.indexOf(latest().bid) + delta] ?? latest().bid }),
    verdict: verdictOf(tr, deal.declarerId && name(seatOf(game, deal.declarerId)), { deal, result }),
  };
}

/** `deal` with as many matadors as its game allows. */
function withinGame(deal: SkatEntry): SkatEntry {
  const most = deal.game === undefined ? mostMatadors('clubs') : mostMatadors(deal.game);

  return { ...deal, matadors: Math.min(most, Math.max(1, deal.matadors)) };
}

/** The deal's result, none until the declarer, the game and its end are told. */
function resultOf({ declarerId, game, won, ...deal }: SkatEntry): SkatResult | undefined {
  if (declarerId === undefined || game === undefined || won === undefined) return undefined;

  return skatScore({ ...deal, game, won });
}

/** The declarer's score and how it is worked out, or what is missing or refused. */
function verdictOf(
  tr: Dict,
  name: string | undefined,
  { deal, result }: Readonly<{ deal: SkatEntry; result: SkatResult | undefined }>
): DealVerdictView {
  if (!result || name === undefined) return { text: tr.skat.incomplete, tone: 'muted' };
  if (!result.ok) return { text: tr.skat.nullBelowBid(deal.bid), tone: 'danger' };
  const text = tr.skat.scored(name, tr.format.delta(result.score), result.factors.join(' × '));
  if (result.overbid) return { text: `${tr.skat.overbid(deal.bid)} ${text}`, tone: 'danger' };

  return { text, tone: result.score > 0 ? 'success' : 'danger' };
}
