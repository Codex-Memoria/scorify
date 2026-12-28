import { describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import { awardableTitles, IDLE_SEAT_TITLES, SCORE_READING_TITLES, STANDING_TITLES } from '@/domain/awards/awardableTitles';
import { awardTitles } from '@/domain/awards/awardTitles';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { TITLES } from '@/domain/awards/titleCatalog';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { finishOrderScores } from '@/domain/rulesets/finishOrder/finishOrder';
import type { FinishOrder } from '@/domain/rulesets/finishOrder/finishOrder';

const ORDER_RULES = { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } as const;
const WINS_RULES = { ...QUICK_RULES, calculator: 'wins' } as const;
const SEEDS = 60;

/** A finished one-round game of guests `s1`…`sN` whose seats are placed as `order` says. */
function orderGame(order: FinishOrder, seed: number): FinishedGame {
  const ids = order.flat();
  return {
    id: toGameId(`order-${seed}`),
    templateId: null,
    name: 'Order',
    rulesSnapshot: ORDER_RULES,
    participants: ids.map((id, color) => ({ id, guestName: id, color })),
    rounds: [{ index: 1, scores: finishOrderScores(ids, order) }],
    status: 'finished',
    endReason: 'finishOrder',
    startedAt: 0,
    endedAt: 0,
  };
}

/** The seats `s1`…`sN` in finishing order, grouped in the sizes `shape` gives: [1, 2, 1] ties the second and third. */
function orderOf(shape: readonly number[]): FinishOrder {
  let next = 0;
  return shape.map((size) => Array.from({ length: size }, () => toParticipantId(`s${++next}`)));
}

/** Every shape of a table of `seats`: all apart, then a tie at the top, in the middle, at the foot, and all tied. */
function shapesOf(seats: number): readonly (readonly number[])[] {
  const apart = Array.from({ length: seats }, () => 1);
  const shapes = [apart, [seats]];
  if (seats >= 3) shapes.push([2, ...apart.slice(2)], [...apart.slice(2), 2]);
  if (seats >= 4) shapes.push([1, 2, ...apart.slice(3)]);
  return shapes;
}

describe('awardableTitles', () => {
  it('keeps every title for a game counted in points', () => {
    expect(awardableTitles(aGame())).toEqual(TITLES);
  });

  it('keeps the titles that read places and history for a finish order, and none that read a score', () => {
    const kept = awardableTitles(aGame({ rules: ORDER_RULES })).map(({ id }) => id);

    expect(kept).toEqual(
      expect.arrayContaining([
        'champion',
        'silver',
        'bronze',
        'chocolateMedal',
        'woodenSpoon',
        'middle',
        'sharedCrown',
        'twins',
        'zeroPoints',
        'lastPlace',
      ])
    );
    expect(kept.filter((id) => SCORE_READING_TITLES.has(id))).toEqual([]);
    expect(kept).toHaveLength(TITLES.length - SCORE_READING_TITLES.size);
  });

  it('keeps out of a finish order the titles that read the gap to a total above or far below', () => {
    expect(SCORE_READING_TITLES.has('almost')).toBe(true);
    expect(SCORE_READING_TITLES.has('lostFromSight')).toBe(true);
  });

  it('keeps out of a game counted in wins the title that reads a gap of points, and no other', () => {
    const kept = awardableTitles(aGame({ rules: WINS_RULES })).map(({ id }) => id);

    expect(kept).not.toContain('almost');
    expect(kept).toContain('lostFromSight');
    expect(kept).toHaveLength(TITLES.length - 1);
  });

  it.each(['molkky', 'darts', 'perPoint'] as const)(
    'keeps out of a %s game, where a round is one seat’s turn, the titles that read a 0 as a round played',
    (calculator) => {
      const kept = awardableTitles(aGame({ rules: { calculator } })).map(({ id }) => id);

      expect(kept).not.toContain('blank');
      expect(kept).not.toContain('metronome');
    }
  );

  describe('for a Mölkky game', () => {
    const miss = molkkyThrow;
    const survival = aMolkkyGame([miss('a'), miss('b'), miss('a'), miss('b'), miss('a')], ['a', 'b']);
    const toFifty = [12, 1, 12, 1, 12, 1, 12, 1].map((pins, i) => molkkyThrow(i % 2 === 0 ? 'a' : 'b', pins));
    const kept = (game: Parameters<typeof awardableTitles>[0]): TitleId[] => awardableTitles(game).map(({ id }) => id);

    const allTitles = TITLES.map(({ id }) => id).filter((id) => !IDLE_SEAT_TITLES.has(id));

    it('keeps out the standing titles once the last player in has won, with every total at 0', () => {
      expect(kept(survival)).toHaveLength(allTitles.length - STANDING_TITLES.size);
      expect(kept(survival).filter((id) => STANDING_TITLES.has(id))).toEqual([]);
    });

    it('keeps them out whatever the survivor holds, as the players out are reset to 0', () => {
      const withPoints = aMolkkyGame([molkkyThrow('a', 8), molkkyThrow('b', 5), miss('a'), miss('a'), miss('a')], ['a', 'b']);

      expect(kept(withPoints).filter((id) => STANDING_TITLES.has(id))).toEqual([]);
    });

    it('keeps them in a game won at the target', () => {
      expect(kept(aMolkkyGame([...toFifty, molkkyThrow('a', 2)], ['a', 'b']))).toEqual(allTitles);
    });

    it('keeps them while the game goes on, and where the round limit ends it with no winner decided', () => {
      const limited = aMolkkyGame([miss('a'), miss('b')], ['a', 'b']);

      expect(kept(limited)).toEqual(allTitles);
      expect(kept({ ...limited, rulesSnapshot: { ...limited.rulesSnapshot, maxRounds: 2 } })).toEqual(allTitles);
    });

    it('keeps them in a game of another calculator', () => {
      expect(kept(aGame({ rounds: [{ a: 3, b: 3 }], rules: { calculator: 'tarot' } }))).toEqual(TITLES.map(({ id }) => id));
    });
  });
});

describe('titles of a finish order', () => {
  it.each([2, 3, 4, 5, 6, 7, 8].flatMap((seats) => shapesOf(seats).map((shape) => ({ name: `${seats} ${shape.join('+')}`, shape }))))(
    'draws no title that reads a score at the table $name',
    ({ shape }) => {
      for (let seed = 0; seed < SEEDS; seed++) {
        const game = orderGame(orderOf(shape), seed);

        const drawn = awardTitles(game, seededRandom(game.id), new Map()).map((t) => t.id);

        expect(drawn.filter((id) => SCORE_READING_TITLES.has(id))).toEqual([]);
      }
    }
  );
});
