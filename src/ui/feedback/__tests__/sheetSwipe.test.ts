import { describe, expect, it } from '@jest/globals';
import { shouldDismissSheet } from '@/ui/feedback/sheetSwipe';

describe('shouldDismissSheet', () => {
  const release = (translationPt: number, velocityPtPerS: number, heightPt = 400): boolean =>
    shouldDismissSheet({ translationPt, velocityPtPerS, heightPt });

  it('closes a sheet pulled down a quarter of its height', () => {
    expect(release(120, 0)).toBe(true);
  });

  it('keeps a sheet pulled down less than that, slowly', () => {
    expect(release(60, 200)).toBe(false);
  });

  it('closes a sheet flicked down fast even over a short distance', () => {
    expect(release(40, 1500)).toBe(true);
  });

  it('closes a tall sheet on a brisk flick that is nowhere near a quarter of its height', () => {
    expect(release(100, 1200, 800)).toBe(true);
  });

  it('closes a tall sheet pulled down 133 pt, past the 120 pt cap on a quarter of its height (the filters sheet, 666 pt)', () => {
    expect(release(133, 0, 666)).toBe(true);
  });

  it('keeps a tall sheet that was dragged that far at an ordinary pace', () => {
    expect(release(100, 300, 800)).toBe(false);
  });

  it('keeps a sheet that a fast finger only brushed, whatever its speed', () => {
    expect(release(10, 3000)).toBe(false);
  });

  it('keeps a sheet pulled down less than a touch target, however small the sheet: a quarter of it would be a slip', () => {
    expect(release(30, 0, 100)).toBe(false);
  });

  it('keeps a sheet that was pulled up or not moved, even when released fast', () => {
    expect([release(-80, 2000), release(0, 2000)]).toEqual([false, false]);
  });

  it('closes a sheet whose height is not known yet once it has gone a touch target down', () => {
    expect(release(60, 0, 0)).toBe(true);
  });
});
