import React from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** What the seat's boxes add up to, null until one is filled. */
export interface SheetTotalProps {
  readonly total: number | null;
  /** The seat, where no header of the card names it. */
  readonly seatName: string | undefined;
}

/** The seat's total, the last line of the sheet. */
export function SheetTotal({ total, seatName }: Readonly<SheetTotalProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const label = seatName === undefined ? tr.finalScore.total : tr.finalScore.seatTotalLabel(seatName);
  const text = total === null ? '–' : tr.format.score(total);
  return (
    <View
      accessible
      accessibilityLabel={tr.common.labelled(label, text)}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: th.space.md,
        paddingVertical: th.space.sm,
        paddingHorizontal: th.space.lg,
        borderRadius: th.radius.control,
        backgroundColor: th.colors.hero,
      }}
    >
      <Body size="lead" color={th.colors.onHero}>
        {label}
      </Body>
      {/* At the right still once a long name sends it to a line of its own. */}
      <Title size="headline" color={th.colors.onHero} style={{ marginLeft: 'auto' }}>
        {text}
      </Title>
    </View>
  );
}
