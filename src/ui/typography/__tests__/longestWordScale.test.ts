import { describe, expect, it } from '@jest/globals';
import { longestWordScale } from '@/ui/typography/longestWordScale';

const LARGE_TITLE_PT = 34;
/** A 360 dp screen without its side margins. */
const WIDTH_PT = 320;

describe('longestWordScale', () => {
  it('stops « Fléchettes » short of ×2, where it would break in two', () => {
    const scale = longestWordScale('Fléchettes', LARGE_TITLE_PT, WIDTH_PT);

    expect(scale).toBeGreaterThan(1.3);
    expect(scale).toBeLessThan(2);
  });

  it('goes by the longest word, not by the whole title', () => {
    expect(longestWordScale('Partie rapide', LARGE_TITLE_PT, WIDTH_PT)).toBe(longestWordScale('Partie', LARGE_TITLE_PT, WIDTH_PT));
  });

  it('never makes a title smaller than designed', () => {
    expect(longestWordScale('Mensch-ärgere-Dich-nicht-Weltmeisterschaft', LARGE_TITLE_PT, WIDTH_PT)).toBe(1);
  });
});
