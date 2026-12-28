import { describe, expect, it } from '@jest/globals';
import { emblemBox } from '@/ui/brand/emblemBox';

describe('emblemBox', () => {
  it('is 1.2 times the lettering size tall', () => {
    expect(emblemBox({ sizePt: 30, aspect: 1 }).heightPt).toBeCloseTo(36);
  });

  it('follows the proportions of the emblem for its width', () => {
    expect(emblemBox({ sizePt: 30, aspect: 2.5 }).widthPt).toBeCloseTo(90);
    expect(emblemBox({ sizePt: 30, aspect: 0.4 }).widthPt).toBeCloseTo(14.4);
  });

  it('keeps half a capital’s height from the word', () => {
    expect(emblemBox({ sizePt: 30, aspect: 1 }).gapPt).toBeCloseTo(10.5);
  });
});
