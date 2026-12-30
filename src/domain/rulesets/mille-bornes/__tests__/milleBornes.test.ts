import { describe, expect, it } from '@jest/globals';
import type { ParticipantId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';
import type { MilleBornesHand, MilleBornesRun } from '@/domain/rulesets/mille-bornes/milleBornes';
import { milleBornesScores, tapSafety } from '@/domain/rulesets/mille-bornes/milleBornes';

const [a, b, c] = [toParticipantId('a'), toParticipantId('b'), toParticipantId('c')];
const sides = [a, b, c];
const run = (over: Partial<MilleBornesRun>): MilleBornesRun => ({ km: 0, safeties: 0, coupsFourres: 0, twoHundreds: 0, ...over });
const hand = (runs: Readonly<Record<ParticipantId, MilleBornesRun>>, over: Partial<MilleBornesHand> = {}): MilleBornesHand => ({
  runs,
  delayedAction: false,
  ...over,
});

describe('1000 Bornes hand', () => {
  it('adds 300 for all four safeties', () => {
    expect(milleBornesScores(sides, hand({ [a]: run({ km: 500, safeties: 4 }), [b]: run({ km: 300 }) }))).toEqual({
      ok: true,
      scores: { a: 500 + 400 + 300, b: 300 },
    });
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
  it('lays a safety, makes it a coup fourré, then puts it back', () => {
    const laid = tapSafety({}, 'drivingAce', a);
    expect(laid).toEqual({ drivingAce: { sideId: 'a', coupFourre: false } });
    const fourre = tapSafety(laid, 'drivingAce', a);
    expect(fourre).toEqual({ drivingAce: { sideId: 'a', coupFourre: true } });
    expect(tapSafety(fourre, 'drivingAce', a)).toEqual({});
  });
});
