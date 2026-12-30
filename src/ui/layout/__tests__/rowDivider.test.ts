import { describe, expect, it } from '@jest/globals';
import { classic } from '@/theme/themes';
import { rowDivider } from '@/ui/layout/rowDivider';

describe('rowDivider', () => {
  it('draws no line under the last row', () => {
    expect(rowDivider(classic, true)).toEqual({});
  });
});
