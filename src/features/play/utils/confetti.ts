/** One confetto: where it falls, how slowly, and where it rests when motion is reduced. */
export interface Confetto {
  /** Across the layer, from 0 (left) to 1 (right). */
  readonly x: number;
  /** Down the layer, from 0 to 1, where it stays when the phone asks for reduced motion. */
  readonly restY: number;
  readonly fallMs: number;
  /** How far into its fall it starts, so the first frame is not an empty sky. */
  readonly offsetMs: number;
  readonly swayMs: number;
  /** One turn on itself, which ends in the glint. */
  readonly tumbleMs: number;
  /** How far into its turn it starts, so the glints do not come together. */
  readonly tumbleOffsetMs: number;
  readonly widthPt: number;
  readonly heightPt: number;
  readonly color: string;
}

/** A confetto's width and height, in points. */
type Size = readonly [number, number];

/** A crossing takes 45 to 70 s, as slow as falling paper. */
const FALL_MS = { min: 45_000, spread: 25_000 } as const;
const SWAY_MS = { min: 6_000, spread: 4_000 } as const;
/** A confetto turns on itself in 2.5 to 5 s, glinting once a turn. */
const TUMBLE_MS = { min: 2_500, spread: 2_500 } as const;
const SIZES_PT: readonly [Size, ...Size[]] = [
  [8, 3],
  [10, 4],
  [6, 6],
];
/** Fractional part of a multiple of the golden ratio: values spread evenly, without a random source. */
const GOLDEN = 0.618033988749895;

/** `count` confetti in `colors`, the same every time, spread evenly across and down the layer. */
export function confettiPieces(count: number, colors: readonly [string, ...string[]]): Confetto[] {
  return Array.from({ length: count }, (_, i) => {
    const spread = (factor: number): number => ((((i + 1) * GOLDEN * factor) % 1) + 1) % 1;
    // The modulo keeps both indexes in range; the first entries only satisfy the type checker.
    const [widthPt, heightPt] = SIZES_PT[i % SIZES_PT.length] ?? SIZES_PT[0];
    const tumbleMs = TUMBLE_MS.min + spread(13) * TUMBLE_MS.spread;
    // Each field takes its own multiplier, so the fields do not move together.
    return {
      x: spread(1),
      restY: spread(3),
      fallMs: FALL_MS.min + spread(5) * FALL_MS.spread,
      offsetMs: spread(7) * FALL_MS.min,
      swayMs: SWAY_MS.min + spread(11) * SWAY_MS.spread,
      tumbleMs,
      tumbleOffsetMs: spread(17) * tumbleMs,
      widthPt,
      heightPt,
      color: colors[i % colors.length] ?? colors[0],
    };
  });
}
