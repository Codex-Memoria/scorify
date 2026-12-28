import React from 'react';
import type { YamsBox } from '@/domain/game/types';
import { dieFaceOf } from '@/domain/rulesets/yams/yams';
import { PictogramTile } from '@/features/round-entry/components/PictogramTile';
import { YamsDie } from '@/features/round-entry/yams/components/YamsDie';
import { LOWER_BOX_ICONS } from '@/features/round-entry/yams/utils/boxIcons';
import { useTheme } from '@/theme/ThemeProvider';

/** The box whose pictogram to draw. */
export interface YamsBoxTileProps {
  readonly box: YamsBox;
}

/** A box's pictogram: the die of an upper box, a drawing for a lower one. */
export function YamsBoxTile({ box }: Readonly<YamsBoxTileProps>): React.JSX.Element {
  const th = useTheme();
  const face = dieFaceOf(box);
  const Icon = LOWER_BOX_ICONS[box];
  return (
    <PictogramTile fill={th.colors.surfaceAlt}>
      {face === undefined ? null : <YamsDie face={face} />}
      {Icon ? <Icon size={th.size.iconMd} color={th.colors.text} strokeWidth={th.stroke.bold} /> : null}
    </PictogramTile>
  );
}
