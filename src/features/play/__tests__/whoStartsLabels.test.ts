import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { coinVerdict } from '@/features/play/utils/whoStartsLabels';

describe('coinVerdict', () => {
  it.each([
    ['right', 'heads', 'heads', fr.whoStarts.won(fr.whoStarts.heads), 'won'],
    ['wrong', 'heads', 'tails', fr.whoStarts.lost(fr.whoStarts.heads), 'lost'],
  ] as const)('says whether the call won when it is %s', (_call, coin, call, text, tone) => {
    expect(coinVerdict(fr, coin, call)).toEqual({ text, tone });
  });
});
