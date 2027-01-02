import { describe, expect, it } from '@jest/globals';
import { linePiece } from '@/features/round-entry/lines/utils/linePieces';
import { MOUNTAIN_HABITAT } from '@/ui/icons/pieces/cascadia';
import { MOUNTAIN_PILE } from '@/ui/icons/pieces/harmonies';
import { STAR_TILE } from '@/ui/icons/pieces/ownLine';

describe('the piece a line stands for', () => {
  it('is its own game’s where two games name a line alike, and a star for a line the player wrote', () => {
    expect(linePiece('mountains', 'cascadia')).toBe(MOUNTAIN_HABITAT);
    expect(linePiece('mountains', 'harmonies')).toBe(MOUNTAIN_PILE);
    expect(linePiece('0b7e', undefined)).toBe(STAR_TILE);
  });
});
