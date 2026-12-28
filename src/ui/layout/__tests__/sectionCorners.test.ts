import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { sectionCorners } from '@/ui/layout/sectionCorners';

const card = classic.radius.card;

describe('sectionCorners', () => {
  it.each([
    ['the only row', true, true, { top: card, bottom: card }],
    ['the first row', true, false, { top: card, bottom: 0 }],
    ['the last row', false, true, { top: 0, bottom: card }],
    ['a row in the middle', false, false, { top: 0, bottom: 0 }],
  ])('rounds the corners of %s that the card shows', (_row, first, last, { top, bottom }) => {
    expect(sectionCorners(classic, first, last)).toEqual({
      borderRadius: 0,
      borderTopLeftRadius: top,
      borderTopRightRadius: top,
      borderBottomLeftRadius: bottom,
      borderBottomRightRadius: bottom,
      overflow: 'hidden',
    });
  });
});
