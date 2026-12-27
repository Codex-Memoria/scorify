import { describe, expect, it } from '@jest/globals';
import { fontCodePoints } from '@/test/fontCmap';

const MISSING_GLYPH = 0;

type Field = readonly [bits: 16 | 32, value: number];

/** The fields written one after the other in big-endian, the way font tables are laid out. */
function bigEndian(fields: readonly Field[]): Buffer {
  const bytes = Buffer.alloc(fields.reduce((size, [bits]) => size + bits / 8, 0));
  let at = 0;
  for (const [bits, value] of fields) {
    if (bits === 16) bytes.writeUInt16BE(value, at);
    else bytes.writeUInt32BE(value, at);
    at += bits / 8;
  }
  return bytes;
}

/** The 12-byte sfnt header of a font with `tables` tables. */
function sfntHeader(tables: number): Buffer {
  return bigEndian([
    [32, 0x00010000],
    [16, tables],
    [16, 0],
    [16, 0],
    [16, 0],
  ]);
}

/** A font that holds only a `cmap` table with one Unicode subtable, which is all `fontCodePoints` reads. */
function fontWithSubtable(subtable: Buffer): Buffer {
  const cmapAt = 12 + 16;
  const tableRecord = Buffer.concat([
    Buffer.from('cmap', 'latin1'),
    bigEndian([
      [32, 0],
      [32, cmapAt],
      [32, 0],
    ]),
  ]);
  const cmapHeader = bigEndian([
    [16, 0],
    [16, 1],
    [16, 3],
    [16, 1],
    [32, 12],
  ]);
  return Buffer.concat([sfntHeader(1), tableRecord, cmapHeader, subtable]);
}

interface Segment {
  readonly start: number;
  readonly end: number;
  readonly delta: number;
  readonly offset: number;
}

/** Format 4 with a segment then the mandatory 0xFFFF terminator; the glyph id array follows the offsets. */
function format4(segment: Segment, glyphIds: readonly number[] = []): Buffer {
  const fields: Field[] = [
    [16, 4],
    [16, 32 + glyphIds.length * 2],
    [16, 0],
    [16, 4],
    [16, 0],
    [16, 0],
    [16, 0],
    [16, segment.end],
    [16, 0xffff],
    [16, 0],
    [16, segment.start],
    [16, 0xffff],
    [16, segment.delta],
    [16, 1],
    [16, segment.offset],
    [16, 0],
    ...glyphIds.map((glyph): Field => [16, glyph]),
  ];
  return bigEndian(fields);
}

describe('fontCodePoints', () => {
  it('reads a format 4 segment mapped by a delta', () => {
    const font = fontWithSubtable(format4({ start: 0x2190, end: 0x2192, delta: 5, offset: 0 }));
    expect([...fontCodePoints(font)]).toEqual([0x2190, 0x2191, 0x2192]);
  });

  it('reads a format 4 segment mapped by a glyph id array and leaves out the missing glyphs', () => {
    // The offset counts from its own slot: 4 bytes is the two offsets, where the glyph id array starts.
    const font = fontWithSubtable(format4({ start: 0x41, end: 0x43, delta: 0, offset: 4 }, [7, MISSING_GLYPH, 9]));
    expect([...fontCodePoints(font)]).toEqual([0x41, 0x43]);
  });

  it('reads the groups of a format 12 subtable', () => {
    const subtable = bigEndian([
      [16, 12],
      [16, 0],
      [32, 28],
      [32, 0],
      [32, 1],
      [32, 0x1f600],
      [32, 0x1f601],
      [32, 10],
    ]);
    expect([...fontCodePoints(fontWithSubtable(subtable))]).toEqual([0x1f600, 0x1f601]);
  });

  it('throws on a font without a cmap table', () => {
    expect(() => fontCodePoints(sfntHeader(0))).toThrow('no cmap table');
  });
});
