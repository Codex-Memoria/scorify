import { describe, expect, it } from '@jest/globals';
import { ranking } from '@/domain/game/scoring';
import type { Place } from '@/features/play/utils/podiumPlaces';
import { placeOfRank } from '@/features/play/utils/podiumPlaces';
import { aGame } from '@/test/aGame';

/** The place of each seat of a table of the `scores` keys, from the best total to the worst. */
function placesOf(scores: Readonly<Record<string, number>>): readonly Place[] {
  const game = aGame({ guests: Object.keys(scores), rounds: [scores] });

  return ranking(game).map((row) => placeOfRank(row.rank));
}

describe('placeOfRank', () => {
  it('puts tied winners on the first step and the rank after them on the third', () => {
    expect(placesOf({ a: 5, b: 5, c: 1 })).toEqual([0, 0, 2]);
  });
});
