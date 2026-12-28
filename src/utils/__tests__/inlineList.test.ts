import { describe, expect, it } from '@jest/globals';
import { INLINE_SEPARATOR, inlineList } from '@/utils/inlineList';

describe('inlineList', () => {
  it('holds each part together with no-break spaces', () => {
    expect(inlineList(['2–8 joueurs', 'dès 8 ans'])).toBe('2–8\xa0joueurs\xa0· dès\xa08\xa0ans');
  });

  it('lets a line break only after a dot, never before it', () => {
    expect(INLINE_SEPARATOR).toBe('\xa0· ');
    expect(inlineList(['a', 'b', 'c']).match(/ /g)).toHaveLength(2);
  });

  it('writes a single part, or none, without a separator', () => {
    expect(inlineList(['30 min'])).toBe('30\xa0min');
    expect(inlineList([])).toBe('');
  });
});
