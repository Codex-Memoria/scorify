import { charactersScale, longestWordScale } from '@/ui/typography/longestWordScale';

/** The column a team's name is written in, and the text it is written in. */
export interface NameRoom {
  readonly widthPt: number;
  /** The size of the name at ×1. */
  readonly fontSizePt: number;
  readonly fontScale: number;
}

/** The lines both teams' names take, the same for the two columns, and how far they can grow before a word breaks. */
export interface TeamNameFit {
  readonly lines: number;
  readonly maxScale: number;
}

/** The room two names share: side by side, the lines of the longer one keep what is under them level. */
export function teamNameFit(names: readonly string[], { widthPt, fontSizePt, fontScale }: NameRoom): TeamNameFit {
  const maxScale = longestWordScale(names.join(' '), fontSizePt, widthPt);
  const charactersPerLine = Math.floor(charactersScale(1, fontSizePt * Math.min(fontScale, maxScale), widthPt));

  return { lines: Math.max(...names.map((name) => linesOf(name, charactersPerLine))), maxScale };
}

/** How many lines a text takes when it wraps between words. */
function linesOf(text: string, charactersPerLine: number): number {
  let lines = 1;
  let taken = 0;
  for (const { length } of text.split(' ')) {
    const withWord = taken === 0 ? length : taken + 1 + length;
    if (withWord > charactersPerLine && taken > 0) lines += 1;
    taken = withWord > charactersPerLine ? length : withWord;
  }

  return lines;
}
