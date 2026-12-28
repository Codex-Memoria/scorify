import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { coinVerdict, whoStartsAction } from '@/features/play/utils/whoStartsLabels';

describe('coinVerdict', () => {
  it('invites a call before the first toss', () => {
    expect(coinVerdict(fr, undefined, 'heads')).toEqual({ text: fr.whoStarts.callFirst, tone: 'neutral' });
  });

  it('only names the side when nothing was called', () => {
    expect(coinVerdict(fr, 'tails', undefined)).toEqual({ text: fr.whoStarts.fell(fr.whoStarts.tails), tone: 'neutral' });
  });

  it.each([
    ['right', 'heads', 'heads', fr.whoStarts.won(fr.whoStarts.heads), 'won'],
    ['wrong', 'heads', 'tails', fr.whoStarts.lost(fr.whoStarts.heads), 'lost'],
  ] as const)('says whether the call won when it is %s', (_call, coin, call, text, tone) => {
    expect(coinVerdict(fr, coin, call)).toEqual({ text, tone });
  });
});

describe('whoStartsAction', () => {
  it.each([
    ['toss', { mode: 'coin', coin: undefined, drawn: undefined }, fr.whoStarts.toss],
    ['toss again', { mode: 'coin', coin: 'heads', drawn: undefined }, fr.whoStarts.retoss],
    ['draw', { mode: 'draw', coin: undefined, drawn: undefined }, fr.whoStarts.draw],
    ['draw again', { mode: 'draw', coin: undefined, drawn: 0 }, fr.whoStarts.redraw],
  ] as const)('offers to %s', (_action, state, label) => {
    expect(whoStartsAction(fr, state)).toBe(label);
  });
});
