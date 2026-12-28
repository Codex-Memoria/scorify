/** A line as drawn and as a screen reader says it (a time or a count in words). */
export interface SpokenLine {
  readonly text: string;
  readonly a11y: string;
}
