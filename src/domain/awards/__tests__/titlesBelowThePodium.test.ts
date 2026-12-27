import { describe, expect, it } from '@jest/globals';
import { awardableTitles } from '@/domain/awards/awardableTitles';
import { qualifiedTitles, titleTimeline } from '@/domain/awards/awardTitles';
import { RARITIES, TITLES } from '@/domain/awards/titleCatalog';
import type { CatalogTitle, Scored, TitleId } from '@/domain/awards/titleCatalog';
import { toParticipantId } from '@/domain/game/ids';
import { finishGame } from '@/domain/game/lifecycle';
import type { FinishedGame, Rules } from '@/domain/game/types';
import { aGame } from '@/test/aGame';
import { aMolkkyGame, molkkyThrow } from '@/test/molkkyGame';
import { required } from '@/test/required';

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

  it('leaves out the seat that led or trailed alone after a round', () => {
    expect(meets(game(steady), 'a', 'alwaysAverage')).toBe(false);
    expect(meets(game(steady), 'd', 'alwaysAverage')).toBe(false);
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

  it('leaves out a seat that was never on the podium, and one that finishes on it', () => {
    expect(meets(game(fallsOff, {}, seats), 'e', 'allThatForThis')).toBe(false);
    expect(meets(game(fallsOff, {}, seats), 'b', 'allThatForThis')).toBe(false);
  });

  it('needs two rounds', () => {
    expect(meets(game(fallsOff.slice(0, 1), {}, seats), 'e', 'allThatForThis')).toBe(false);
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

  it('goes to a seat that finishes off the podium and was never in the top three after a round', () => {
    expect(meets(game(neverClose, {}, seats), 'd', 'whatPodium')).toBe(true);
    expect(meets(game(neverClose, {}, seats), 'e', 'whatPodium')).toBe(true);
    expect(meets(game(slips, {}, seats), 'e', 'whatPodium')).toBe(true);
  });

  it('leaves out a seat that was on the podium after a round, which is the title of the one that falls off it', () => {
    expect(meets(game(slips, {}, seats), 'c', 'whatPodium')).toBe(false);
    expect(meets(game(slips, {}, seats), 'c', 'allThatForThis')).toBe(true);
  });

  it('leaves out a seat that finishes on the podium', () => {
    expect(meets(game(neverClose, {}, seats), 'c', 'whatPodium')).toBe(false);
  });

  it('needs five seats', () => {
    const four = repeated(2, { a: 9, b: 8, c: 7, d: 6 });

    expect(meets(game(four), 'd', 'whatPodium')).toBe(false);
  });

  it('needs two rounds', () => {
    const oneRound = game(neverClose.slice(0, 1), {}, seats);

    expect(meets(oneRound, 'd', 'whatPodium')).toBe(false);
    expect(meets(oneRound, 'e', 'whatPodium')).toBe(false);
  });

  it('is met next to the chocolate medal by a fourth that was never on the podium, and without it by one that was', () => {
    expect(meets(game(neverClose, {}, seats), 'd', 'whatPodium')).toBe(true);
    expect(meets(game(neverClose, {}, seats), 'd', 'chocolateMedal')).toBe(true);
    expect(meets(game(slips, {}, seats), 'c', 'whatPodium')).toBe(false);
    expect(meets(game(slips, {}, seats), 'c', 'chocolateMedal')).toBe(true);
  });
});

describe('zeroPoints', () => {
  const scores = [{ a: 3, b: 0, c: 1, d: 2 }];

  it('goes to a seat that ends on a total of zero where the highest wins', () => {
    expect(meets(game(scores), 'b', 'zeroPoints')).toBe(true);
    expect(meets(game(scores), 'c', 'zeroPoints')).toBe(false);
  });

  it('goes to the seat without a win in a game counted in wins', () => {
    const wins = game([{ a: 1, b: 0, c: 0, d: 0 }], { calculator: 'wins' });

    expect(meets(wins, 'b', 'zeroPoints')).toBe(true);
    expect(meets(wins, 'a', 'zeroPoints')).toBe(false);
  });

  it('goes to the last place of a finish order, which scores nothing', () => {
    const order = game([{ a: 3, b: 2, c: 1, d: 0 }], { calculator: 'finishOrder', allowNegative: false });

    expect(meets(order, 'd', 'zeroPoints')).toBe(true);
    expect(awardableTitles(order).map(({ id }) => id)).toContain('zeroPoints');
  });

  it('never goes where the lowest wins, a zero being the best total there', () => {
    expect(meets(game(scores, { winCondition: 'lowest' }), 'b', 'zeroPoints')).toBe(false);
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

  it('leaves out a seat that never led', () => {
    expect(meets(game(dive, {}, seats), 'b', 'bigDive')).toBe(false);
  });

  it('needs two rounds', () => {
    expect(meets(game([{ a: 9, b: 5, c: 1 }], {}, seats), 'c', 'bigDive')).toBe(false);
  });

  it('leaves out a seat that ends tied for last', () => {
    const tied = [
      { a: 9, b: 5, c: 1 },
      { a: 0, b: 4, c: 8 },
    ];

    expect(meets(game(tied, {}, seats), 'a', 'bigDive')).toBe(false);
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

  it('grades freefall, whose condition bigDive contains, at least as rare as bigDive', () => {
    const titleOf = (id: TitleId): CatalogTitle =>
      required(
        TITLES.find((title) => title.id === id),
        id
      );
    const gradeOf = (id: TitleId): number => RARITIES.indexOf(titleOf(id).rarity);

    expect(gradeOf('freefall')).toBeGreaterThanOrEqual(gradeOf('bigDive'));
  });
});

describe('lostFromSight', () => {
  it('goes to the sole last whose gap to the others is more than twice their spread', () => {
    expect(meets(game([{ a: 30, b: 28, c: 27, d: 5 }]), 'd', 'lostFromSight')).toBe(true);
  });

  it('leaves out a last that trails by less', () => {
    expect(meets(game([{ a: 30, b: 28, c: 27, d: 25 }]), 'd', 'lostFromSight')).toBe(false);
  });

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

  it('leaves the winner to the miracle', () => {
    const rounds = [...repeated(2, lastAtFirst), { a: 0, b: 0, c: 0, d: 40 }];

    expect(meets(game(rounds), 'd', 'littleMiracle')).toBe(false);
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

  it('leaves out a seat that ends in last place, or tied for it', () => {
    expect(meets(game(repeated(3, lastAtFirst)), 'd', 'stillStanding')).toBe(false);
    expect(meets(game([lastAtFirst, { a: 0, b: 0, c: 6, d: 0 }]), 'd', 'stillStanding')).toBe(false);
  });
});

describe('almost', () => {
  it('goes to the seat from the third down that is one step from the total above', () => {
    expect(meets(game([{ a: 10, b: 8, c: 7, d: 1 }]), 'c', 'almost')).toBe(true);
    expect(meets(game([{ a: 10, b: 8, c: 7, d: 1 }]), 'd', 'almost')).toBe(false);
  });

  it('leaves the second place to the one-hair title', () => {
    expect(meets(game([{ a: 10, b: 9, c: 1, d: 0 }]), 'b', 'almost')).toBe(false);
  });

  it('reads the step in the other direction where the lowest wins', () => {
    const lowest = { winCondition: 'lowest' } as const;

    expect(meets(game([{ a: 1, b: 5, c: 6, d: 9 }], lowest), 'c', 'almost')).toBe(true);
    expect(meets(game([{ a: 1, b: 5, c: 8, d: 9 }], lowest), 'c', 'almost')).toBe(false);
  });

  it('measures seats tied on a total together, to the total above their group', () => {
    const tied = game([{ a: 10, b: 8, c: 7, d: 7 }]);

    expect(meets(tied, 'c', 'almost')).toBe(true);
    expect(meets(tied, 'd', 'almost')).toBe(true);
  });

  it('measures in steps of the game: a step of ten counts ten points', () => {
    const tens = { scoreStep: 10 } as const;

    expect(meets(game([{ a: 100, b: 80, c: 70, d: 10 }], tens), 'c', 'almost')).toBe(true);
    expect(meets(game([{ a: 100, b: 80, c: 55, d: 10 }], tens), 'c', 'almost')).toBe(false);
  });

  it('is not awarded in a game counted in wins, where a gap of one win fits nearly every seat', () => {
    expect(awardableTitles(game([{ a: 1, b: 0 }], { calculator: 'wins' })).map(({ id }) => id)).not.toContain('almost');
  });
});

describe('the place titles that read the rank of the seat', () => {
  it('gives the fourth place of a table of five or more the chocolate medal', () => {
    const five = game([{ a: 9, b: 8, c: 7, d: 6, e: 1 }], {}, ['a', 'b', 'c', 'd', 'e']);

    expect(meets(five, 'd', 'chocolateMedal')).toBe(true);
    expect(meets(five, 'e', 'chocolateMedal')).toBe(false);
    expect(meets(game([{ a: 9, b: 8, c: 7, d: 6 }]), 'd', 'chocolateMedal')).toBe(false);
  });

  it('gives the seat just above the last place the titles of one who escaped it, from three seats', () => {
    const four = game([{ a: 9, b: 8, c: 7, d: 1 }]);

    expect(meets(four, 'c', 'phewNotLast')).toBe(true);
    expect(meets(four, 'c', 'worseThanThat')).toBe(true);
    expect(meets(four, 'b', 'phewNotLast')).toBe(false);
    expect(meets(four, 'd', 'phewNotLast')).toBe(false);
  });

  it('measures the seat above the last from the group of seats tied for last', () => {
    const tiedLast = game([{ a: 9, b: 8, c: 1, d: 1 }]);

    expect(meets(tiedLast, 'b', 'phewNotLast')).toBe(true);
    expect(meets(tiedLast, 'c', 'phewNotLast')).toBe(false);
  });

  it('leaves a duel without it: the second is the last, and the first the winner', () => {
    const duel = game([{ a: 9, b: 1 }], {}, ['a', 'b']);

    expect(meets(duel, 'a', 'phewNotLast')).toBe(false);
    expect(meets(duel, 'b', 'phewNotLast')).toBe(false);
  });
});

describe('comebackWaits', () => {
  const seats = ['a', 'b', 'c', 'd', 'e', 'f'];
  const others = { b: 9, c: 8, d: 7, e: 6, f: 5 };
  const comeback = [
    { a: 0, ...others },
    { a: 0, ...others },
    { a: 40, b: 0, c: 0, d: 0, e: 0, f: 0 },
    { a: 40, b: 0, c: 0, d: 0, e: 0, f: 0 },
  ];
  const noComeback = repeated(4, { a: 9, ...others });

  it('goes to the lower half when nobody at the table made a comeback', () => {
    expect(meets(game(noComeback, {}, seats), 'e', 'comebackWaits')).toBe(true);
  });

  it('is left out of a game where a seat won after trailing at the half', () => {
    expect(meets(game(comeback, {}, seats), 'e', 'comebackWaits')).toBe(false);
    expect(meets(game(comeback, {}, seats), 'a', 'comeback')).toBe(true);
  });

  it('is not ruled out by a comeback that a game won by the last player in cannot award', () => {
    // Seat a trails at the half, then wins as the last player in: the reset of the players out is the rise.
    const throws = 'a- b5 c5 d8 a2 b- c12 d- a- b- c3 d- a10 b- c- d- a12 c- a- c-'
      .split(' ')
      .map((one) => molkkyThrow(one.slice(0, 1), ...(one.length > 1 ? [Number(one.slice(1))] : [])));
    const survival = finishGame(aMolkkyGame(throws, ['a', 'b', 'c', 'd']), 'lastStanding', 0);

    expect(meets(survival, 'a', 'comeback')).toBe(false);
    expect(meets(survival, 'd', 'comebackWaits')).toBe(true);
  });
});
