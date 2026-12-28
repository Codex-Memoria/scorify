import type { Rect } from '@/lib/rect';

/** Where a bubble sits against its target. */
export type BubbleSide = 'below' | 'above';

/** The room the placement works in, in points. */
export interface BubbleSpace {
  /** The cut-out around the target, in the layer's coordinates. */
  readonly cutOut: Readonly<Rect>;
  readonly layerSize: Readonly<Pick<Rect, 'width' | 'height'>>;
  /** What the status bar and the home indicator cover at the top and the bottom of the layer. */
  readonly insetsPt: Readonly<{ top: number; bottom: number }>;
  /** The bubble's height with all its text, 0 until it is measured. */
  readonly heightPt: number;
}

/** What sets the bubble apart from the layer's edges and from its target. */
export interface BubbleMetrics {
  /** Kept clear between the bubble and the edges of the safe area. */
  readonly marginPt: number;
  /** Between the target's cut-out and the bubble, where the arrow sits. */
  readonly gapPt: number;
  readonly maxWidthPt: number;
  /** How far from the bubble's side its arrow stays, so it never sits on a rounded corner. */
  readonly arrowInsetPt: number;
}

/** Where the bubble goes and the room it has. */
export interface BubblePlacement {
  readonly side: BubbleSide;
  readonly leftPt: number;
  readonly topPt: number;
  readonly widthPt: number;
  /** The tallest the bubble may be here; its text scrolls past that. */
  readonly maxHeightPt: number;
  /** The arrow's centre, from the bubble's left edge: the target's centre as far as the bubble reaches. */
  readonly arrowLeftPt: number;
}

/**
 * Places the bubble below the target's cut-out when it fits, else above it, else against the safe area's edge on the side
 * with more room, its text scrolling past the safe area's height; its arrow points at the target's centre.
 */
export function placeBubble({ cutOut, layerSize, insetsPt, heightPt }: Readonly<BubbleSpace>, metrics: Readonly<BubbleMetrics>): BubblePlacement {
  const { marginPt, gapPt, maxWidthPt, arrowInsetPt } = metrics;
  const widthPt = Math.min(layerSize.width - 2 * marginPt, maxWidthPt);
  const centre = cutOut.x + cutOut.width / 2;
  const leftPt = clamp(centre - widthPt / 2, marginPt, layerSize.width - marginPt - widthPt);
  const safeTop = insetsPt.top + marginPt;
  const safeBottom = layerSize.height - insetsPt.bottom - marginPt;
  const roomBelow = safeBottom - (cutOut.y + cutOut.height + gapPt);
  const roomAbove = cutOut.y - gapPt - safeTop;
  const side = sideOf(heightPt, roomBelow, roomAbove);
  const arrowLeftPt = clamp(centre - leftPt, arrowInsetPt, widthPt - arrowInsetPt);
  const room = side === 'below' ? roomBelow : roomAbove;
  if (heightPt <= room) {
    const topPt = side === 'below' ? cutOut.y + cutOut.height + gapPt : cutOut.y - gapPt - heightPt;
    return { side, leftPt, topPt, widthPt, maxHeightPt: room, arrowLeftPt };
  }
  // Capped by the safe area alone, not by `heightPt`: the frame is laid out with this cap and its measured height comes back as `heightPt`.
  const maxHeightPt = Math.max(0, safeBottom - safeTop);
  const shownPt = Math.min(heightPt, maxHeightPt);
  return { side, leftPt, topPt: side === 'below' ? safeBottom - shownPt : safeTop, widthPt, maxHeightPt, arrowLeftPt };
}

/** The side the bubble fits on, below first; where it fits on neither, the one with more room (below on a tie). */
function sideOf(heightPt: number, roomBelow: number, roomAbove: number): BubbleSide {
  if (heightPt <= roomBelow) return 'below';
  if (heightPt <= roomAbove) return 'above';
  return roomBelow >= roomAbove ? 'below' : 'above';
}

/** `value` held between `min` and `max`, `min` winning where they cross. */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}
