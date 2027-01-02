import React from 'react';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import type { SkatSheetView } from '@/features/round-entry/skat/hooks/useSkatSheetScreen';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** The players who can play alone, who sits out, and the deal the choice changes. */
export type DeclarerCardProps = Pick<SkatSheetView, 'players' | 'sitsOut' | 'deal' | 'change'>;

/** Who played alone, among those who hold cards this deal. */
export function DeclarerCard({ players, sitsOut, deal, change }: Readonly<DeclarerCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.skat.declarer}
      </Title>
      {sitsOut === undefined ? null : (
        <Body size="footnote" muted>
          {sitsOut}
        </Body>
      )}
      <RowChoices
        label={tr.skat.declarer}
        choices={players.map(({ id, name }) => ({ value: id, label: name }))}
        value={deal.declarerId}
        onChange={(declarerId) => change({ declarerId })}
      />
    </FormCard>
  );
}
