import { describe, expect, it } from '@jest/globals';
import { ranking } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import type { Place } from '@/features/play/utils/podiumPlaces';
import { hasEmptyStep, medalIn, medalOf, placeOfRank, podiumEntries } from '@/features/play/utils/podiumPlaces';
import type { MedalColors, StageColors } from '@/theme/theme.types';
import { aGame } from '@/test/aGame';

const rulesOf = (game: ReturnType<typeof aGame>) => game.rulesSnapshot;

const MEDALS: MedalColors = { gold: 'gold-ink', silver: 'silver-ink', bronze: 'bronze-ink' };
const STAGE: StageColors = {
  bg: 'bg',
  text: 'text',
  muted: 'muted',
  panel: 'panel',
  highlight: 'highlight-ink',
  onHighlight: 'on-highlight',
  silver: 'stage-silver',
  bronze: 'stage-bronze',
  divider: 'divider',
};

/** The place of each seat of a table of the `scores` keys, from the best total to the worst. */
function placesOf(scores: Readonly<Record<string, number>>): readonly Place[] {
  const game = aGame({ guests: Object.keys(scores), rounds: [scores] });

  return ranking(game).map((row) => placeOfRank(row.rank));
}

describe('podiumEntries', () => {
  it('says how far behind the first each seat is, and the sole leader’s lead', () => {
    const game = aGame({ rounds: [{ a: 1230, b: 30, c: 30 }] });

    expect(podiumEntries(fr, ranking(game), rulesOf(game)).map((e) => e.gap)).toEqual([
      `${fr.format.score(1200)} pts d’avance`,
      `${fr.format.score(1200)} pts derrière`,
      `${fr.format.score(1200)} pts derrière`,
    ]);
  });

  it('gives no gap to places shared at the top', () => {
    const game = aGame({ rounds: [{ a: 5, b: 5, c: 1 }] });

    expect(podiumEntries(fr, ranking(game), rulesOf(game)).map((e) => e.gap)).toEqual([undefined, undefined, fr.game.behind(4)]);
  });

  it('has the steps write the total, except for a finish order, whose place already says it', () => {
    const scored = aGame({ rounds: [{ a: 2, b: 1, c: 0 }] });
    const ordered = aGame({ rules: { calculator: 'finishOrder' }, rounds: [{ a: 2, b: 1, c: 0 }] });

    expect(podiumEntries(fr, ranking(scored), rulesOf(scored)).map((e) => e.showsTotal)).toEqual([true, true, true]);
    expect(podiumEntries(fr, ranking(ordered), rulesOf(ordered)).map((e) => e.showsTotal)).toEqual([false, false, false]);
  });
});

describe('placeOfRank', () => {
  it.each<[rank: number, place: Place]>([
    [1, 0],
    [2, 1],
    [3, 2],
    [4, 2],
    [5, 2],
  ])('puts rank %i on place %i', (rank, place) => {
    expect(placeOfRank(rank)).toBe(place);
  });

  it('puts tied winners on the first step and the rank after them on the third', () => {
    expect(placesOf({ a: 5, b: 5, c: 1 })).toEqual([0, 0, 2]);
  });

  it('puts tied seconds on the second step and every rank after them on the third', () => {
    expect(placesOf({ a: 9, b: 7, c: 7, d: 3, e: 1 })).toEqual([0, 1, 1, 2, 2]);
  });
});

describe('hasEmptyStep', () => {
  it('keeps the third step empty for two seats', () => {
    expect(hasEmptyStep(2)).toBe(true);
  });

  it.each([0, 1, 3, 4])('draws no empty step for %i seats', (seats) => {
    expect(hasEmptyStep(seats)).toBe(false);
  });
});

describe('medalIn', () => {
  it.each<[place: Place, metal: string]>([
    [0, 'gold-ink'],
    [1, 'silver-ink'],
    [2, 'bronze-ink'],
  ])('gives place %i its metal', (place, metal) => {
    expect(medalIn(MEDALS, place)).toBe(metal);
  });
});

describe('medalOf', () => {
  it.each<[place: Place, metal: string]>([
    [0, 'highlight-ink'],
    [1, 'stage-silver'],
    [2, 'stage-bronze'],
  ])('gives place %i its metal on the stage, the winner’s being the highlight', (place, metal) => {
    expect(medalOf(STAGE, place)).toBe(metal);
  });
});
