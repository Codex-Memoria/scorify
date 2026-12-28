import symbol from '@/assets/brand/scorify-symbol.json';

/** The Scorify symbol's shapes, in the units of their view box, in the order they are drawn. */
export const SCORIFY_SYMBOL = symbol;

/** A colour for each slot the symbol's shapes name; a theme draws the symbol in its own. */
export type SymbolPalette = Readonly<Record<keyof typeof symbol.palette, string>>;

/** The brand's own colours for the symbol. */
export const BRAND_PALETTE: SymbolPalette = symbol.palette;

/** The symbol's width over its height. */
export const SCORIFY_SYMBOL_ASPECT = symbol.viewBox.width / symbol.viewBox.height;

/**
 * The colour a shape of the symbol names, in this palette.
 * @throws Error when the palette has no such slot.
 */
export function symbolInk(palette: SymbolPalette, slotName: string): string {
  const slot = Object.entries(palette).find(([name]) => name === slotName);
  if (slot === undefined) throw new Error(`The Scorify symbol has no colour named ${slotName}.`);

  return slot[1];
}
