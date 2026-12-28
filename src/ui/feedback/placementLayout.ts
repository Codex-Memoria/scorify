import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/** Where a modal's panel sits: a card in the middle of the screen, or a sheet along its bottom edge. */
export type ModalPlacement = 'center' | 'bottom';

/** Keeps a centred card at a readable width on tablets. */
const MAX_CARD_WIDTH_PT = 400;

/** Keeps a bottom sheet at a readable width on tablets. */
export const MAX_SHEET_WIDTH_PT = 480;

/**
 * How the dimmed backdrop lays out its panel, and how the panel looks, for a placement.
 * @param bottomInset - The height kept clear under a sheet for the home indicator; a card has no use for it.
 */
export function placementLayout(th: Theme, placement: ModalPlacement, bottomInset: number): Readonly<{ scrim: ViewStyle; panel: ViewStyle }> {
  const base: ViewStyle = { alignSelf: 'center', width: '100%', backgroundColor: th.colors.surface };
  if (placement === 'center') {
    return {
      scrim: { flex: 1, backgroundColor: th.colors.scrim, justifyContent: 'center', padding: th.space.xxl },
      panel: { ...base, maxWidth: MAX_CARD_WIDTH_PT, borderRadius: th.radius.sheet, padding: th.space.xl },
    };
  }
  return {
    scrim: { flex: 1, backgroundColor: th.colors.scrim, justifyContent: 'flex-end' },
    panel: {
      ...base,
      maxWidth: MAX_SHEET_WIDTH_PT,
      borderTopLeftRadius: th.radius.sheet,
      borderTopRightRadius: th.radius.sheet,
      padding: th.space.xl,
      paddingBottom: th.space.xl + bottomInset,
    },
  };
}
