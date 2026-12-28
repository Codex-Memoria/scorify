import React from 'react';
import { View } from 'react-native';
import { bonusText } from '@/features/round-entry/yams/utils/sheetCells';
import type { YamsPlayer } from '@/features/round-entry/yams/utils/yamsPlayer';
import { bringsBonus } from '@/features/round-entry/yams/utils/yamsPlayer';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The player whose upper section to sum. */
export interface YamsUpperSumProps {
  readonly player: YamsPlayer;
}

/** The upper section's subtotal and bonus, between the two halves of a player's sheet. */
export function YamsUpperSum({ player }: Readonly<YamsUpperSumProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const rows = [
    { label: tr.yams.subtotal, text: String(player.totals.upper) },
    { label: tr.yams.bonusRow, text: bonusText(tr, player) },
  ];
  return (
    <View style={[rowDivider(th, false), { paddingVertical: th.space.sm }]}>
      {rows.map(({ label, text }) => (
        <Row key={label} wrap align="center" justify="space-between" columnGap="md">
          <Body size="body" weight="bold">
            {label}
          </Body>
          <Score size="callout" style={{ marginLeft: 'auto' }}>
            {text}
          </Score>
        </Row>
      ))}
      {bringsBonus(player) ? (
        <Body size="small" weight="bold" color={th.colors.successText}>
          {tr.yams.bonusNow}
        </Body>
      ) : null}
    </View>
  );
}
