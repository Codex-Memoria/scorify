import { describe, expect, it } from '@jest/globals';
import { teamNameFit } from '@/features/round-entry/belote/utils/teamNameFit';

const ROOM = { widthPt: 134, fontSizePt: 20, fontScale: 1 };

describe('teamNameFit', () => {
  it('keeps short names on one line', () => {
    expect(teamNameFit(['Nous', 'Eux'], ROOM).lines).toBe(1);
  });

  it('gives both teams the lines of the longer name', () => {
    expect(teamNameFit(['Nous', 'Camille & Sarah'], ROOM).lines).toBe(2);
  });

  it('stops the names growing before the longest word breaks', () => {
    const { lines, maxScale } = teamNameFit(['Camille & Léa', 'Christophe & Max'], { ...ROOM, fontScale: 1.3 });

    expect(maxScale).toBeCloseTo(1.08, 2);
    expect(lines).toBe(2);
  });
});
