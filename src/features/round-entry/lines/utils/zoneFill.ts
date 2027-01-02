import { lineLookOf } from '@/features/round-entry/lines/utils/lineIcons';
import type { Theme } from '@/theme/theme.types';
import { blend } from '@/theme/color';
import { playerColor } from '@/theme/themes';
import type { ViewStyle } from 'react-native';

/** How much of its line's colour a zone takes, over the card: enough to set off its boxes, little enough for its name to read. */
const FILL_WEIGHT = 0.3;

/** The fill of the zone of line `id`. */
function zoneFill(th: Theme, id: string): string {
  const look = lineLookOf(id);
  const color = 'token' in look ? look.token.rim : playerColor(th, look.color).bg;

  return blend(th.colors.surface, color, FILL_WEIGHT);
}

/** The box of a zone, whose content is beside the line's name or under it. */
export function zoneStyle(th: Theme, id: string, isBeside: boolean): ViewStyle {
  return {
    flexDirection: isBeside ? 'row' : 'column',
    alignItems: isBeside ? 'center' : 'stretch',
    justifyContent: 'space-between',
    gap: isBeside ? th.space.sm : th.space.xs,
    padding: th.space.xs,
    borderRadius: th.radius.button,
    backgroundColor: zoneFill(th, id),
  };
}
