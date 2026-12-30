import { describe, expect, it } from '@jest/globals';
import type { RankedCandidates } from '@/domain/awards/titleRule';
import { chooseTitles, GRADE_WEIGHT, PERFORMANCE_WEIGHT, weightOf } from '@/domain/awards/titleRule';
import type { Band } from '@/domain/awards/titleBands';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { TITLES } from '@/domain/awards/titleCatalog';
import { toParticipantId } from '@/domain/game/ids';
import { required } from '@/test/required';

/** The first title of the draw, and the last. */
const lowest = () => 0;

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
});

describe('chooseTitles', () => {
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

  it('gives no title to a seat with no candidate', () => {
    expect(chooseTitles([seat('a', 1, 'winner')], lowest)).toEqual([]);
  });

  describe('the title of the previous game', () => {
    it('is given again rather than no title', () => {
      expect(idsOf([{ ...seat('a', 1, 'winner'), candidates: [repeated('comfortable')] }])).toEqual({ a: 'comfortable' });
    });

    it('still keeps to the cap of the winner', () => {
      const capped = [seat('a', 1, 'winner', 'comfortable'), { ...seat('b', 2, 'podium'), candidates: [repeated('heartbreak')] }];

      expect(idsOf(capped)).toEqual({ a: 'comfortable' });
    });
  });
});
