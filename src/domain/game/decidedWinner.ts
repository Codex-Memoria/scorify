import { molkkyStateOf } from '@/domain/rulesets/molkky/molkky';
import type { ParticipantId } from './ids';
import type { Calculator, Game, Rules } from './types';

/** The winner a calculator's own end names, whatever the totals: the ranking puts it first. */

/** What a calculator reads to name the winner of its game. */
export type DecidedGame = Pick<Game, 'participants' | 'rounds'> & { readonly rulesSnapshot: Pick<Rules, 'calculator' | 'targetScore' | 'molkky'> };

/** The seat a calculator's end names the winner, and how: at the target, or as the last player still in. */
export interface DecidedEnd {
  readonly winnerId: ParticipantId;
  readonly wonBy: 'target' | 'lastStanding';
}

type Decide = (game: DecidedGame) => DecidedEnd | undefined;

const none: Decide = () => undefined;

/** How the calculator's end named the winner of `game`; undefined while it goes on and for every ranking by totals. */
function decidedEndOf(game: DecidedGame): DecidedEnd | undefined {
  const { calculator } = game.rulesSnapshot;

  return calculator === undefined ? undefined : DECIDED_WINNERS[calculator](game);
}

/** The seat that ended the game by the rules of its calculator (Mölkky: at its target, or the last player in); undefined while it goes on and for every ranking by totals. */
export function decidedWinnerOf(game: DecidedGame): ParticipantId | undefined {
  return decidedEndOf(game)?.winnerId;
}

/** Whether the game ended on the last player in: the places then come from who stayed in, the totals being what the players out were reset to. */
export function isWonByLastStanding(game: DecidedGame): boolean {
  return decidedEndOf(game)?.wonBy === 'lastStanding';
}

/** Each calculator's decided winner; a table of functions apart from CALCULATORS, which holds data only (decision 0039). */
const DECIDED_WINNERS: Readonly<Record<Calculator, Decide>> = {
  tarot: none,
  belote: none,
  coinche: none,
  milleBornes: none,
  uno: none,
  unoFlip: none,
  skyjo: none,
  hearts: none,
  manille: none,
  klaverjas: none,
  skat: none,
  doppelkopf: none,
  yams: none,
  wins: none,
  finishOrder: none,
  petanque: none,
  palet: none,
  babyfoot: none,
  pingPong: none,
  perPoint: none,
  molkky: (game) => {
    const { winnerId, wonBy } = molkkyStateOf(game);

    return winnerId === undefined || wonBy === undefined ? undefined : { winnerId, wonBy };
  },
  darts: none,
};
