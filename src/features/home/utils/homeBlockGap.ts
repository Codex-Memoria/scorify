import type { SpaceToken } from '@/theme/scale';
import type { TextScale } from '@/ui/layout/useTextScale';

/**
 * The gap above the unreadable-records notice, the title and the start tiles: tighter at the largest text size,
 * where the tiles must clear the tab bar, but above `md`.
 */
export function homeBlockGap(textScale: TextScale): SpaceToken {
  return textScale === 'largest' ? 'lg' : 'xxl';
}
