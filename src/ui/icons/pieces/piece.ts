/*
 * The games' pieces as the app draws them: after the real ones, never traced from a publisher's artwork. All share one
 * hand: as large as the grid allows, a darker edge, flat tones without gradients, light from the top left.
 */

/** A shape of a drawing, as an SVG path: filled with its colour, or a line of `lineWidth`. */
export interface PieceShape {
  readonly color: string;
  readonly d: string;
  readonly lineWidth?: number;
}

/** A piece drawn whole on a grid of 32, its shapes from back to front; `hue` is the colour it lends its line. */
export interface PieceArt {
  readonly hue: string;
  readonly shapes: readonly PieceShape[];
}

/** `outlines` filled with `color`. */
export function filled(color: string, ...outlines: readonly string[]): PieceShape {
  return { color, d: outlines.join('') };
}

/** `strokes` drawn with a pen of `color`. */
export function drawn(color: string, lineWidth: number, ...strokes: readonly string[]): PieceShape {
  return { color, lineWidth, d: strokes.join('') };
}

/** An ellipse, a circle without `ry`. */
export function oval(cx: number, cy: number, rx: number, ry: number = rx): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
}

/** A rectangle from its top left corner, its corners rounded by `r`. */
export function box(x: number, y: number, width: number, height: number, r = 0): string {
  const arc = (dx: number, dy: number): string => (r === 0 ? '' : `a${r} ${r} 0 0 1 ${dx} ${dy}`);

  return `M${x + r} ${y}h${width - 2 * r}${arc(r, r)}v${height - 2 * r}${arc(-r, r)}h${2 * r - width}${arc(-r, -r)}v${2 * r - height}${arc(r, -r)}Z`;
}

/** A closed outline through `points`, written as in an SVG polygon: « 1,2 3,4 ». */
export function polygon(points: string): string {
  return `M${points.replaceAll(' ', 'L')}Z`;
}

/** The black edge cards have, and the face it leaves. */
const CARD_EDGE = '#14171B';
const CARD = box(2.5, 0.3, 27, 31.4, 3);
const CARD_FACE = box(3.8, 1.6, 24.4, 28.8, 1.7);

/** An upright card of `color` with `shapes` on its face. */
export function card(color: string, shapes: readonly PieceShape[]): PieceArt {
  return { hue: color, shapes: [filled(CARD_EDGE, CARD), filled(color, CARD_FACE), ...shapes] };
}

/** A square tile of `ground` with `shapes` on it: a piece of the board, or what loose pieces lie on. */
export function tile(edge: string, ground: string, shapes: readonly PieceShape[]): PieceArt {
  return { hue: ground, shapes: [filled(edge, box(0.5, 0.5, 31, 31, 5)), filled(ground, box(1.7, 1.7, 28.6, 28.6, 3.8)), ...shapes] };
}

/** A hexagonal tile of `ground` standing on a point, with `shapes` on it. */
export function hexTile(edge: string, ground: string, shapes: readonly PieceShape[]): PieceArt {
  return {
    hue: ground,
    shapes: [
      filled(edge, polygon('16,0.5 29.5,8.2 29.5,23.8 16,31.5 2.5,23.8 2.5,8.2')),
      filled(ground, polygon('16,1.8 28.4,8.9 28.4,23.1 16,30.2 3.6,23.1 3.6,8.9')),
      ...shapes,
    ],
  };
}
