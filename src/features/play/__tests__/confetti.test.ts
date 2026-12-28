import { describe, expect, it } from '@jest/globals';
import { confettiPieces } from '@/features/play/utils/confetti';

describe('confettiPieces', () => {
  it('gives the same confetti every time, in the colours given in turn', () => {
    const pieces = confettiPieces(4, ['#111111', '#222222']);

    expect(pieces).toEqual(confettiPieces(4, ['#111111', '#222222']));
    expect(pieces.map((p) => p.color)).toEqual(['#111111', '#222222', '#111111', '#222222']);
  });

  it('keeps each confetto on the layer, crossing it in 45 to 70 seconds', () => {
    for (const p of confettiPieces(30, ['#111111'])) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(1);
      expect(p.restY).toBeLessThan(1);
      expect(p.fallMs).toBeGreaterThanOrEqual(45_000);
      expect(p.fallMs).toBeLessThanOrEqual(70_000);
    }
  });

  it('turns each confetto on itself in 2.5 to 5 seconds, the glints staggered inside a turn', () => {
    const pieces = confettiPieces(30, ['#111111']);

    for (const p of pieces) {
      expect(p.tumbleMs).toBeGreaterThanOrEqual(2_500);
      expect(p.tumbleMs).toBeLessThanOrEqual(5_000);
      expect(p.tumbleOffsetMs).toBeGreaterThanOrEqual(0);
      expect(p.tumbleOffsetMs).toBeLessThan(p.tumbleMs);
    }
    expect(new Set(pieces.map((p) => Math.round(p.tumbleOffsetMs / 100))).size).toBeGreaterThan(10);
  });
});
