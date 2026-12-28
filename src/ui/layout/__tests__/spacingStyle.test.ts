import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { spacingStyle } from '@/ui/layout/spacingStyle';

describe('spacingStyle', () => {
  it('turns each step into the points of the scale it is given', () => {
    const style = spacingStyle({ ...classic.space, lg: 18 }, { gap: 'xs', paddingX: 'lg', paddingBottom: 'xxxl' });

    expect(style).toEqual({ gap: 4, paddingHorizontal: 18, paddingBottom: 32 });
  });

  it('leaves out the sides it is not given, so a wider padding still applies to them', () => {
    const style = spacingStyle(classic.space, { padding: 'md', paddingTop: 'xxs' });

    expect(Object.entries(style).filter(([, points]) => points !== undefined)).toEqual([
      ['padding', 12],
      ['paddingTop', 2],
    ]);
  });

  it('turns side paddings, row and column gaps and margins into points', () => {
    const style = spacingStyle(classic.space, {
      rowGap: 'xxs',
      columnGap: 'lg',
      paddingLeft: 'md',
      paddingRight: 'sm',
      marginTop: 'xl',
      marginBottom: 'xs',
    });

    expect(Object.entries(style).filter(([, points]) => points !== undefined)).toEqual([
      ['rowGap', 2],
      ['columnGap', 16],
      ['paddingLeft', 12],
      ['paddingRight', 8],
      ['marginTop', 20],
      ['marginBottom', 4],
    ]);
  });
});
