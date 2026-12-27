import { fontTableAt } from './fontTables';

/** The platform of the names written in UTF-16, which every bundled font has. */
const WINDOWS_PLATFORM = 3;

/** What a font says of itself by name id (0 copyright, 1 family, 4 full name, 6 PostScript name, 13 licence…), from its `name` table. */
export function fontNames(font: Buffer): ReadonlyMap<number, string> {
  const base = fontTableAt(font, 'name');
  const count = font.readUInt16BE(base + 2);
  const texts = base + font.readUInt16BE(base + 4);
  const records = Array.from({ length: count }, (_, i) => base + 6 + i * 12).filter((at) => font.readUInt16BE(at) === WINDOWS_PLATFORM);

  return new Map(
    records.map((at) => {
      const start = texts + font.readUInt16BE(at + 10);

      return [font.readUInt16BE(at + 6), utf16(font.subarray(start, start + font.readUInt16BE(at + 8)))] as const;
    })
  );
}

/** Font tables are big-endian, and Node only decodes little-endian UTF-16. */
function utf16(bytes: Buffer): string {
  return Buffer.from(bytes).swap16().toString('utf16le');
}
