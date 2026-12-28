import { beforeAll, describe, expect, it } from '@jest/globals';
import type { Band } from '@/domain/awards/titleBands';
import { BANDS } from '@/domain/awards/titleBands';
import type { Rarity, TitleId } from '@/domain/awards/titleCatalog';
import { RARITIES, TITLES } from '@/domain/awards/titleCatalog';
import { TITLE_PLACES } from '@/domain/awards/titlePlaces';
import type { SeatOutcome } from './titleCorpus';
import { simulateCorpus } from './titleCorpus';

/**
 * Odds of the titles over a fixed corpus of simulated games (titleCorpus.ts): the draw, its places and its
 * grade weights must leave no title dead, none dominant, and rarity worth something.
 */

const SEED = 'odds-1';
/** A title is dead below this share of the seats that meet it in a band that suits it. */
const MIN_CONVERSION = 0.005;
/** A title is only judged with at least this many seats of the corpus meeting it. */
const MIN_OPPORTUNITIES = 25;
/** A title is only judged in a band with at least this many seats of the band meeting it. */
const MIN_BAND_OPPORTUNITIES = 40;
/** A title is dominant above this share of all the seats of the corpus. */
const MAX_TITLE_SHARE = 0.08;
/** Each grade holds at least this many times the share of the next rarer one. */
const MIN_GRADIENT = 2;
/** The middle, the bottom and the last are given at least this share of rare titles: the cap is the winner's grade, not the seat above's. */
const MIN_BELOW_PODIUM_RARE_SHARE = 0.03;
/** A band leaves at most this share of its seats without a title. */
const MAX_UNTITLED_SHARE = 0.08;

/**
 * Titles the corpus rarely or never lets a seat meet (fewer than MIN_OPPORTUNITIES): a 50th game, a
 * negative or zero total, a game won every round, a table level on every point, an exact target, a win after 30
 * days away (the corpus starts each game as the previous one ends, so no player is ever away a day). Each is checked to stay below that count, so one
 * the corpus starts to reach leaves the list and is judged.
 */
const NOT_ASSESSED: readonly TitleId[] = ['veteran', 'inTheRed', 'perfectGame', 'perfectTie', 'bullseye', 'backInBusiness', 'zeroPoints'];

const share = (count: number, total: number): number => count / total;

describe('title odds over the corpus', () => {
  let corpus: readonly SeatOutcome[];
  beforeAll(() => {
    corpus = simulateCorpus(SEED);
  });

  const inBand = (band: Band): readonly SeatOutcome[] => corpus.filter((s) => s.band === band);
  const meeting = (id: TitleId, seats: readonly SeatOutcome[] = corpus): number => seats.filter((s) => s.opportunities.includes(id)).length;
  const receiving = (id: TitleId, seats: readonly SeatOutcome[] = corpus): number => seats.filter((s) => s.received?.id === id).length;
  const gradeShare = (seats: readonly SeatOutcome[], rarity: Rarity): number =>
    share(seats.filter((s) => s.received?.rarity === rarity).length, seats.length);
  const isDead = (id: TitleId, seats: readonly SeatOutcome[]): boolean => share(receiving(id, seats), meeting(id, seats)) < MIN_CONVERSION;
  const judged = TITLES.filter(({ id }) => !NOT_ASSESSED.includes(id));

  it('is a corpus large enough to read odds from', () => {
    expect(corpus.length).toBeGreaterThan(9000);
    for (const band of BANDS) expect(inBand(band).length).toBeGreaterThan(500);
  });

  it('lists only titles the corpus rarely lets a seat meet', () => {
    expect(NOT_ASSESSED.filter((id) => meeting(id) >= MIN_OPPORTUNITIES)).toEqual([]);
  });

  it('gives every other title to seats that meet it', () => {
    expect(judged.filter(({ id }) => meeting(id) < MIN_OPPORTUNITIES).map(({ id }) => id)).toEqual([]);
    expect(judged.filter(({ id }) => isDead(id, corpus)).map(({ id }) => id)).toEqual([]);
  });

  it('gives each title in every band it suits where seats often meet it, above a floor', () => {
    const dead = judged.flatMap(({ id }) =>
      TITLE_PLACES[id]
        .filter((band) => meeting(id, inBand(band)) >= MIN_BAND_OPPORTUNITIES && isDead(id, inBand(band)))
        .map((band) => `${id} in ${band}`)
    );
    expect(dead).toEqual([]);
  });

  it('gives rare titles to the seats below the podium too', () => {
    for (const band of ['middle', 'bottom', 'last'] as const) expect(gradeShare(inBand(band), 'rare')).toBeGreaterThan(MIN_BELOW_PODIUM_RARE_SHARE);
  });

  it('gives no title to more than a few seats in a hundred', () => {
    const dominant = TITLES.filter(({ id }) => share(receiving(id), corpus.length) > MAX_TITLE_SHARE);
    expect(dominant.map(({ id }) => id)).toEqual([]);
  });

  it('makes each grade clearly rarer than the one below it', () => {
    const [common, rare, epic, legendary] = RARITIES.map((rarity) => gradeShare(corpus, rarity));
    expect(common).toBeGreaterThan(MIN_GRADIENT * (rare ?? 0));
    expect(rare).toBeGreaterThan(MIN_GRADIENT * (epic ?? 0));
    expect(epic).toBeGreaterThan(MIN_GRADIENT * (legendary ?? 0));
    expect(legendary).toBeGreaterThan(0);
  });

  it('keeps the gradient among the winners, who meet every grade', () => {
    const shares = RARITIES.map((rarity) => gradeShare(inBand('winner'), rarity));
    expect(shares).toEqual([...shares].sort((a, b) => b - a));
    expect(shares.every((s) => s > 0)).toBe(true);
  });

  it('leaves few seats without a title in any band, and no winner', () => {
    for (const band of BANDS) {
      const seats = inBand(band);
      expect(share(seats.filter((s) => !s.received).length, seats.length)).toBeLessThan(MAX_UNTITLED_SHARE);
    }
    expect(inBand('winner').filter((s) => !s.received)).toEqual([]);
  });

  it('only gives a title its band suits', () => {
    expect(corpus.filter((s) => s.received && !s.opportunities.includes(s.received.id))).toEqual([]);
  });
});
