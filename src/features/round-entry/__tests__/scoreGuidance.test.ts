import { describe, expect, it } from '@jest/globals';
import { scoreHint } from '@/features/round-entry/utils/scoreGuidance';
import fr from '@/i18n/fr';

describe('scoreGuidance', () => {
  it('keeps quiet about a step of 1', () => {
    expect(scoreHint(fr, { allowNegative: true, step: 1 })).toBe('Nombres entiers, négatifs possibles');
  });
});
