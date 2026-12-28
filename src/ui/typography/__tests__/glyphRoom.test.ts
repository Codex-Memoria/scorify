import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from '@jest/globals';
import { fontGlyphReach } from '@/test/fontGlyphReach';
import { themeList } from '@/theme/themes';
import { GLYPH_REACH_EM, glyphRoomPt, withGlyphRoom } from '@/ui/typography/glyphRoom';

/** The fonts titles are set in, across every theme. */
const titleFonts = [...new Set(themeList.flatMap(({ fonts }) => [fonts.display, fonts.displayBold]))];

function reachOf(font: string): { font: string; up: number; down: number } {
  return { font, ...fontGlyphReach(readFileSync(join(__dirname, '../../../../assets/fonts/subset', `${font}.ttf`))) };
}

describe('GLYPH_REACH_EM', () => {
  it('covers the farthest glyph of every title font, above and below the middle of its line', () => {
    const past = titleFonts.map(reachOf).filter(({ up, down }) => Math.max(up, down) > GLYPH_REACH_EM);
    expect(past).toEqual([]);
  });

  it('stays within 0.02 em of the farthest glyph, so the room it buys is what the fonts need', () => {
    const farthest = Math.max(...titleFonts.map(reachOf).map(({ up, down }) => Math.max(up, down)));
    expect(GLYPH_REACH_EM - farthest).toBeLessThan(0.02);
  });

  it('reads a font the way Android lines it up: Fraunces, 2,000 units, its acute ring A highest', () => {
    const { up, down } = reachOf('Fraunces_800ExtraBold');
    expect([up, down].map((em) => Math.round(em * 1000))).toEqual([761, 659]);
  });
});

describe('glyphRoomPt', () => {
  it('leaves room for the glyphs that reach past half the line, more as the leading tightens', () => {
    expect(glyphRoomPt(40, 'tight')).toBe(13);
    expect(glyphRoomPt(40, 'normal')).toBe(10);
    expect(glyphRoomPt(40, 'relaxed')).toBe(3);
  });

  it('needs no room for a text of 0 pt', () => {
    expect(glyphRoomPt(0, 'tight')).toBe(0);
  });
});

describe('withGlyphRoom', () => {
  it('pads the text by the room and takes it back from its margins, so the layout around it stays', () => {
    expect(withGlyphRoom({ marginTop: 8 }, 5)).toEqual({ marginTop: 3, marginBottom: -5, paddingTop: 5, paddingBottom: 5 });
  });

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
