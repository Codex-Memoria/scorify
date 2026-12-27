import { describe, expect, it } from '@jest/globals';
import type { ParticipantId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';
import type { MilleBornesHand, MilleBornesRun } from '@/domain/rulesets/mille-bornes/milleBornes';
import { canLay, kmOf, milleBornesScores, runOf, tapSafety } from '@/domain/rulesets/mille-bornes/milleBornes';

const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];
const sides = [a, b, c];
const run = (over: Partial<MilleBornesRun>): MilleBornesRun => ({ km: 0, safeties: 0, coupsFourres: 0, twoHundreds: 0, ...over });
const hand = (runs: Readonly<Record<ParticipantId, MilleBornesRun>>, over: Partial<MilleBornesHand> = {}): MilleBornesHand => ({
  runs,
  delayedAction: false,
  ...over,
});

describe('1000 Bornes hand', () => {
  it('scores the kilometres, 100 per safety and 300 per coup fourré', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 850, safeties: 2, coupsFourres: 1 }), [b]: run({ km: 400 }) }))).toEqual({
      ok: true,
      scores: { a: 850 + 200 + 300, b: 400 },
    });
  });

  it('adds 300 for all four safeties', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 500, safeties: 4 }), [b]: run({ km: 300 }) }))).toEqual({
      ok: true,
      scores: { a: 500 + 400 + 300, b: 300 },
    });
  });

  it('gives the side that reached 1000 its trip bonuses, the safe trip when it laid no 200', () => {
    const runs = { [a]: run({ km: 1000, twoHundreds: 1 }), [b]: run({ km: 600 }) };
    expect(milleBornesScores(sides, hand(runs))).toEqual({ ok: true, scores: { a: 1400, b: 600 } });
    const safe = { ...runs, [a]: run({ km: 1000 }) };
    expect(milleBornesScores(sides, hand(safe, { delayedAction: true }))).toEqual({ ok: true, scores: { a: 2000, b: 600 } });
  });

  it('adds the shut-out when no other side laid any distance', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 1000, twoHundreds: 2 }), [b]: run({}), [c]: run({}) }))).toEqual({
      ok: true,
      scores: { a: 1900, b: 0, c: 0 },
    });
  });

  it('gives no trip bonus when nobody reached 1000', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 975 }), [b]: run({}) }))).toEqual({ ok: true, scores: { a: 975, b: 0 } });
  });

  it('refuses two sides at 1000 or more than four safeties', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 1000 }), [b]: run({ km: 1000 }) }))).toEqual({ ok: false, reason: 'twoFinishers' });
    expect(milleBornesScores(sides, hand({ [a]: run({ safeties: 3 }), [b]: run({ safeties: 2 }) }))).toEqual({
      ok: false,
      reason: 'tooManySafeties',
    });
  });
});

describe('1000 Bornes cards', () => {
  it('adds up the distance cards laid', () => {
    expect(kmOf({ 200: 2, 100: 4, 75: 2, 25: 2 })).toBe(1000);
  });

  it('refuses a card past 1000 km, or a third 200', () => {
    expect(canLay({ 200: 2, 100: 5 }, 100)).toBe(true);
    expect(canLay({ 200: 2, 100: 5 }, 200)).toBe(false);
    expect(canLay({ 200: 2, 100: 6 }, 25)).toBe(false);
    expect(canLay({ 200: 1 }, 200)).toBe(true);
  });

  it('lays no more cards of a distance than the deck holds', () => {
    expect([canLay({ 50: 9 }, 50), canLay({ 50: 10 }, 50), canLay({ 25: 10 }, 25), canLay({ 75: 10 }, 75)]).toEqual([true, false, false, false]);
  });

  it('lays a safety, makes it a coup fourré, then puts it back', () => {
    const laid = tapSafety({}, 'drivingAce', a);
    expect(laid).toEqual({ drivingAce: { sideId: 'a', coupFourre: false } });
    const fourre = tapSafety(laid, 'drivingAce', a);
    expect(fourre).toEqual({ drivingAce: { sideId: 'a', coupFourre: true } });
    expect(tapSafety(fourre, 'drivingAce', a)).toEqual({});
  });

  it('moves a safety another side holds to the one that taps it', () => {
    expect(tapSafety({ extraTank: { sideId: a, coupFourre: true } }, 'extraTank', b)).toEqual({ extraTank: { sideId: 'b', coupFourre: false } });
  });

  it('reads a side’s run from its cards', () => {
    const holders = {
      extraTank: { sideId: a, coupFourre: true },
      rightOfWay: { sideId: a, coupFourre: false },
      drivingAce: { sideId: b, coupFourre: false },
    };
    expect(runOf({ 100: 6, 50: 1 }, holders, a)).toEqual({ km: 650, safeties: 2, coupsFourres: 1, twoHundreds: 0 });
  });
});
