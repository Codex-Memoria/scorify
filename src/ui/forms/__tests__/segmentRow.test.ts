import { describe, expect, it } from '@jest/globals';
import { fitsInRow } from '@/ui/forms/segmentRow';

/** A segmented control in a card on a 360 dp phone, its track's padding taken off. */
const onSmallPhone = (fontScale: number) => ({ widthPt: 284, fontSizePt: 13, fontScale });

describe('fitsInRow', () => {
  it.each([
    [['↑ Plus grand', '↓ Plus petit'], 1, true],
    [['↑ Plus grand', '↓ Plus petit'], 1.3, true],
    [['↑ Plus grand', '↓ Plus petit'], 2, false],
    [['Total', 'Grille'], 2, true],
    [['Gespeicherter Spieler', 'Gast'], 1, false],
  ])('answers for %j at ×%s: %s', (labels, fontScale, expected) => {
    expect(fitsInRow(labels, onSmallPhone(fontScale))).toBe(expected);
  });

  it('shares the width between the options', () => {
    expect(fitsInRow(['Total', 'Total'], onSmallPhone(2))).toBe(true);
    expect(fitsInRow(['Total', 'Total', 'Total', 'Total', 'Total'], onSmallPhone(2))).toBe(false);
  });
});
