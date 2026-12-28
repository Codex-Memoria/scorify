/** A rectangle in points, from its top-left corner. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** `rect` grown by `paddingPt` on every side. */
export function padRect(rect: Readonly<Rect>, paddingPt: number): Rect {
  return { x: rect.x - paddingPt, y: rect.y - paddingPt, width: rect.width + 2 * paddingPt, height: rect.height + 2 * paddingPt };
}

/** `rect`, given in the window, in the coordinates of a frame whose top-left corner sits at `origin` in the window. */
export function relativeRect(rect: Readonly<Rect>, origin: Readonly<Pick<Rect, 'x' | 'y'>>): Rect {
  return { ...rect, x: rect.x - origin.x, y: rect.y - origin.y };
}

/** `rect` cut to the part inside a window of `window` points that starts at the origin; empty once it lies outside. */
export function clipRect(rect: Readonly<Rect>, window: Readonly<Pick<Rect, 'width' | 'height'>>): Rect {
  const x = Math.min(Math.max(rect.x, 0), window.width);
  const y = Math.min(Math.max(rect.y, 0), window.height);
  const right = Math.min(Math.max(rect.x + rect.width, 0), window.width);
  const bottom = Math.min(Math.max(rect.y + rect.height, 0), window.height);
  return { x, y, width: right - x, height: bottom - y };
}
