import React from 'react';
import { View } from 'react-native';
import { scoreInk } from '@/features/play/utils/scoreInk';
import { useTheme } from '@/theme/ThemeProvider';
import { Score } from '@/ui/typography/Score';

/** A seat's total, and whether it is the high score. */
export interface TotalFigureProps {
  readonly total: number;
  readonly isLeader: boolean;
}

/** A total, which grows with the text size. The high score, ties included, sits in a tinted pill and a bold figure; red stays for negative scores only. */
export function TotalFigure({ total, isLeader }: Readonly<TotalFigureProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        // The same padding for every total, so the figures' right edges line up; only the high score's pill shows it.
        paddingHorizontal: th.space.sm,
        paddingVertical: th.space.xxs,
        borderRadius: th.radius.pill,
        backgroundColor: isLeader ? th.colors.primarySoft : 'transparent',
      }}
    >
      <Score value={total} size="figure" bold={isLeader} color={scoreInk(th, total)} />
    </View>
  );
}
