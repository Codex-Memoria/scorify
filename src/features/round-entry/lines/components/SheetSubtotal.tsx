import React from 'react';
import { View } from 'react-native';
import { BESIDE_BOX_WIDTH_PT } from '@/features/round-entry/lines/utils/zoneBoxes';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** What a block adds up to, null until a box of it is filled. */
export interface SheetSubtotalProps {
  readonly block: string;
  readonly total: number | null;
  /** Set under the last box of the lines above, rather than at the end of the row. */
  readonly isUnderBoxes: boolean;
}

/** A block's name and subtotal under a rule, as on paper; a dash until it has one. */
export function SheetSubtotal({ block, total, isUnderBoxes }: Readonly<SheetSubtotalProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const text = total === null ? '–' : tr.format.score(total);
  return (
    <View
      accessible
      accessibilityLabel={tr.common.labelled(tr.finalScore.subtotalOf(block), text)}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: th.space.sm,
        borderTopWidth: th.border.thick,
        borderTopColor: th.colors.text,
        paddingTop: th.space.xs,
        paddingHorizontal: th.space.xs,
      }}
    >
      <Body size="small">{block}</Body>
      <Title size="titleMedium" style={{ marginLeft: 'auto', ...(isUnderBoxes && { minWidth: BESIDE_BOX_WIDTH_PT, textAlign: 'center' }) }}>
        {text}
      </Title>
    </View>
  );
}
