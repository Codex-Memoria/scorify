import { describe, expect, it } from '@jest/globals';
import { shouldDismissSheet } from '@/ui/feedback/sheetSwipe';

describe('shouldDismissSheet', () => {
  const release = (translationPt: number, velocityPtPerS: number, heightPt = 400): boolean =>
    shouldDismissSheet({ translationPt, velocityPtPerS, heightPt });

  it('keeps a sheet that a fast finger only brushed, whatever its speed', () => {
    expect(release(10, 3000)).toBe(false);
  });
});
