import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { rowDivider } from '@/ui/layout/rowDivider';

describe('rowDivider', () => {
  it('draws the line under a row in the border colour', () => {
    expect(rowDivider(classic, false)).toEqual({ borderBottomWidth: 1, borderBottomColor: classic.colors.border });
  });

  it('draws no line under the last row', () => {
    expect(rowDivider(classic, true)).toEqual({});
  });
});
