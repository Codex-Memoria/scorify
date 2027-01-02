import { describe, expect, it } from '@jest/globals';
import type { DoppelkopfDeal } from '@/domain/rulesets/doppelkopf/doppelkopf';
import { doppelkopfScore } from '@/domain/rulesets/doppelkopf/doppelkopf';

const deal = (over: Partial<DoppelkopfDeal> = {}): DoppelkopfDeal => ({
  rePoints: 130,
  sweep: 'none',
  announced: { re: 'none', kontra: 'none' },
  extras: { re: 0, kontra: 0 },
  solo: false,
  bock: false,
  ...over,
});

describe('doppelkopfScore', () => {
  it.each([
    ['gives Re the game', {}, 1, 're'],
    ['gives Kontra the game and the win against the queens of clubs', { rePoints: 110 }, -2, 'kontra'],
    ['gives Kontra a tie', { rePoints: 120, announced: { re: 'side', kontra: 'side' } }, -6, 'kontra'],
    ['gives Re the tie when only Kontra announced', { rePoints: 120, announced: { re: 'none', kontra: 'side' } }, 3, 're'],
    ['counts each floor the losers stayed under', { rePoints: 216, announced: { re: 'side', kontra: 'none' } }, 6, 're'],
    ['counts every floor of a sweep', { sweep: 're' }, 5, 're'],
    ['counts what was announced and held', { rePoints: 160, announced: { re: 'no90', kontra: 'none' } }, 5, 're'],
    ['gives Kontra the game when Re fails what it announced', { rePoints: 172, announced: { re: 'no60', kontra: 'none' } }, -7, 'kontra'],
    ['adds the points made well above an announced floor', { rePoints: 120, announced: { re: 'no90', kontra: 'none' } }, -6, 'kontra'],
    ['lets one trick defeat an announced schwarz', { rePoints: 240, announced: { re: 'schwarz', kontra: 'none' } }, -11, 'kontra'],
    ['lets nobody win when both fail what they announced', { rePoints: 120, announced: { re: 'no90', kontra: 'no90' } }, 0, undefined],
    ['counts a Bock deal twice, extras included', { bock: true, extras: { re: 2, kontra: 0 } }, 6, 're'],
    ['sets the extras of both sides against each other', { extras: { re: 1, kontra: 3 } }, -1, 're'],
  ] as const)('%s', (_rule, over, re, winner) => {
    expect(doppelkopfScore(deal(over))).toEqual({ re, kontra: re === 0 ? 0 : -re, winner });
  });

  it.each([
    ['won', 130, { re: 3, kontra: -1, winner: 're' }],
    ['lost', 110, { re: -3, kontra: 1, winner: 'kontra' }],
  ] as const)('scores a solo %s for three, without extras', (_end, rePoints, result) => {
    expect(doppelkopfScore(deal({ solo: true, rePoints, extras: { re: 2, kontra: 0 } }))).toEqual(result);
  });
});
