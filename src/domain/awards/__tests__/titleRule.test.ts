import { describe, expect, it } from '@jest/globals';
import { seededRandom } from '@/lib/random';
import type { RankedCandidates } from '@/domain/awards/titleRule';
import { chooseTitles, GRADE_WEIGHT, PERFORMANCE_WEIGHT, weightOf } from '@/domain/awards/titleRule';
import type { Band } from '@/domain/awards/titleBands';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { TITLES } from '@/domain/awards/titleCatalog';
import { toParticipantId } from '@/domain/game/ids';
import { required } from '@/test/required';

/** The first title of the draw, and the last. */
const lowest = () => 0;
const highest = () => 0.999;

const candidate = (id: TitleId, memory = 1) => ({
  title: {
    def: required(
      TITLES.find((def) => def.id === id),
      id
    ),
  },
  memory,
  isRepeat: false,
});

/** A title the player received in their previous game. */
const repeated = (id: TitleId) => ({ ...candidate(id), isRepeat: true });

const seat = (id: string, rank: number, band: Band, ...titles: TitleId[]): RankedCandidates => ({
  participantId: toParticipantId(id),
  rank,
  band,
  candidates: titles.map((title) => candidate(title)),
});

/** The title each seat got, by seat id. */
const idsOf = (seats: readonly RankedCandidates[], random = lowest) =>
  Object.fromEntries(chooseTitles(seats, random).map((c) => [c.participantId, c.title.def.id]));

// Grades and places of the titles drawn most below: comfortable and backToBack (winner) and silver (second place, or the last of a duel) are common,
// wireToWire (winner) and heartbreak rare, unstoppable (any place) and sleeper (winner) epic, miracle (winner) legendary.
describe('weightOf', () => {
  it('weighs a title by its grade and by what its player received before', () => {
    expect(weightOf(candidate('comfortable'))).toBe(GRADE_WEIGHT.common * PERFORMANCE_WEIGHT);
    expect(weightOf(candidate('miracle'))).toBe(GRADE_WEIGHT.legendary * PERFORMANCE_WEIGHT);
    expect(weightOf(candidate('comfortable', 0.25))).toBe(GRADE_WEIGHT.common * PERFORMANCE_WEIGHT * 0.25);
    expect(weightOf(candidate('wireToWire', 2))).toBe(GRADE_WEIGHT.rare * PERFORMANCE_WEIGHT * 2);
  });

  it('weighs a place title less than a performance title of its grade', () => {
    expect(weightOf(candidate('silver'))).toBe(GRADE_WEIGHT.common);
    expect(weightOf(candidate('comfortable'))).toBe(PERFORMANCE_WEIGHT * weightOf(candidate('silver')));
  });

  it('weighs a rarer grade more than a commoner one', () => {
    expect(GRADE_WEIGHT.legendary).toBeGreaterThan(GRADE_WEIGHT.epic);
    expect(GRADE_WEIGHT.epic).toBeGreaterThan(GRADE_WEIGHT.rare);
    expect(GRADE_WEIGHT.rare).toBeGreaterThan(GRADE_WEIGHT.common);
  });
});

describe('chooseTitles', () => {
  it('draws among the titles of the seat in proportion to their weight', () => {
    const seats = [seat('a', 1, 'winner', 'comfortable', 'miracle')];
    expect(idsOf(seats, lowest)).toEqual({ a: 'comfortable' });
    expect(idsOf(seats, highest)).toEqual({ a: 'miracle' });
    // A roll of 0.05 is within the common title's share of 1 in 11, 0.2 is not.
    expect(idsOf(seats, () => 0.05)).toEqual({ a: 'comfortable' });
    expect(idsOf(seats, () => 0.2)).toEqual({ a: 'miracle' });
  });

  it('leans on what the player received before', () => {
    const memory = (titleMemory: number): RankedCandidates => ({
      ...seat('a', 1, 'winner'),
      candidates: [candidate('comfortable'), candidate('backToBack', titleMemory)],
    });
    // Same grade: a roll of 0.7 reaches the second title only when the first weighs as much.
    expect(idsOf([memory(1)], () => 0.7)).toEqual({ a: 'backToBack' });
    expect(idsOf([memory(0.25)], () => 0.7)).toEqual({ a: 'comfortable' });
  });

  it.each([
    [2, 'podium', ['comfortable', 'bronze'], { a: 'bronze' }],
    [1, 'winner', ['silver'], {}],
    [2, 'last', ['silver'], { a: 'silver' }],
    [4, 'bottom', ['silver'], {}],
    [3, 'last', ['bronze'], {}],
  ] as const)('only gives a title whose places include the band of the seat: rank %i, band %s, among %j gives %j', (rank, band, titles, expected) => {
    expect(idsOf([seat('a', rank, band, ...titles)])).toEqual(expected);
  });

  it('caps a seat at the grade of the winner', () => {
    const seats = [seat('a', 1, 'winner', 'wireToWire'), seat('b', 2, 'podium', 'unstoppable', 'silver')];
    // The lowest roll takes the first title open: the epic one, were it not over the cap.
    expect(idsOf(seats, lowest)).toEqual({ a: 'wireToWire', b: 'silver' });
  });

  it('does not lower the cap with the seats between the winner and a seat', () => {
    const seats = [
      seat('a', 1, 'winner', 'wireToWire'),
      seat('b', 2, 'podium', 'silver'),
      seat('c', 3, 'last', 'unstoppable', 'blackCat', 'woodenSpoon'),
    ];
    // b got a common title, yet c can still get a rare one: the winner's grade, and not the epic title.
    expect(idsOf(seats, lowest)).toEqual({ a: 'wireToWire', b: 'silver', c: 'blackCat' });
  });

  it('gives a seat the grade of the winner whatever the seats above it got', () => {
    const seats = [seat('a', 1, 'winner', 'sleeper'), seat('b', 2, 'podium', 'heartbreak'), seat('c', 3, 'podium', 'unstoppable', 'bronze')];
    expect(idsOf(seats, lowest)).toEqual({ a: 'sleeper', b: 'heartbreak', c: 'unstoppable' });
  });

  it('gives seats tied on the win the lowest of their grades as the cap', () => {
    const seats = [seat('a', 1, 'winner', 'sleeper'), seat('b', 1, 'winner', 'wireToWire'), seat('c', 3, 'podium', 'unstoppable', 'hotStreak')];
    // a and b share first place and neither caps the other; c sits below the lowest of the two, rare:
    // not the epic title it meets first.
    expect(idsOf(seats, lowest)).toEqual({ a: 'sleeper', b: 'wireToWire', c: 'hotStreak' });
    // The same winners in the other order cap c the same.
    const reversed = [seat('b', 1, 'winner', 'wireToWire'), seat('a', 1, 'winner', 'sleeper'), seat('c', 3, 'podium', 'unstoppable', 'hotStreak')];
    expect(idsOf(reversed, lowest)).toEqual({ b: 'wireToWire', a: 'sleeper', c: 'hotStreak' });
  });

  it('gives seats tied below the winner the same cap', () => {
    const seats = [
      seat('a', 1, 'winner', 'wireToWire'),
      seat('b', 2, 'podium', 'unstoppable', 'heartbreak'),
      seat('c', 2, 'podium', 'unstoppable', 'hotStreak'),
    ];
    expect(idsOf(seats, lowest)).toEqual({ a: 'wireToWire', b: 'heartbreak', c: 'hotStreak' });
  });

  it('sets no cap when the winner has no title', () => {
    expect(idsOf([seat('a', 1, 'winner'), seat('b', 2, 'podium', 'unstoppable')], lowest)).toEqual({ b: 'unstoppable' });
  });

  it('gives each title once while another is left: a later seat draws among the rest', () => {
    const seats = [seat('a', 1, 'winner', 'comfortable', 'backToBack'), seat('b', 1, 'winner', 'comfortable', 'backToBack')];
    expect(idsOf(seats, lowest)).toEqual({ a: 'comfortable', b: 'backToBack' });
  });

  it('shares the title of a tied seat when no other title is left', () => {
    expect(idsOf([seat('a', 2, 'podium', 'bronze'), seat('b', 2, 'podium', 'bronze')])).toEqual({ a: 'bronze', b: 'bronze' });
    expect(idsOf([seat('a', 1, 'winner', 'sharedCrown'), seat('b', 1, 'winner', 'sharedCrown')])).toEqual({ a: 'sharedCrown', b: 'sharedCrown' });
  });

  it('shares a title only between seats tied on a rank', () => {
    // closer suits every band: the last seat, drawn first, takes it from the seat above, which is not tied with it.
    const seats = [seat('a', 1, 'winner', 'comfortable'), seat('b', 2, 'podium', 'closer'), seat('c', 3, 'last', 'closer')];
    expect(idsOf(seats)).toEqual({ a: 'comfortable', c: 'closer' });
  });

  it('serves the seats from the last up to the second, once the winners are served', () => {
    // closer suits every band: the last seat, drawn before the seats above it, takes it.
    const seats = [
      seat('a', 1, 'winner', 'comfortable'),
      seat('b', 2, 'podium', 'closer'),
      seat('c', 3, 'podium', 'closer'),
      seat('d', 4, 'last', 'closer'),
    ];
    expect(idsOf(seats)).toEqual({ a: 'comfortable', d: 'closer' });
  });

  it('draws the winners before the last seat, which then sees the cap they set', () => {
    const seats = [seat('a', 1, 'winner', 'comfortable'), seat('b', 2, 'podium', 'silver'), seat('c', 3, 'last', 'unstoppable', 'woodenSpoon')];
    // The epic title is out of c's reach: the winner got a common one, though c is drawn before b.
    expect(idsOf(seats, lowest)).toEqual({ a: 'comfortable', b: 'silver', c: 'woodenSpoon' });
  });

  it('gives the titles back in ranking order', () => {
    const seats = [seat('a', 1, 'winner', 'comfortable'), seat('b', 2, 'podium', 'silver'), seat('c', 3, 'last', 'woodenSpoon')];
    expect(chooseTitles(seats, lowest).map((c) => c.participantId)).toEqual(['a', 'b', 'c']);
  });

  it('leaves a seat without a title when none is left that suits it, and the others unaffected', () => {
    const seats = [seat('a', 1, 'winner', 'comfortable'), seat('b', 2, 'podium', 'wireToWire'), seat('c', 3, 'last', 'woodenSpoon')];
    expect(idsOf(seats)).toEqual({ a: 'comfortable', c: 'woodenSpoon' });
  });

  it('gives no title to a seat with no candidate', () => {
    expect(chooseTitles([seat('a', 1, 'winner')], lowest)).toEqual([]);
  });

  describe('the title of the previous game', () => {
    it('is left aside while another title suits the seat', () => {
      const seats = [{ ...seat('a', 1, 'winner'), candidates: [repeated('comfortable'), candidate('backToBack')] }];
      expect(idsOf(seats, lowest)).toEqual({ a: 'backToBack' });
      expect(idsOf(seats, highest)).toEqual({ a: 'backToBack' });
    });

    it('is given again rather than no title', () => {
      expect(idsOf([{ ...seat('a', 1, 'winner'), candidates: [repeated('comfortable')] }])).toEqual({ a: 'comfortable' });
    });

    it('is given again when a seat drawn before took the others', () => {
      // The last seat is drawn before the second, and takes the heartbreak both meet.
      const seats = [
        seat('a', 1, 'winner', 'wireToWire'),
        { ...seat('b', 2, 'podium'), candidates: [repeated('silver'), candidate('heartbreak')] },
        seat('c', 3, 'last', 'heartbreak'),
      ];
      expect(idsOf(seats)).toEqual({ a: 'wireToWire', b: 'silver', c: 'heartbreak' });
    });

    it('gives way to a title a seat tied with it took', () => {
      const seats = [seat('a', 2, 'podium', 'bronze'), { ...seat('b', 2, 'podium'), candidates: [repeated('silver'), candidate('bronze')] }];
      expect(idsOf(seats)).toEqual({ a: 'bronze', b: 'bronze' });
    });

    it('is given again even when a seat tied with it took it', () => {
      expect(idsOf([seat('a', 2, 'podium', 'silver'), { ...seat('b', 2, 'podium'), candidates: [repeated('silver')] }])).toEqual({
        a: 'silver',
        b: 'silver',
      });
    });

    it('still keeps to the titles left: the last seat, drawn first, takes closer from the seat above, which is not tied with it', () => {
      const taken = [
        seat('a', 1, 'winner', 'comfortable'),
        { ...seat('b', 2, 'podium'), candidates: [repeated('closer')] },
        seat('c', 3, 'last', 'closer'),
      ];

      expect(idsOf(taken)).toEqual({ a: 'comfortable', c: 'closer' });
    });

    it('still keeps to the cap of the winner', () => {
      const capped = [seat('a', 1, 'winner', 'comfortable'), { ...seat('b', 2, 'podium'), candidates: [repeated('heartbreak')] }];

      expect(idsOf(capped)).toEqual({ a: 'comfortable' });
    });

    it('still keeps to the places of the seat', () => {
      expect(idsOf([{ ...seat('a', 1, 'winner'), candidates: [repeated('silver')] }])).toEqual({});
    });
  });

  it('gives the same titles for the same seeded draw', () => {
    const seats = [
      seat('a', 1, 'winner', 'sleeper', 'comfortable'),
      seat('b', 2, 'podium', 'heartbreak', 'silver'),
      seat('c', 3, 'last', 'woodenSpoon'),
    ];
    expect(chooseTitles(seats, seededRandom('g1'))).toEqual(chooseTitles(seats, seededRandom('g1')));
  });
});
