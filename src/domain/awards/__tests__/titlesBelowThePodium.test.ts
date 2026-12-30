import { describe, expect, it } from '@jest/globals';
import { awardableTitles } from '@/domain/awards/awardableTitles';
import { qualifiedTitles, titleTimeline } from '@/domain/awards/awardTitles';
import type { Scored, TitleId } from '@/domain/awards/titleCatalog';
import { toParticipantId } from '@/domain/game/ids';
import { finishGame } from '@/domain/game/lifecycle';
import type { FinishedGame, Rules } from '@/domain/game/types';
import { aGame } from '@/test/aGame';

/** The titles that tell what a seat did near the foot of the table, and the places they are given at. */

const SEATS = ['a', 'b', 'c', 'd'];

/** A finished game of guests `seats` that scores `rounds`, each given as the seats' scores in that round. */
const game = (rounds: readonly Record<string, number>[], rules: Partial<Rules> = {}, seats: readonly string[] = SEATS): FinishedGame =>
  finishGame(aGame({ rounds, rules, guests: seats }), 'manual', 0);

/** The same scores every round, `count` times. */
const repeated = (count: number, scores: Record<string, number>): Record<string, number>[] => Array.from({ length: count }, () => scores);

/** Whether seat `id` of `g` qualifies for title `title`, whatever the draw. */
function meets(g: Scored, id: string, title: TitleId): boolean {
  return qualifiedTitles(titleTimeline(g, new Map()), toParticipantId(id)).some((q) => q.def.id === title);
}

describe('alwaysAverage', () => {
  const steady = repeated(2, { a: 9, b: 6, c: 5, d: 1 });

  it('goes to a seat that is never alone in front or behind, in two rounds at least', () => {
    expect(meets(game(steady), 'c', 'alwaysAverage')).toBe(true);
  });

  it('needs two rounds', () => {
    expect(meets(game(steady.slice(0, 1)), 'c', 'alwaysAverage')).toBe(false);
  });
});

describe('allThatForThis', () => {
  const seats = ['a', 'b', 'c', 'd', 'e'];
  const fallsOff = [
    { a: 10, b: 9, c: 8, d: 5, e: 1 },
    { a: 10, b: 9, c: 0, d: 9, e: 9 },
  ];

  it('goes to a seat on the podium after a round that finishes off it', () => {
    expect(meets(game(fallsOff, {}, seats), 'c', 'allThatForThis')).toBe(true);
  });
});

describe('whatPodium', () => {
  const seats = ['a', 'b', 'c', 'd', 'e'];
  const neverClose = repeated(2, { a: 9, b: 8, c: 7, d: 6, e: 1 });
  // c is third after the first round and fourth at the end; e is last throughout.
  const slips = [
    { a: 10, b: 9, c: 8, d: 5, e: 1 },
    { a: 10, b: 9, c: 0, d: 9, e: 0 },
  ];

  it('is met next to the chocolate medal by a fourth that was never on the podium, and without it by one that was', () => {
    expect(meets(game(neverClose, {}, seats), 'd', 'whatPodium')).toBe(true);
    expect(meets(game(neverClose, {}, seats), 'd', 'chocolateMedal')).toBe(true);
    expect(meets(game(slips, {}, seats), 'c', 'whatPodium')).toBe(false);
    expect(meets(game(slips, {}, seats), 'c', 'chocolateMedal')).toBe(true);
  });
});

describe('zeroPoints', () => {
  it('goes to the last place of a finish order, which scores nothing', () => {
    const order = game([{ a: 3, b: 2, c: 1, d: 0 }], { calculator: 'finishOrder', allowNegative: false });

    expect(meets(order, 'd', 'zeroPoints')).toBe(true);
    expect(awardableTitles(order).map(({ id }) => id)).toContain('zeroPoints');
  });
});

describe('bigDive', () => {
  const dive = [
    { a: 9, b: 5, c: 1 },
    { a: 0, b: 9, c: 9 },
  ];
  const seats = ['a', 'b', 'c'];

  it('goes to the seat that led alone after a round and ends alone in last place', () => {
    expect(meets(game(dive, {}, seats), 'a', 'bigDive')).toBe(true);
  });

  it('goes to a seat that meets freefall, whose condition it contains', () => {
    const freefall = [
      { a: 9, b: 5, c: 1 },
      { a: 9, b: 5, c: 1 },
      { a: 0, b: 9, c: 9 },
      { a: 0, b: 9, c: 9 },
    ];

    expect(meets(game(freefall, {}, seats), 'a', 'freefall')).toBe(true);
    expect(meets(game(freefall, {}, seats), 'a', 'bigDive')).toBe(true);
  });
});

describe('lostFromSight', () => {
  it('leaves out a last that trails a level table by a single step', () => {
    expect(meets(game([{ a: 20, b: 20, c: 20, d: 19 }]), 'd', 'lostFromSight')).toBe(false);
  });

  it('reads the gap the other way where the lowest wins', () => {
    const lowest = { winCondition: 'lowest' } as const;

    expect(meets(game([{ a: 5, b: 7, c: 8, d: 40 }], lowest), 'd', 'lostFromSight')).toBe(true);
    expect(meets(game([{ a: 5, b: 7, c: 8, d: 10 }], lowest), 'd', 'lostFromSight')).toBe(false);
  });

  it('leaves out seats tied for last, and a duel, where nobody sits between', () => {
    expect(meets(game([{ a: 30, b: 28, c: 5, d: 5 }]), 'c', 'lostFromSight')).toBe(false);
    expect(meets(game([{ a: 30, b: 5 }], {}, ['a', 'b']), 'b', 'lostFromSight')).toBe(false);
  });
});

describe('littleMiracle and stillStanding', () => {
  const lastAtFirst = { a: 9, b: 8, c: 7, d: 1 };

  it('goes to the sole last before the final round who ends neither last nor first', () => {
    const rounds = [...repeated(2, lastAtFirst), { a: 0, b: 0, c: 0, d: 15 }];

    expect(meets(game(rounds), 'd', 'littleMiracle')).toBe(true);
    expect(meets(game(rounds), 'd', 'stillStanding')).toBe(false);
  });

  it('needs three rounds, where two give the title of the seat that stood up again', () => {
    const rounds = [lastAtFirst, { a: 0, b: 0, c: 0, d: 7 }];

    expect(meets(game(rounds), 'd', 'littleMiracle')).toBe(false);
    expect(meets(game(rounds), 'd', 'stillStanding')).toBe(true);
  });

  it('goes to a seat that was last earlier and left it before the last round', () => {
    const rounds = [lastAtFirst, { a: 0, b: 0, c: 0, d: 7 }, { a: 0, b: 0, c: 0, d: 0 }];

    expect(meets(game(rounds), 'd', 'stillStanding')).toBe(true);
    expect(meets(game(rounds), 'd', 'littleMiracle')).toBe(false);
  });
});

describe('almost', () => {
  it('reads the step in the other direction where the lowest wins', () => {
    const lowest = { winCondition: 'lowest' } as const;

    expect(meets(game([{ a: 1, b: 5, c: 6, d: 9 }], lowest), 'c', 'almost')).toBe(true);
    expect(meets(game([{ a: 1, b: 5, c: 8, d: 9 }], lowest), 'c', 'almost')).toBe(false);
  });
});
