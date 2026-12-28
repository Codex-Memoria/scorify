import { describe, expect, it } from '@jest/globals';
import { AA_TEXT_CONTRAST, contrastRatio } from '@/theme/color';
import { FELT, ON_FELT } from '@/ui/feltColors';

describe('felt colours', () => {
  it('keep the text on the felt at WCAG AA contrast, whatever the theme', () => {
    expect(contrastRatio(ON_FELT, FELT)).toBeGreaterThanOrEqual(AA_TEXT_CONTRAST);
  });
});
