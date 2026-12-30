import { describe, expect, it } from '@jest/globals';
import { teamNameFit } from '@/features/round-entry/belote/utils/teamNameFit';

const ROOM = { widthPt: 134, fontSizePt: 20, fontScale: 1 };

describe('teamNameFit', () => {
  it('gives both teams the lines of the longer name', () => {
    expect(teamNameFit(['Nous', 'Camille & Sarah'], ROOM).lines).toBe(2);
  });
});
