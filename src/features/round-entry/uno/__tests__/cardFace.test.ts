import { describe, expect, it } from '@jest/globals';
import { cardFace } from '@/features/round-entry/uno/utils/cardFace';
import { themes } from '@/theme/themes';

const th = themes.classic;

describe('cardFace', () => {
  it('draws a number card in ink, outlined like a field', () => {
    expect(cardFace(th, { card: 7, kind: 'number' }, undefined)).toEqual({
      bg: th.colors.surface,
      ink: th.colors.text,
      border: th.colors.inputBorder,
      sub: th.colors.textMuted,
    });
  });

  it('draws an action in the accent, outlined by its ink', () => {
    const face = cardFace(th, { card: 'skip', kind: 'action' }, undefined);

    expect(face.ink).toBe(th.colors.accent);
    expect(face.border).toBeUndefined();
  });

  it('outlines a digit of Uno Flip in its side’s suit colour', () => {
    expect(cardFace(th, { card: 5, kind: 'number' }, 'light').border).not.toBe(cardFace(th, { card: 6, kind: 'number' }, 'light').border);
  });

  it('draws the dark side of Uno Flip on its anthracite face, whatever the theme', () => {
    const face = cardFace(th, { card: 'drawFive', kind: 'action' }, 'dark');

    expect(face.bg).not.toBe(th.colors.surface);
    expect(face.ink).not.toBe(cardFace(th, { card: 3, kind: 'number' }, 'dark').ink);
  });
});
