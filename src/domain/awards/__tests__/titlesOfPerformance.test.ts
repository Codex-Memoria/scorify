import { describe, expect, it } from '@jest/globals';
import { qualifiedTitles, titleTimeline } from '@/domain/awards/awardTitles';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { pastResults } from '@/domain/awards/titleHistory';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { finishGame, playedNewestFirst } from '@/domain/game/lifecycle';
import type { FinishedGame, Rules } from '@/domain/game/types';
import type { AGameOptions } from '@/test/aGame';
import { aGame } from '@/test/aGame';

/** What a title test finds: undefined when the seat does not qualify, else the figure its text quotes, if any. */
type Expected = undefined | { readonly value?: number };

type Rounds = readonly Record<string, number>[];

const lowest: Partial<Rules> = { winCondition: 'lowest' };

/** What seat `seat` of `g` finds for title `title`, with `history` played before it. */
function found(g: FinishedGame, seat: string, title: TitleId, history: readonly FinishedGame[] = []): Expected {
  const q = qualifiedTitles(titleTimeline(g, pastResults(g, playedNewestFirst(history))), toParticipantId(seat)).find((x) => x.def.id === title);
  if (q === undefined) return undefined;
  return q.value === undefined ? {} : { value: q.value };
}

const SEATS = ['a', 'b', 'c'];

/** A game of the guests a, b and c, ended by hand at 0. */
const finished = (options: AGameOptions): FinishedGame => finishGame(aGame({ guests: SEATS, ...options }), 'manual', 0);

/** A game of registered players pa, pb and pc, ended at `endedAt`. */
const aGameOfPlayers = (rounds: Rounds, id: string, endedAt: number): FinishedGame =>
  finishGame(
    aGame({
      rounds,
      id: toGameId(id),
      participants: SEATS.map((seat, color) => ({ id: toParticipantId(seat), playerId: toPlayerId(`p${seat}`), color })),
    }),
    'manual',
    endedAt
  );

describe('the titles told by one game', () => {
  const streak = Array.from({ length: 5 }, () => ({ a: 1 }));
  const level = [
    { a: 1, b: 1, c: 1 },
    { a: 2, b: 2, c: 2 },
  ];
  const almostLevel = [
    { a: 1, b: 1, c: 1 },
    { a: 2, b: 2, c: 1 },
  ];
  const spreadAlike = [5, 27, 1, 16, 17, 13].map((score, i) => ({ a: score, b: score + 8, c: i % 2 === 0 ? 0 : 200 }));
  const swings = [{ a: 1 }, { b: 2 }, { a: 2 }, { b: 2 }, { a: 2 }];
  const second = [
    { a: 1, b: 2 },
    { a: 1, b: 2 },
    { a: 1, b: 2 },
  ];
  const standout = [
    { a: 9, b: 3, c: 1 },
    { a: 2, b: 4, c: 1 },
  ];
  const steady = [
    { a: 5, b: 0, c: 1 },
    { a: 5, b: 10, c: 1 },
    { a: 5, b: 0, c: 9 },
    { a: 5, b: 10, c: 3 },
  ];

  it.each<[TitleId, string, Partial<Rules>, Rounds, string, Expected]>([
    ['perfectGame', 'goes to the seat that won all of five rounds', {}, streak, 'a', {}],
    ['perfectGame', 'needs five rounds', {}, streak.slice(1), 'a', undefined],
    ['perfectGame', 'needs every round won', {}, [...streak.slice(1), { b: 1 }], 'a', undefined],
    ['perfectTie', 'goes to every seat of a table level after two rounds', {}, level, 'a', {}],
    ['perfectTie', 'needs two rounds', {}, [{ a: 1, b: 1, c: 1 }], 'a', undefined],
    ['perfectTie', 'needs every total level', {}, almostLevel, 'a', undefined],
    ['sleeper', 'goes to a sole winner who never led before the last round', {}, [{ b: 5 }, { b: 5 }, { a: 20 }], 'a', {}],
    ['sleeper', 'leaves out a winner who led after a round', {}, [{ a: 6 }, { b: 10 }, { a: 20 }], 'a', undefined],
    ['unstoppable', 'quotes five rounds won in a row', {}, streak, 'a', { value: 5 }],
    ['unstoppable', 'leaves out four rounds won in a row', {}, [...streak.slice(1), { b: 1 }], 'a', undefined],
    ['comfortable', 'goes to a sole winner with half as much again as the runner-up', {}, [{ a: 3, b: 2 }], 'a', {}],
    ['comfortable', 'leaves out a smaller lead', {}, [{ a: 5, b: 4 }], 'a', undefined],
    ['comfortable', 'reads the lead the other way round when the lowest wins', lowest, [{ a: 2, b: 3, c: 9 }], 'a', {}],
    ['comfortable', 'leaves out a smaller lead when the lowest wins', lowest, [{ a: 4, b: 5, c: 9 }], 'a', undefined],
    ['nailBiter', 'quotes four changes of leader, the winner being the last', {}, swings, 'a', { value: 4 }],
    ['nailBiter', 'leaves out three changes of leader', {}, swings.slice(0, 4), 'b', undefined],
    ['kingOfTheHill', 'quotes the rounds led, at least half of them', {}, [{ a: 5 }, { a: 5 }, { b: 20 }], 'a', { value: 2 }],
    ['kingOfTheHill', 'leaves out a seat that led less than half of the rounds', {}, [{ a: 5 }, { b: 5 }, { b: 0 }, { b: 0 }], 'a', undefined],
    ['twins', 'quotes the total shared with another seat below the winner', {}, [{ a: 10, b: 5, c: 5 }], 'b', { value: 5 }],
    ['twins', 'leaves out a total nobody shares', {}, [{ a: 10, b: 5, c: 4 }], 'b', undefined],
    ['twins', 'leaves out the winner', {}, [{ a: 5, b: 5, c: 0 }], 'a', undefined],
    ['fadeOut', 'goes to the leader at the halfway of four rounds who does not win', {}, [{ a: 5 }, { a: 5 }, { b: 10 }, { b: 10 }], 'a', {}],
    ['fadeOut', 'needs four rounds', {}, [{ a: 5 }, { a: 5 }, { b: 20 }], 'a', undefined],
    ['slide', 'goes to a seat that ranks lower at the end than at the halfway', {}, [{ a: 5 }, { b: 10 }], 'a', {}],
    ['slide', 'leaves out a seat that keeps its place', {}, [{ a: 5 }, { a: 5 }], 'a', undefined],
    ['inTheShadow', 'goes to the second place that never led alone', {}, second, 'a', {}],
    ['inTheShadow', 'leaves out a second place that led after a round', {}, [{ a: 5, b: 2 }, { b: 2 }, { b: 2 }], 'a', undefined],
    ['closer', 'goes to the sole winner of the last round', {}, [{ a: 1 }, { b: 5 }], 'b', {}],
    ['closer', 'needs two rounds', {}, [{ b: 5 }], 'b', undefined],
    ['bestRound', 'quotes the best round of the game, held by one seat', {}, standout, 'a', { value: 9 }],
    ['bestRound', 'leaves out a best round shared by two seats', {}, [{ a: 9, b: 9, c: 1 }], 'a', undefined],
    ['bestRound', 'quotes the lowest round when the lowest wins', lowest, [{ a: 1, b: 5, c: 7 }], 'a', { value: 1 }],
    ['bestRound', 'leaves out a lowest round shared by two seats', lowest, [{ a: 1, b: 1, c: 7 }], 'a', undefined],
    ['worstRound', 'quotes the worst round of the game, held by one seat', {}, [{ a: -9, b: 3, c: 1 }], 'a', { value: -9 }],
    ['worstRound', 'quotes the highest round when the lowest wins', lowest, [{ a: 20, b: 5, c: 7 }], 'a', { value: 20 }],
    ['metronome', 'goes to the seat whose rounds vary the least, from four rounds', {}, steady, 'a', {}],
    ['metronome', 'goes to nobody when two seats vary exactly as much', {}, spreadAlike, 'a', undefined],
    ['metronome', 'needs four rounds', {}, steady.slice(0, 3), 'a', undefined],
    ['diesel', 'goes to a seat whose second half is worth twice its first', {}, [{ a: 1 }, { a: 1 }, { a: 2 }, { a: 2 }], 'a', {}],
    ['diesel', 'leaves out a second half worth less', {}, [{ a: 1 }, { a: 1 }, { a: 2 }, { a: 1 }], 'a', undefined],
    ['diesel', 'leaves out the lowest-wins games, where points are bad', lowest, [{ a: 1 }, { a: 1 }, { a: 2 }, { a: 2 }], 'a', undefined],
    ['fireworks', 'goes to a seat with one round worth 40 % of its total', {}, [{ a: 1 }, { a: 1 }, { a: 1 }, { a: 7 }], 'a', {}],
    ['fireworks', 'leaves out a seat whose best round is worth less', {}, [{ a: 3 }, { a: 3 }, { a: 2 }, { a: 2 }], 'a', undefined],
    ['fireworks', 'leaves out the lowest-wins games, where points are bad', lowest, [{ a: 1 }, { a: 1 }, { a: 1 }, { a: 7 }], 'a', undefined],
  ])('%s %s', (title, _case, rules, rounds, seat, expected) => {
    expect(found(finished({ rounds, rules }), seat, title)).toEqual(expected);
  });

  it('leaves worstRound out of a table of two', () => {
    expect(found(finished({ rounds: [{ a: -9, b: 3 }], guests: ['a', 'b'] }), 'a', 'worstRound')).toBeUndefined();
  });
});

describe('the titles told by earlier games', () => {
  const won = [{ a: 9 }];
  const second = [{ a: 3, b: 5 }];
  const last = [{ a: 0, b: 5, c: 3 }];

  it.each<[TitleId, string, readonly Rounds[], Rounds, Expected]>([
    ['beginnersLuck', 'goes to a registered player who wins a first game', [], won, {}],
    ['beginnersLuck', 'leaves out a player with an earlier game', [second], won, undefined],
    ['redemption', 'goes to a winner whose previous game ended last', [last], won, {}],
    ['redemption', 'leaves out a winner whose previous game did not end last', [second], won, undefined],
    ['fallenKing', 'goes to the last place whose previous game was a win', [won], last, {}],
    ['fallenKing', 'leaves out a last place whose previous game was not a win', [second], last, undefined],
  ])('%s %s', (title, _case, earlier, now, expected) => {
    const history = earlier.map((rounds, i) => aGameOfPlayers(rounds, `earlier${i}`, i + 1));

    expect(found(aGameOfPlayers(now, 'now', history.length + 1), 'a', title, history)).toEqual(expected);
  });

  describe('veteran', () => {
    const gamesBefore = (count: number): FinishedGame[] => Array.from({ length: count }, (_, i) => aGameOfPlayers(won, `earlier${i}`, i + 1));

    it('quotes the fiftieth game of a registered player', () => {
      const history = gamesBefore(49);

      expect(found(aGameOfPlayers(won, 'now', 50), 'a', 'veteran', history)).toEqual({ value: 50 });
    });

    it('leaves out the forty-ninth game', () => {
      const history = gamesBefore(48);

      expect(found(aGameOfPlayers(won, 'now', 49), 'a', 'veteran', history)).toBeUndefined();
    });

    it('never goes to a guest', () => {
      const history = gamesBefore(49);

      expect(found(finished({ rounds: won }), 'a', 'veteran', history)).toBeUndefined();
    });
  });
});
