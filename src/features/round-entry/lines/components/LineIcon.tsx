import React from 'react';
import { PictogramTile } from '@/features/round-entry/components/PictogramTile';
import { TokenIcon } from '@/features/round-entry/lines/components/TokenIcon';
import { lineLookOf } from '@/features/round-entry/lines/utils/lineIcons';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';

/** The line whose pictogram to draw, by its id. */
export interface LineIconProps {
  readonly id: string;
}

/** A line's pictogram on its colour, or the piece of the game it stands for. */
export function LineIcon({ id }: Readonly<LineIconProps>): React.JSX.Element {
  const th = useTheme();
  const look = lineLookOf(id);
  if ('token' in look) return <TokenIcon art={look.token} />;
  const { icon: Icon, color } = look;
  const swatch = playerColor(th, color);
  return (
    <PictogramTile fill={swatch.bg}>
      <Icon size={th.size.iconMd} color={swatch.fg} strokeWidth={th.stroke.bold} />
    </PictogramTile>
  );
}
