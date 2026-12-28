/** The bands a number is told as, wide enough to describe many people: each with the number it ends before, then the one above them all. */
export interface Bands<T extends string> {
  readonly below: readonly (readonly [end: number, band: T])[];
  readonly above: T;
}

/** The band `value` falls in. */
export function bandOf<T extends string>(value: number, { below, above }: Bands<T>): T {
  return below.find(([end]) => value < end)?.[1] ?? above;
}
