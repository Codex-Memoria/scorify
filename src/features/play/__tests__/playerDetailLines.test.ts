import { describe, expect, it } from '@jest/globals';
import type { SeatGameDetail } from '@/domain/stats/seatGameDetail';
import fr from '@/i18n/fr';
import { playerDetailLines } from '@/features/play/utils/playerDetailLines';

const detail: SeatGameDetail = {
  rounds: 10,
  roundsInLead: 3,
  longestLeadStreak: 1,
  gapToFirst: 0,
  scores: { best: 70, worst: -20, average: 22 },
};

describe('playerDetailLines', () => {
  it('writes the six lines in the order of the design, the streak in rounds', () => {
    expect(playerDetailLines(fr, detail, {})).toEqual([
      { label: 'Tours en tête', value: '3 sur 10' },
      { label: 'Meilleur score', value: '70' },
      { label: 'Pire score', value: '−20' },
      { label: 'Score moyen', value: '22' },
      { label: 'Plus longue série', value: '1 tour' },
      { label: 'Écart au premier', value: '0' },
    ]);
  });

  it('rounds the average to the nearest whole point', () => {
    const lines = playerDetailLines(fr, { ...detail, scores: { best: 70, worst: -20, average: 22.5 } }, {});

    expect(lines.find((line) => line.label === fr.end.detail.averageScore)?.value).toBe('23');
  });

  it('has no line for a game without rounds', () => {
    expect(playerDetailLines(fr, { rounds: 0, roundsInLead: 0, longestLeadStreak: 0, gapToFirst: 0, scores: undefined }, {})).toEqual([]);
  });

  it('has no line for a finish order: its one round has no lead, streak, best or worst to measure, and its gap to first is its place less one', () => {
    expect(playerDetailLines(fr, { ...detail, rounds: 1, gapToFirst: 2 }, { calculator: 'finishOrder' })).toEqual([]);
  });
});
