import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';

/** A seat's place on an end-of-game sheet, filled for the first. */
export interface RankPillProps {
  readonly label: string;
  readonly isFirst: boolean;
}

/** The pill naming a seat's place, or what it waits for. */
export function RankPill({ label, isFirst }: Readonly<RankPillProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      style={{
        paddingVertical: th.space.xs,
        paddingHorizontal: th.space.md,
        borderRadius: th.radius.pill,
        backgroundColor: isFirst ? th.colors.selected.bg : th.colors.surface,
      }}
    >
      <Body size="small" weight="bold" color={isFirst ? th.colors.selected.fg : th.colors.text}>
        {label}
      </Body>
    </View>
  );
}
