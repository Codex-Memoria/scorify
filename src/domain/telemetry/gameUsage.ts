import { applicableRules } from '@/domain/game/applicableRules';
import { isPlayed } from '@/domain/game/lifecycle';
import type { RulesChange } from '@/domain/game/newGame';
import { rulesChange } from '@/domain/game/newGame';
import { playedGameKey } from '@/domain/game/playedGameKey';
import type { FinishedGame, Game, Rules } from '@/domain/game/types';
import { sameData } from '@/lib/equal';
import { keysOf } from '@/lib/records';
import type { Bands } from './band';
import { bandOf } from './band';

/** Which play of a same game this is on the phone, the games finished before it counted. */
export type PlayBand = '1' | '2' | '3-4' | '5-9' | '10+';
/** How many people play, those of a team counted one by one. */
export type PeopleBand = '1' | '2' | '3-4' | '5-6' | '7+';
/** How many rounds were played. */
export type RoundsBand = '0' | '1' | '2-5' | '6-10' | '11-20' | '21+';
/** How long the game was open, in minutes: a game left open overnight falls in the last band. */
export type MinutesBand = '0-14' | '15-29' | '30-59' | '60-119' | '120+';

/** What is told of a game that starts or ends. */
export interface GameUsage {
  readonly play: PlayBand;
  readonly people: PeopleBand;
  /** The rules that are not those of the catalogue, by their field and joined by commas; left out for the usual ones. */
  readonly changed?: string;
  /** Whether the target or the round limit makes the game shorter or longer than the catalogue's. */
  readonly length?: RulesChange;
}

/** What is told of a game that ends, beside the rest. */
export interface EndUsage {
  readonly rounds: RoundsBand;
  readonly minutes: MinutesBand;
  readonly end: FinishedGame['endReason'];
}

const PLAYS: Bands<PlayBand> = {
  below: [
    [2, '1'],
    [3, '2'],
    [5, '3-4'],
    [10, '5-9'],
  ],
  above: '10+',
};
const PEOPLE: Bands<PeopleBand> = {
  below: [
    [2, '1'],
    [3, '2'],
    [5, '3-4'],
    [7, '5-6'],
  ],
  above: '7+',
};
const ROUNDS: Bands<RoundsBand> = {
  below: [
    [1, '0'],
    [2, '1'],
    [6, '2-5'],
    [11, '6-10'],
    [21, '11-20'],
  ],
  above: '21+',
};
const MINUTES: Bands<MinutesBand> = {
  below: [
    [15, '0-14'],
    [30, '15-29'],
    [60, '30-59'],
    [120, '60-119'],
  ],
  above: '120+',
};

const MINUTE_MS = 60_000;

/**
 * What is told of `game` among the `games` of the phone.
 * @param usual - the rules the catalogue gives the game; none for a quick game or one made by hand, whose rules have nothing to differ from.
 */
export function gameUsageOf(game: Game, games: readonly Game[], usual: Rules | undefined): GameUsage {
  const key = playedGameKey(game);
  const playedBefore = games.filter((other) => other.id !== game.id && isPlayed(other) && playedGameKey(other) === key).length;
  const people = game.participants.reduce((count, seat) => count + (seat.members?.length ?? 1), 0);

  return {
    play: bandOf(playedBefore + 1, PLAYS),
    people: bandOf(people, PEOPLE),
    ...(usual && rulesUsageOf(game.rulesSnapshot, applicableRules(usual))),
  };
}

/** How a game ended: its rounds, its time and what stopped it. */
export function endUsageOf(game: FinishedGame): EndUsage {
  return { rounds: roundsBandOf(game), minutes: bandOf((game.endedAt - game.startedAt) / MINUTE_MS, MINUTES), end: game.endReason };
}

/** How many rounds were played. */
export const roundsBandOf = (game: Pick<Game, 'rounds'>): RoundsBand => bandOf(game.rounds.length, ROUNDS);

/** What `rules` change of the `usual` ones: the fields alone, as a value may be typed (decision 0048). */
function rulesUsageOf(rules: Rules, usual: Rules): Pick<GameUsage, 'changed' | 'length'> {
  const changed = keysOf({ ...usual, ...rules })
    .filter((field) => !sameData(rules[field], usual[field]))
    .sort()
    .join(',');
  const length = rulesChange(rules, usual);

  return { ...(changed !== '' && { changed }), ...(length && { length }) };
}
