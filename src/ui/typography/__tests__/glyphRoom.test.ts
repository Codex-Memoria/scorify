import { describe, expect, it } from '@jest/globals';
import { glyphRoomPt, withGlyphRoom } from '@/ui/typography/glyphRoom';

describe('glyphRoomPt', () => {
  it('leaves room for the glyphs that reach past half the line, more as the leading tightens', () => {
    expect(glyphRoomPt(40, 'tight')).toBe(13);
    expect(glyphRoomPt(40, 'normal')).toBe(10);
    expect(glyphRoomPt(40, 'relaxed')).toBe(3);
  });
});

describe('withGlyphRoom', () => {
  it('starts from the vertical or shorthand spacing a side does not set itself', () => {
    const style = withGlyphRoom({ padding: 16, marginVertical: 4 }, 5);
    expect(style).toMatchObject({ paddingTop: 21, paddingBottom: 21, marginTop: -1, marginBottom: -1 });
  });

  it('keeps the style as it is with no room to make', () => {
    const style = { margin: '10%' } as const;
    expect(withGlyphRoom(style, 0)).toBe(style);
  });

  it('rejects a spacing it cannot add points to', () => {
    expect(() => withGlyphRoom({ marginTop: '10%' }, 5)).toThrow('must be in points');
  });
});
