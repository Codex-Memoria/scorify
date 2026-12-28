import React from 'react';
import type { Counting } from '@/domain/game/counting';
import { useT } from '@/i18n';
import { Segmented } from '@/ui/forms/Segmented';

/** How the game is counted, as chosen, and what choosing another does. */
export interface CountingSegmentedProps {
  readonly value: Counting;
  readonly onChange: (value: Counting) => void;
}

/** The ways to count a game, each with what it means, shared by the quick game and the game editor: points, wins, the finish order, or point by point. */
export function CountingSegmented({ value, onChange }: Readonly<CountingSegmentedProps>): React.JSX.Element {
  const tr = useT();
  const { rules } = tr;
  return (
    <Segmented<Counting>
      label={rules.countingTitle}
      options={[
        { value: 'points', label: rules.countingPoints, hint: rules.countingPointsHint },
        { value: 'wins', label: rules.countingWins, hint: rules.countingWinsHint },
        { value: 'finishOrder', label: rules.countingFinishOrder, hint: rules.countingFinishOrderHint },
        { value: 'perPoint', label: rules.countingPerPoint, hint: rules.countingPerPointHint },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}
