/** How far a font's glyphs reach from the middle of its line, in em: above it, and below it. */
export interface GlyphReach {
  readonly up: number;
  readonly down: number;
}

/**
 * The reach of a TrueType font's farthest glyphs from the middle of its `hhea` ascent and descent, the
 * line Android trims to a line height around that middle. Reads each glyph's own box in `glyf`, as the
 * `head` box is not recomputed when a font is subset.
 */
export function fontGlyphReach(font: Buffer): GlyphReach {
  const unitsPerEm = font.readUInt16BE(tableAt(font, 'head') + 18);
  const hhea = tableAt(font, 'hhea');
  const ascent = font.readInt16BE(hhea + 4);
  const descent = -font.readInt16BE(hhea + 6);
  const { lowest, highest } = glyphExtent(font);
  const middle = (ascent - descent) / 2;
  return { up: (highest - middle) / unitsPerEm, down: (middle - lowest) / unitsPerEm };
}

/** Where the table named `tag` starts; a font without it throws. */
function tableAt(font: Buffer, tag: string): number {
  const tables = font.readUInt16BE(4);
  for (let i = 0; i < tables; i++) {
    const record = 12 + i * 16;
    if (font.toString('latin1', record, record + 4) === tag) return font.readUInt32BE(record + 8);
  }
  throw new Error(`Font has no ${tag} table`);
}

/** The lowest and highest point of any glyph, from the box each glyph header holds; empty glyphs hold none. */
function glyphExtent(font: Buffer): { lowest: number; highest: number } {
  const longOffsets = font.readInt16BE(tableAt(font, 'head') + 50) === 1;
  const glyphs = font.readUInt16BE(tableAt(font, 'maxp') + 4);
  const loca = tableAt(font, 'loca');
  const glyf = tableAt(font, 'glyf');
  const offsetOf = (i: number): number => (longOffsets ? font.readUInt32BE(loca + i * 4) : font.readUInt16BE(loca + i * 2) * 2);
  let lowest = 0;
  let highest = 0;
  for (let i = 0; i < glyphs; i++) {
    const start = offsetOf(i);
    if (offsetOf(i + 1) === start) continue;
    lowest = Math.min(lowest, font.readInt16BE(glyf + start + 4));
    highest = Math.max(highest, font.readInt16BE(glyf + start + 8));
  }
  return { lowest, highest };
}
