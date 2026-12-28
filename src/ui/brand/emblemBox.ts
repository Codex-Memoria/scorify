/** What the emblem's box follows: the size of the lettering beside it, and the emblem's width over its height. */
export interface EmblemMeasure {
  readonly sizePt: number;
  readonly aspect: number;
}

/** The room an emblem takes beside the name: its size, and the gap to the word. */
export interface EmblemBox {
  readonly widthPt: number;
  readonly heightPt: number;
  readonly gapPt: number;
}

/** The emblem stands taller than the lettering's font size (decision 0015). */
const HEIGHT_SHARE = 1.2;
/** A capital's height in the bundled display faces, from their OS/2 tables: 0.60 to 0.72 of the font size. */
const CAP_HEIGHT_SHARE = 0.7;

/** An emblem's box beside the name: 1.2 times the lettering size tall, in its own proportions, half a capital's height from the word. */
export function emblemBox({ sizePt, aspect }: Readonly<EmblemMeasure>): EmblemBox {
  const heightPt = HEIGHT_SHARE * sizePt;

  return { widthPt: heightPt * aspect, heightPt, gapPt: (CAP_HEIGHT_SHARE / 2) * sizePt };
}
