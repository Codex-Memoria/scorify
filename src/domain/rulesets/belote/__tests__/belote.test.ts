import { describe, expect, it } from '@jest/globals';
import { toParticipantId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { CoincheVariants } from '@/domain/game/types';
import type { BeloteResult, CoincheDeal } from '@/domain/rulesets/belote/belote';
import {
  addBelote,
  announcementsFor,
  announcementTotal,
  announcementValues,
  beloteScore,
  clampedCardPoints,
  CAPOT_CONTRACT,
  carriedPoints,
  coincheScore,
  fitBelotes,
  maxBelotes,
  nextBid,
  resolveVariants,
  scoreDeal,
  takerCardPoints,
} from '@/domain/rulesets/belote/belote';

describe('Belote', () => {
  const deal = { belotes: { taker: 0, defense: 0 }, capot: 'none' as const, announcements: { taker: 0, defense: 0 } };

  it('gives each team its points when the taker scores more', () => {
    expect(beloteScore({ ...deal, points: 100 })).toEqual({ taker: 100, defense: 62, made: true });
  });

  it('puts the taker « dedans » when the defence scores more: the defence takes 162', () => {
    expect(beloteScore({ ...deal, points: 70 })).toEqual({ taker: 0, defense: 162, made: false });
  });

  it('counts belote-rebelote for its holder, even when they fail', () => {
    // 75 + 20 = 95 beats 87: made.
    expect(beloteScore({ ...deal, points: 75, belotes: { taker: 1, defense: 0 } })).toEqual({ taker: 95, defense: 87, made: true });
    // 85 against 77 + 20 = 97: dedans, the defence takes 162 and its own belote.
    expect(beloteScore({ ...deal, points: 85, belotes: { taker: 0, defense: 1 } })).toEqual({ taker: 0, defense: 182, made: false });
  });

  it('scores a capot 252', () => {
    expect(beloteScore({ ...deal, points: 162, belotes: { taker: 1, defense: 0 }, capot: 'taker' })).toEqual({ taker: 272, defense: 0, made: true });
    expect(beloteScore({ ...deal, points: 0, capot: 'defense' })).toEqual({ taker: 0, defense: 252, made: false });
  });

  it('adds the held points to the defence’s capot', () => {
    expect(beloteScore({ ...deal, points: 0, capot: 'defense' }, {}, 81).defense).toBe(333);
  });

  it('keeps the defence’s belote and announcements on a capot of the taker', () => {
    const capot = { ...deal, points: 162, capot: 'taker' as const, belotes: { taker: 0, defense: 1 }, announcements: { taker: 20, defense: 50 } };

    expect(beloteScore(capot)).toEqual({ taker: 272, defense: 70, made: true });
  });

  it('keeps the card points between 0 and 162', () => {
    expect(beloteScore({ ...deal, points: 170 })).toEqual({ taker: 162, defense: 0, made: true });
    expect(beloteScore({ ...deal, points: -5 })).toEqual({ taker: 0, defense: 162, made: false });
  });

  it('counts a negative belote or announcement as none', () => {
    const negative = { ...deal, points: 100, belotes: { taker: -1, defense: 0 }, announcements: { taker: -20, defense: 0 } };

    expect(beloteScore(negative)).toEqual({ taker: 100, defense: 62, made: true });
  });

  it('counts announcements towards beating the defence', () => {
    // 75 + a tierce of 20 = 95 beats 87.
    expect(beloteScore({ ...deal, points: 75, announcements: { taker: 20, defense: 0 } })).toEqual({ taker: 95, defense: 87, made: true });
    // 90 against 72 + a cinquante = 122: dedans, the defence takes 162 and its cinquante.
    expect(beloteScore({ ...deal, points: 90, announcements: { taker: 0, defense: 50 } })).toEqual({ taker: 0, defense: 212, made: false });
  });

  it('gives a failed taker’s announcements and belote where the variants say', () => {
    const dedans = { ...deal, points: 60, belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 0 } };
    expect(beloteScore(dedans)).toEqual({ taker: 20, defense: 182, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'kept', failedBelote: 'defense' })).toEqual({ taker: 20, defense: 182, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'kept' })).toEqual({ taker: 40, defense: 162, made: false });
    expect(beloteScore(dedans, { failedBelote: 'defense' })).toEqual({ taker: 0, defense: 202, made: false });
    expect(beloteScore(dedans, { failedAnnouncements: 'lost' })).toEqual({ taker: 20, defense: 162, made: false });
  });

  it('holds the taker’s points on a litige, the defence scoring its own', () => {
    expect(beloteScore({ ...deal, points: 81 })).toEqual({ taker: 0, defense: 81, made: false, held: 81 });
    // 71 + belote = 91 against 91: the taker keeps its belote, the 71 are held.
    expect(beloteScore({ ...deal, points: 71, belotes: { taker: 1, defense: 0 } })).toEqual({ taker: 20, defense: 91, made: false, held: 71 });
  });

  it('rounds both scores to the nearest ten with the variant, but not the held points', () => {
    expect(beloteScore({ ...deal, points: 95 }, { roundToTen: true })).toEqual({ taker: 100, defense: 70, made: true });
    expect(beloteScore({ ...deal, points: 81 }, { roundToTen: true })).toEqual({ taker: 0, defense: 80, made: false, held: 81 });
  });

  it('gives the held points to the next deal’s winner, or holds them again on a new litige', () => {
    expect(beloteScore({ ...deal, points: 100 }, {}, 81).taker).toBe(181);
    expect(beloteScore({ ...deal, points: 70 }, {}, 81).defense).toBe(243);
    expect(beloteScore({ ...deal, points: 162, capot: 'taker' }, {}, 81).taker).toBe(333);
    expect(beloteScore({ ...deal, points: 81 }, {}, 81)).toEqual({ taker: 0, defense: 81, made: false, held: 162 });
  });
});

describe('Coinche', () => {
  const deal = { belotes: { taker: 0, defense: 0 }, capot: 'none' as const, coinche: 'none' as const, announcements: { taker: 0, defense: 0 } };

  it('scores bid + points made when the contract is made', () => {
    expect(coincheScore({ ...deal, contract: 100, points: 110 })).toEqual({ taker: 210, defense: 52, made: true });
  });

  it('gives the defence 160 + bid when the contract fails', () => {
    expect(coincheScore({ ...deal, contract: 120, points: 110 })).toEqual({ taker: 0, defense: 280, made: false });
  });

  it('lets belote-rebelote help reach the bid', () => {
    expect(coincheScore({ ...deal, contract: 100, points: 85, belotes: { taker: 1, defense: 0 } }).made).toBe(true);
  });

  it('doubles or quadruples the winning side and leaves the other at zero', () => {
    expect(coincheScore({ ...deal, contract: 100, points: 110, coinche: 'coinche' })).toEqual({ taker: 420, defense: 0, made: true });
    expect(coincheScore({ ...deal, contract: 100, points: 90, coinche: 'surcoinche' })).toEqual({ taker: 0, defense: 1040, made: false });
  });

  describe('regional variants', () => {
    const made = { ...deal, contract: 100, points: 112 };

    it.each<[string, CoincheDeal, CoincheVariants, BeloteResult]>([
      ['scores the bid alone when the contract is made', made, { madeScore: 'bidOnly' }, { taker: 100, defense: 50, made: true }],
      [
        'starts a failed contract from 162 rather than 160',
        { ...deal, contract: 120, points: 100 },
        { failedBase: 162 },
        { taker: 0, defense: 282, made: false },
      ],
      [
        'multiplies the bid alone when coinched',
        { ...made, coinche: 'coinche' },
        { multiplies: 'bid' },
        { taker: 200 + 112, defense: 0, made: true },
      ],
      [
        'keeps belote-rebelote out of the bid',
        { ...deal, contract: 100, points: 85, belotes: { taker: 1, defense: 0 } },
        { beloteHelpsBid: false },
        { taker: 20, defense: 260, made: false },
      ],
      ['rounds both scores to the nearest ten', made, { roundToTen: true }, { taker: 210, defense: 50, made: true }],
    ])('%s', (_name, coinched, variants, expected) => {
      expect(coincheScore(coinched, variants)).toEqual(expected);
    });
  });

  it('makes a capot of the taker whatever the bid and the defence’s announcements', () => {
    const capot = { ...deal, contract: 100, points: 162, capot: 'taker' as const, announcements: { taker: 0, defense: 200 } };

    expect(coincheScore(capot)).toEqual({ taker: 250, defense: 200, made: true });
  });

  it('counts announcements towards the contract, for the side that holds them', () => {
    // 95 + a tierce of 20 = 115 reaches 110.
    expect(coincheScore({ ...deal, contract: 110, points: 95, announcements: { taker: 20, defense: 0 } })).toEqual({
      taker: 225,
      defense: 67,
      made: true,
    });
  });

  it('fails a taker that reaches its bid but not the defence', () => {
    // 95 reaches 90, but the defence has 67 + a cinquante = 117.
    expect(coincheScore({ ...deal, contract: 90, points: 95, announcements: { taker: 0, defense: 50 } })).toEqual({
      taker: 0,
      defense: 300,
      made: false,
    });
    expect(coincheScore({ ...deal, contract: 80, points: 81 }).made).toBe(false);
  });

  it('never multiplies announcements', () => {
    const coinched = { ...deal, contract: 100, points: 110, coinche: 'coinche' as const, announcements: { taker: 20, defense: 0 } };
    expect(coincheScore(coinched).taker).toBe(440);
    expect(coincheScore(coinched, { multiplies: 'bid' }).taker).toBe(200 + 110 + 20);
  });

  it('gives a failed taker’s announcements to the defence, or where the variant says', () => {
    const failed = { ...deal, contract: 120, points: 90, announcements: { taker: 20, defense: 0 } };
    expect(coincheScore(failed)).toEqual({ taker: 0, defense: 300, made: false });
    expect(coincheScore(failed, { failedAnnouncements: 'kept' })).toEqual({ taker: 20, defense: 280, made: false });
    expect(coincheScore(failed, { failedAnnouncements: 'lost' })).toEqual({ taker: 0, defense: 280, made: false });
  });

  it('keeps a failed taker’s belote, or gives it to the defence with the variant', () => {
    const failed = { ...deal, contract: 120, points: 90, belotes: { taker: 1, defense: 0 } };
    expect(coincheScore(failed)).toEqual({ taker: 20, defense: 280, made: false });
    expect(coincheScore(failed, { failedBelote: 'defense' })).toEqual({ taker: 0, defense: 300, made: false });
  });

  it('fails the contract on a defence capot, whatever points were typed', () => {
    expect(coincheScore({ ...deal, contract: 80, points: 100, capot: 'defense', announcements: { taker: 100, defense: 0 } })).toEqual({
      taker: 0,
      defense: 340,
      made: false,
    });
  });

  it('multiplies the winner’s announcements and belote with the variant', () => {
    const coinched = {
      ...deal,
      contract: 100,
      points: 110,
      coinche: 'coinche' as const,
      belotes: { taker: 1, defense: 0 },
      announcements: { taker: 20, defense: 0 },
    };
    expect(coincheScore(coinched, { multipliesAnnouncements: true }).taker).toBe((100 + 110 + 20 + 20) * 2);
    const failed = { ...deal, contract: 120, points: 90, coinche: 'coinche' as const, announcements: { taker: 0, defense: 50 } };
    expect(coincheScore(failed, { multipliesAnnouncements: true }).defense).toBe((160 + 120 + 50) * 2);
  });

  it('lets the defence keep its card points on a coinched contract that is made, with the variant', () => {
    const coinched = { ...deal, contract: 100, points: 110, coinche: 'coinche' as const };
    expect(coincheScore(coinched, { defenseKeepsPoints: true })).toEqual({ taker: 420, defense: 52, made: true });
  });

  describe('capot', () => {
    const capotBid = { ...deal, contract: CAPOT_CONTRACT, points: 162, capot: 'taker' as const };

    it.each<[string, CoincheDeal['coinche'], number]>([
      ['', 'none', 250],
      [' coinched', 'coinche', 500],
      [' surcoinched', 'surcoinche', 1000],
    ])('scores a made capot bid%s at its 250 alone', (_name, coinche, taker) => {
      expect(coincheScore({ ...capotBid, coinche })).toEqual({ taker, defense: 0, made: true });
    });

    it('adds the belote and the announcements to the 250', () => {
      const held = { ...capotBid, belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 50 } };

      expect(coincheScore(held)).toEqual({ taker: 290, defense: 50, made: true });
    });

    it('gives the defence 160 + bid when a capot bid fails, whatever the points', () => {
      expect(coincheScore({ ...deal, contract: CAPOT_CONTRACT, points: 150 })).toEqual({ taker: 0, defense: 410, made: false });
      expect(coincheScore({ ...deal, contract: CAPOT_CONTRACT, points: 150, coinche: 'coinche' })).toEqual({ taker: 0, defense: 820, made: false });
    });

    it('fails a capot bid on a defence capot like any other contract', () => {
      expect(coincheScore({ ...deal, contract: CAPOT_CONTRACT, points: 0, capot: 'defense' })).toEqual({ taker: 0, defense: 410, made: false });
    });

    it('scores a capot played without being bid as a capot bid, whatever the bid it was over', () => {
      expect(coincheScore({ ...deal, contract: 100, points: 162, capot: 'taker' })).toEqual({ taker: 250, defense: 0, made: true });
      expect(coincheScore({ ...deal, contract: 100, points: 162, capot: 'taker', coinche: 'coinche' })).toEqual({
        taker: 500,
        defense: 0,
        made: true,
      });
      expect(coincheScore({ ...deal, contract: 180, points: 162, capot: 'taker' }).taker).toBe(250);
      expect(coincheScore({ ...deal, contract: 80, points: 162, capot: 'taker' }).taker).toBe(250);
    });

    it('scores a capot played without being bid as the variant scores a capot bid', () => {
      const played = { ...deal, contract: 100, points: 162, capot: 'taker' as const };

      expect(coincheScore(played, { capotScore: 'bidPlusPoints' }).taker).toBe(412);
      expect(coincheScore({ ...played, coinche: 'coinche' }, { capotScore: 'bidPlusPoints' }).taker).toBe(824);
      expect(coincheScore(played, { madeScore: 'bidPlusPoints', capotScore: 'bidOnly' }).taker).toBe(250);
    });

    it('scores a capot played and a capot bid the same, belote and announcements included', () => {
      const extras = { belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 50 } };
      const bid = { ...capotBid, ...extras };
      const played = { ...deal, contract: 100, points: 162, capot: 'taker' as const, ...extras };

      expect(coincheScore(played)).toEqual(coincheScore(bid));
      expect(coincheScore(played, { capotScore: 'bidPlusPoints' })).toEqual(coincheScore(bid, { capotScore: 'bidPlusPoints' }));
    });

    it('scores a defence capot as a failed contract, 160 + bid, not 252', () => {
      expect(coincheScore({ ...deal, contract: 100, points: 0, capot: 'defense' })).toEqual({ taker: 0, defense: 260, made: false });
    });

    describe('capotScore', () => {
      const bidPlusPoints: CoincheVariants = { capotScore: 'bidPlusPoints' };

      it.each<[string, CoincheDeal['coinche'], number]>([
        ['', 'none', 412],
        [' coinched', 'coinche', 824],
        [' surcoinched', 'surcoinche', 1648],
      ])('scores a made capot bid%s at 250 + the points made', (_name, coinche, taker) => {
        expect(coincheScore({ ...capotBid, coinche }, bidPlusPoints)).toEqual({ taker, defense: 0, made: true });
      });

      it('scores the 250 alone when set to the bid only', () => {
        expect(coincheScore(capotBid, { capotScore: 'bidOnly' }).taker).toBe(250);
      });

      it('governs a capot bid alone, whatever madeScore says', () => {
        expect(coincheScore(capotBid, { madeScore: 'bidOnly', ...bidPlusPoints }).taker).toBe(412);
        expect(coincheScore(capotBid, { madeScore: 'bidPlusPoints', capotScore: 'bidOnly' }).taker).toBe(250);
      });

      it('leaves the other contracts to madeScore', () => {
        const made = { ...deal, contract: 100, points: 112 };

        expect(coincheScore(made, bidPlusPoints).taker).toBe(212);
        expect(coincheScore(made, { madeScore: 'bidOnly', ...bidPlusPoints }).taker).toBe(100);
      });

      it('leaves a failed capot bid alone', () => {
        expect(coincheScore({ ...deal, contract: CAPOT_CONTRACT, points: 150 }, bidPlusPoints)).toEqual({ taker: 0, defense: 410, made: false });
      });

      it('multiplies only the bid under the multiplies bid variant, and adds the belote after it', () => {
        const held = { ...capotBid, coinche: 'coinche' as const, belotes: { taker: 1, defense: 0 } };

        expect(coincheScore(held, { multiplies: 'bid', ...bidPlusPoints }).taker).toBe(250 * 2 + 162 + 20);
        expect(coincheScore(held, { multiplies: 'bid' }).taker).toBe(250 * 2 + 20);
      });

      it('multiplies the belote and the announcements with the bid when the variant says so', () => {
        const held = { ...capotBid, coinche: 'coinche' as const, belotes: { taker: 1, defense: 0 }, announcements: { taker: 20, defense: 50 } };

        expect(coincheScore(held, { multipliesAnnouncements: true })).toEqual({ taker: (250 + 40) * 2, defense: 50, made: true });
        expect(coincheScore(held, { multipliesAnnouncements: true, ...bidPlusPoints })).toEqual({
          taker: (250 + 162 + 40) * 2,
          defense: 50,
          made: true,
        });
      });

      it('leaves the defence its announcements only, whether or not it keeps its points', () => {
        const held = { ...capotBid, coinche: 'coinche' as const, announcements: { taker: 0, defense: 50 } };

        expect(coincheScore(held, { defenseKeepsPoints: true, ...bidPlusPoints })).toEqual({ taker: 824, defense: 50, made: true });
        expect(coincheScore(held, bidPlusPoints)).toEqual({ taker: 824, defense: 50, made: true });
      });

      it('rounds the score to the nearest ten', () => {
        const held = { ...capotBid, belotes: { taker: 1, defense: 0 } };

        expect(coincheScore(held, { roundToTen: true })).toEqual({ taker: 270, defense: 0, made: true });
        expect(coincheScore(held, { roundToTen: true, ...bidPlusPoints })).toEqual({ taker: 430, defense: 0, made: true });
      });
    });
  });
});

describe('trumps', () => {
  const [us, them] = [toParticipantId('us'), toParticipantId('them')];

  it('allows no belote at sans atout, one with a trump suit and up to four at tout atout', () => {
    expect([maxBelotes('noTrump'), maxBelotes('hearts'), maxBelotes(undefined), maxBelotes('allTrump')]).toEqual([0, 1, 1, 4]);
  });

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

  it('drops the belotes that no longer fit the trump', () => {
    const two = { [us]: 1, [them]: 1 };
    expect(fitBelotes(two, 'allTrump')).toBe(two);
    expect(fitBelotes(two, 'hearts')).toEqual({});
    expect(fitBelotes({ [us]: 1 }, 'noTrump')).toEqual({});
  });

  it('values the carrés of aces and tens above the others at sans atout', () => {
    const points = (trump: Parameters<typeof announcementValues>[0]) => Object.fromEntries(announcementValues(trump).map((a) => [a.key, a.points]));
    expect(points('clubs')).toEqual({ tierce: 20, fifty: 50, hundred: 100, carre: 100, carreNines: 150, carreJacks: 200 });
    expect(points('allTrump')).toEqual(points('clubs'));
    expect(points('noTrump')).toEqual({ tierce: 20, fifty: 50, hundred: 100, carre: 100, carreTens: 150, carreAces: 200 });
  });

  it('adds up a side’s announcements, counting nothing for one the trump does not allow', () => {
    expect(announcementTotal(['tierce', 'carreJacks', 'tierce'], 'hearts')).toBe(240);
    expect(announcementTotal(['carreJacks', 'carreAces'], 'noTrump')).toBe(200);
  });

  it('scores every belote of a tout atout deal', () => {
    const deal = { capot: 'none' as const, coinche: 'none' as const, announcements: { taker: 0, defense: 0 } };
    // 90 + two belotes = 130 reaches 120 and beats 72 + 20.
    expect(coincheScore({ ...deal, contract: 120, points: 90, belotes: { taker: 2, defense: 1 } })).toEqual({ taker: 250, defense: 92, made: true });
  });
});

describe('announcementsFor', () => {
  it('keeps a dearest carré as a plain one when the trump stops valuing it apart', () => {
    expect(announcementsFor(['tierce', 'carreJacks', 'carreNines'], 'noTrump')).toEqual(['tierce', 'carre', 'carre']);
    expect(announcementsFor(['carreAces', 'fifty'], 'hearts')).toEqual(['carre', 'fifty']);
    expect(announcementsFor(['carreJacks'], 'allTrump')).toEqual(['carreJacks']);
  });
});

describe('resolveVariants', () => {
  it('reads each unset variant as the most common way and keeps the ones a game sets', () => {
    expect(resolveVariants({ failedBase: 162 })).toEqual({
      failedAnnouncements: 'defense',
      failedBelote: 'holder',
      roundToTen: false,
      madeScore: 'bidPlusPoints',
      capotScore: 'bidOnly',
      failedBase: 162,
      multiplies: 'all',
      beloteHelpsBid: true,
      multipliesAnnouncements: false,
      defenseKeepsPoints: false,
    });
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

describe('scoreDeal', () => {
  const deal = { points: 100, belotes: { taker: 0, defense: 0 }, capot: 'none' as const, announcements: { taker: 0, defense: 0 } };
  const bid = { contract: 90, coinche: 'none' as const };

  it('scores a Belote deal with the points the last deal held, and a Coinche one against its bid', () => {
    expect(scoreDeal({ calculator: 'belote' }, { deal, bid, carried: 20 })).toEqual(beloteScore(deal, {}, 20));
    expect(scoreDeal({ calculator: 'coinche' }, { deal, bid, carried: 20 })).toEqual(coincheScore({ ...deal, ...bid }));
  });

  it('applies the variants of the game’s own calculator', () => {
    // Belote: 100 + 20 held = 120 for the taker, the defence's 62 rounded to 60.
    expect(scoreDeal({ calculator: 'belote', belote: { roundToTen: true } }, { deal, bid, carried: 20 })).toEqual({
      taker: 120,
      defense: 60,
      made: true,
    });
    // Coinche: a bid of 90 made, the bid alone for the taker, the defence its 62.
    expect(scoreDeal({ calculator: 'coinche', coinche: { madeScore: 'bidOnly' } }, { deal, bid, carried: 20 })).toEqual({
      taker: 90,
      defense: 62,
      made: true,
    });
  });

  it('scores a made capot bid at 250 for a game that sets no capot variant, and at 412 for one that asks for the points', () => {
    const capot = { ...deal, points: 162, capot: 'taker' as const };
    const capotBid = { contract: CAPOT_CONTRACT, coinche: 'none' as const };

    expect(scoreDeal({ calculator: 'coinche' }, { deal: capot, bid: capotBid, carried: 0 }).taker).toBe(250);
    expect(scoreDeal({ calculator: 'coinche', coinche: { failedBase: 162 } }, { deal: capot, bid: capotBid, carried: 0 }).taker).toBe(250);
    expect(scoreDeal({ calculator: 'coinche', coinche: { capotScore: 'bidPlusPoints' } }, { deal: capot, bid: capotBid, carried: 0 }).taker).toBe(
      412
    );
  });
});

describe('takerCardPoints', () => {
  it('reads the taker’s card points from the first team’s', () => {
    expect([takerCardPoints(100, true), takerCardPoints(100, false)]).toEqual([100, 62]);
  });
});

describe('clampedCardPoints', () => {
  it('keeps card points between none and the 162 of a deal', () => {
    expect([-4, 90, 170].map(clampedCardPoints)).toEqual([0, 90, 162]);
  });
});
