import type { Dart } from '@/domain/game/types';

/** A point on a drawing: x to the right, y down. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A ring of the board between two radii, in the drawing's own units. */
export interface Band {
  readonly inner: number;
  readonly outer: number;
  readonly ring: Dart['ring'];
}

/** A stretch of a circle, clockwise from the top. */
export interface Arc {
  readonly fromDeg: number;
  readonly toDeg: number;
}

/** The point `r` from `centre`, `deg` degrees clockwise from the top. */
export function polar(centre: Point, r: number, deg: number): Point {
  const rad = (deg * Math.PI) / 180;
  return { x: centre.x + r * Math.sin(rad), y: centre.y - r * Math.cos(rad) };
}

/** The SVG path of `band` round `centre` along `arc`. */
export function bandPath(centre: Point, band: Pick<Band, 'inner' | 'outer'>, arc: Arc): string {
  const { inner, outer } = band;
  const [a, b] = [polar(centre, outer, arc.fromDeg), polar(centre, outer, arc.toDeg)];
  const [c, d] = [polar(centre, inner, arc.toDeg), polar(centre, inner, arc.fromDeg)];
  // A sector spans less than 180°, so both arcs take the short way: the outer one clockwise, the inner one back.
  return `M${a.x} ${a.y} A${outer} ${outer} 0 0 1 ${b.x} ${b.y} L${c.x} ${c.y} A${inner} ${inner} 0 0 0 ${d.x} ${d.y}Z`;
}

/** The baseline that centres a line of `sizeUnits` text on `y`: a third of the size below, where digits sit. */
export function centredTextY(y: number, sizeUnits: number): number {
  return y + sizeUnits / 3;
}
