import { fontTableAt } from './fontTables';

/** The code points a TrueType or OpenType font draws, read from its `cmap` table (formats 4 and 12). */
export function fontCodePoints(font: Buffer): Set<number> {
  const base = fontTableAt(font, 'cmap');
  const points = new Set<number>();
  const subtables = font.readUInt16BE(base + 2);
  for (let i = 0; i < subtables; i++) {
    const at = base + font.readUInt32BE(base + 4 + i * 8 + 4);
    const format = font.readUInt16BE(at);
    if (format === 4) readFormat4(font, at, points);
    else if (format === 12) readFormat12(font, at, points);
  }
  return points;
}

/** Segments of 16-bit code points; a glyph index of 0 (after the delta or the offset) maps to nothing. */
function readFormat4(font: Buffer, at: number, points: Set<number>): void {
  const segments = font.readUInt16BE(at + 6) / 2;
  const ends = at + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const offsets = deltas + segments * 2;
  for (let s = 0; s < segments; s++) {
    const end = font.readUInt16BE(ends + s * 2);
    const start = font.readUInt16BE(starts + s * 2);
    const delta = font.readInt16BE(deltas + s * 2);
    const offset = font.readUInt16BE(offsets + s * 2);
    for (let cp = start; cp <= end && cp !== 0xffff; cp++) {
      const glyph = offset === 0 ? (cp + delta) & 0xffff : glyphAt(font, offsets + s * 2 + offset + (cp - start) * 2, delta);
      if (glyph !== 0) points.add(cp);
    }
  }
}

function glyphAt(font: Buffer, at: number, delta: number): number {
  const glyph = font.readUInt16BE(at);
  return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
}

/** Groups of 32-bit code points, each mapped to a run of glyphs. */
function readFormat12(font: Buffer, at: number, points: Set<number>): void {
  const groups = font.readUInt32BE(at + 12);
  for (let g = 0; g < groups; g++) {
    const start = font.readUInt32BE(at + 16 + g * 12);
    const end = font.readUInt32BE(at + 20 + g * 12);
    for (let cp = start; cp <= end; cp++) points.add(cp);
  }
}
