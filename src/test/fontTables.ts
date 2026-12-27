/** Where the table `tag` of a TrueType or OpenType font starts, read from the font's table directory. */
export function fontTableAt(font: Buffer, tag: string): number {
  const tables = font.readUInt16BE(4);
  const record = Array.from({ length: tables }, (_, i) => 12 + i * 16).find((at) => font.toString('latin1', at, at + 4) === tag);
  if (record === undefined) throw new Error(`Font has no ${tag} table`);

  return font.readUInt32BE(record + 8);
}
