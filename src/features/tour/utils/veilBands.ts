import type { Rect } from '@/lib/rect';

/** The four rectangles that dim the layer around a cut-out, which together leave the cut-out itself bare. */
export interface VeilBands {
  readonly top: Rect;
  readonly bottom: Rect;
  readonly left: Rect;
  readonly right: Rect;
}

/**
 * Splits the layer into the bands above, below, left and right of `cutOut`, which must lie inside it. The side
 * bands are only as tall as the cut-out, so no band overlaps another.
 */
export function veilBands(cutOut: Readonly<Rect>, layerSize: Readonly<Pick<Rect, 'width' | 'height'>>): VeilBands {
  const bottomY = cutOut.y + cutOut.height;
  const rightX = cutOut.x + cutOut.width;
  return {
    top: { x: 0, y: 0, width: layerSize.width, height: cutOut.y },
    bottom: { x: 0, y: bottomY, width: layerSize.width, height: layerSize.height - bottomY },
    left: { x: 0, y: cutOut.y, width: cutOut.x, height: cutOut.height },
    right: { x: rightX, y: cutOut.y, width: layerSize.width - rightX, height: cutOut.height },
  };
}
