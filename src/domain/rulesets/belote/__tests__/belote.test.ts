import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { CoincheVariants } from '@/domain/game/types';
import {
  addBelote,
  announcementsFor,
  announcementTotal,
  beloteScore,
  CAPOT_CONTRACT,
  carriedPoints,
  coincheScore,
  nextBid,
} from '@/domain/rulesets/belote/belote';

describe('Belote', () => {
  const deal = { belotes: { taker: 0, defense: 0 }, capot: 'none' as const, announcements: { taker: 0, defense: 0 } };

  it('keeps the defence’s belote and announcements on a capot of the taker', () => {
    const capot = { ...deal, points: 162, capot: 'taker' as const, belotes: { taker: 0, defense: 1 }, announcements: { taker: 20, defense: 50 } };

    expect(beloteScore(capot)).toEqual({ taker: 272, defense: 70, made: true });
  });

  it('gives a capot both sides’ announcements with the variant', () => {
    const capot = { ...deal, points: 162, capot: 'taker' as const, announcements: { taker: 20, defense: 50 } };

    expect(beloteScore(capot, { winnerTakesAnnouncements: true })).toEqual({ taker: 322, defense: 0, made: true });
  });

  it('counts a negative belote or announcement as none', () => {
    const negative = { ...deal, points: 100, belotes: { taker: -1, defense: 0 }, announcements: { taker: -20, defense: 0 } };

    expect(beloteScore(negative)).toEqual({ taker: 100, defense: 62, made: true });
  });

  it('gives a failed taker’s announcements and belote where the variants say', () => {
    const dedans = { ...deal, points: 60, belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 0 } };
    expect(beloteScore(dedans)).toEqual({ taker: 20, defense: 182, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'kept', failedBelote: 'defense' })).toEqual({ taker: 20, defense: 182, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'kept' })).toEqual({ taker: 40, defense: 162, made: false });
    expect(beloteScore(dedans, { failedBelote: 'defense' })).toEqual({ taker: 0, defense: 202, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'lost' })).toEqual({ taker: 20, defense: 162, made: false });
  });

  it('rounds both scores to the nearest ten with the variant, but not the held points', () => {
    expect(beloteScore({ ...deal, points: 95 }, { roundToTen: true })).toEqual({ taker: 100, defense: 70, made: true });
    expect(beloteScore({ ...deal, points: 81 }, { roundToTen: true })).toEqual({ taker: 0, defense: 80, made: false, held: 81 });
  });
});

describe('Coinche', () => {
  const deal = { belotes: { taker: 0, defense: 0 }, capot: 'none' as const, coinche: 'none' as const, announcements: { taker: 0, defense: 0 } };

  it('scores a coinched contract as the French federation does, by variant', () => {
    const federation = { coinchedScore: 'failedBase', multipliesAnnouncements: true, winnerTakesAnnouncements: true } as const;
    const coinched = { ...deal, coinche: 'coinche' as const, contract: 100, announcements: { taker: 20, defense: 50 } };

    // (160 + 20 + 50 + 100) × 2, won or lost.
    expect(coincheScore({ ...coinched, points: 120 }, federation)).toEqual({ taker: 660, defense: 0, made: true });
    expect(coincheScore({ ...coinched, points: 60 }, federation)).toEqual({ taker: 0, defense: 660, made: false });
  });

  it('fails a taker that reaches its bid but not the defence, unless the variant asks for the bid alone', () => {
    // 95 reaches 90, but the defence has 67 + a cinquante = 117.
    expect(coincheScore({ ...deal, contract: 90, points: 95, announcements: { taker: 0, defense: 50 } })).toEqual({
      taker: 0,
      defense: 300,
      made: false,
    });
    expect(coincheScore({ ...deal, contract: 80, points: 81 }).made).toBe(false);
    expect(coincheScore({ ...deal, contract: 80, points: 80 }, { mustBeatDefense: false }).made).toBe(true);
  });

  describe('capot', () => {
    it('is worth 250 plus the bid by variant, bid or not', () => {
      const capot = { ...deal, points: 162, capot: 'taker' as const };
      const scores = [100, 250].map((contract) => coincheScore({ ...capot, contract }, { capotScore: 'capotPlusBid' }).taker);

      expect(scores).toEqual([350, 500]);
    });

    const capotBid = { ...deal, contract: CAPOT_CONTRACT, points: 162, capot: 'taker' as const };

    it('adds the belote and the announcements to the 250', () => {
      const held = { ...capotBid, belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 50 } };

      expect(coincheScore(held)).toEqual({ taker: 290, defense: 50, made: true });
    });

    describe('capotScore', () => {
      const bidPlusPoints: CoincheVariants = { capotScore: 'bidPlusPoints' };

      it('multiplies only the bid under the multiplies bid variant, and adds the belote after it', () => {
        const held = { ...capotBid, coinche: 'coinche' as const, belotes: { taker: 1, defense: 0 } };

        expect(coincheScore(held, { multiplies: 'bid', ...bidPlusPoints }).taker).toBe(250 * 2 + 162 + 20);
        expect(coincheScore(held, { multiplies: 'bid' }).taker).toBe(250 * 2 + 20);
      });
    });
  });
});

describe('trumps', () => {
  const [us, them] = [toParticipantId('us'), toParticipantId('them')];

  it('moves the single belote to the team that calls it', () => {
    expect(addBelote({ [us]: 1 }, them, 'spades')).toEqual({ them: 1 });
    expect(addBelote({}, us, undefined)).toEqual({ us: 1 });
    const one = { [us]: 1 };
    expect(addBelote(one, us, 'hearts')).toBe(one);
  });

  it('adds belotes up to four between both teams at tout atout, and none at sans atout', () => {
    const three = { [us]: 2, [them]: 1 };
    expect(addBelote(three, them, 'allTrump')).toEqual({ us: 2, them: 2 });
    const four = { [us]: 2, [them]: 2 };
    expect(addBelote(four, us, 'allTrump')).toBe(four);
    expect(addBelote({}, us, 'noTrump')).toEqual({});
  });

  it('adds up a side’s announcements, counting nothing for one the trump does not allow', () => {
    expect(announcementTotal(['tierce', 'carreJacks', 'tierce'], 'hearts')).toBe(240);
    expect(announcementTotal(['carreJacks', 'carreAces'], 'noTrump')).toBe(200);
  });
});

describe('announcementsFor', () => {
  it('keeps a dearest carré as a plain one when the trump stops valuing it apart', () => {
    expect(announcementsFor(['tierce', 'carreJacks', 'carreNines'], 'noTrump')).toEqual(['tierce', 'carre', 'carre']);
    expect(announcementsFor(['carreAces', 'fifty'], 'hearts')).toEqual(['carre', 'fifty']);
    expect(announcementsFor(['carreJacks'], 'allTrump')).toEqual(['carreJacks']);
  });
});

describe('carriedPoints', () => {
  const rules = { ...QUICK_RULES, calculator: 'belote' as const };

  it('carries the points the last deal held in dispute, none in Coinche or before any deal', () => {
    const rounds = [{ index: 1, scores: { a: 0, b: 81 }, held: 81 }];
    expect(carriedPoints({ rulesSnapshot: rules, rounds })).toBe(81);
    expect(carriedPoints({ rulesSnapshot: { ...rules, calculator: 'coinche' }, rounds })).toBe(0);
    expect(carriedPoints({ rulesSnapshot: rules, rounds: [] })).toBe(0);
  });
});

describe('nextBid', () => {
  it('steps the bid by ten, then to capot, and stays past either end', () => {
    expect([nextBid(80, -1), nextBid(80, 1), nextBid(180, 1), nextBid(CAPOT_CONTRACT, -1), nextBid(CAPOT_CONTRACT, 1)]).toEqual([
      80,
      90,
      CAPOT_CONTRACT,
      180,
      CAPOT_CONTRACT,
    ]);
  });
});
