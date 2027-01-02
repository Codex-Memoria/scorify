import type { Theme } from '@/theme/theme.types';
import { blend } from '@/theme/color';
import type { PieceArt } from '@/ui/icons/pieces/piece';
import type { ViewStyle } from 'react-native';

/** How much of its piece's colour a zone takes, over the card: enough to set off its boxes, little enough for its name to read. */
const FILL_WEIGHT = 0.3;

/** The box of the zone of the line `piece` stands for, whose content is beside the line's name or under it. */
export function zoneStyle(th: Theme, piece: PieceArt, isBeside: boolean): ViewStyle {
  return {
    flexDirection: isBeside ? 'row' : 'column',
    alignItems: isBeside ? 'center' : 'stretch',
    justifyContent: 'space-between',
    gap: isBeside ? th.space.sm : th.space.xs,
    padding: th.space.xs,
    borderRadius: th.radius.button,
    backgroundColor: blend(th.colors.surface, piece.hue, FILL_WEIGHT),
  };
}
