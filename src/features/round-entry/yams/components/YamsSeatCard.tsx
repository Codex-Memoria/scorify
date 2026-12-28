import React from 'react';
import { View } from 'react-native';
import type { YamsBox } from '@/domain/game/types';
import { LOWER_BOXES, UPPER_BOXES } from '@/domain/rulesets/yams/yams';
import { SeatCardHeader } from '@/features/round-entry/components/SeatCardHeader';
import type { YamsBoxActions } from '@/features/round-entry/yams/components/YamsBoxLine';
import { YamsBoxLine } from '@/features/round-entry/yams/components/YamsBoxLine';
import { YamsUpperSum } from '@/features/round-entry/yams/components/YamsUpperSum';
import type { YamsPlayer } from '@/features/round-entry/yams/utils/yamsPlayer';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';

/** One player, the box open on their sheet, and what its controls do. */
export interface YamsSeatCardProps extends YamsBoxActions {
  readonly player: YamsPlayer;
  readonly openBox: YamsBox | undefined;
}

/** A player's page of the turn: who, their total, then their sheet box by box. */
export function YamsSeatCard({ player, openBox, ...actions }: Readonly<YamsSeatCardProps>): React.JSX.Element {
  const th = useTheme();
  const lineOf = (box: YamsBox): React.JSX.Element => <YamsBoxLine key={box} box={box} player={player} isOpen={openBox === box} {...actions} />;
  return (
    <Card style={{ paddingHorizontal: th.space.lg, paddingVertical: th.space.xs }}>
      <SeatCardHeader seat={player.seat} name={player.name} total={player.totals.total} />
      <View>{UPPER_BOXES.map(lineOf)}</View>
      <YamsUpperSum player={player} />
      <View>{LOWER_BOXES.map(lineOf)}</View>
    </Card>
  );
}
