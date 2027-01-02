import React from 'react';
import { View } from 'react-native';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import type { DoppelkopfSheetView } from '@/features/round-entry/doppelkopf/hooks/useDoppelkopfSheetScreen';
import { useT } from '@/i18n';
import { GridRows } from '@/ui/layout/GridRows';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** The players who hold cards, who sits out, and what picking one does. */
export type ReSideCardProps = Pick<DoppelkopfSheetView, 'players' | 'sitsOut' | 'toggleRe'>;

/** Who was on the Re side: the two queens of clubs, or the soloist alone. */
export function ReSideCard({ players, sitsOut, toggleRe }: Readonly<ReSideCardProps>): React.JSX.Element {
  const tr = useT();
  const perRow = useTextScale() === 'largest' ? 1 : 2;
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.doppelkopf.reSide}
      </Title>
      <Body size="footnote" muted>
        {tr.doppelkopf.reSideHint}
      </Body>
      {sitsOut === undefined ? null : (
        <Body size="footnote" muted>
          {sitsOut}
        </Body>
      )}
      <GridRows items={players} perRow={perRow} gap="sm">
        {({ id, name, isRe }) => (
          <View key={id} style={{ flex: 1 }}>
            <OptionSwitch label={name} isOn={isRe} onPress={() => toggleRe(id)} />
          </View>
        )}
      </GridRows>
    </FormCard>
  );
}
