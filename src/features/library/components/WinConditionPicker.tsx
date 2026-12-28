import React from 'react';
import type { WinCondition } from '@/domain/game/types';
import { useT } from '@/i18n';
import { Segmented } from '@/ui/forms/Segmented';

/** The win condition chosen, and what choosing another does. */
export interface WinConditionPickerProps {
  readonly value: WinCondition;
  readonly onChange: (value: WinCondition) => void;
}

/** Whether the highest or the lowest score wins, as two segments. */
export function WinConditionPicker({ value, onChange }: Readonly<WinConditionPickerProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Segmented<WinCondition>
      label={tr.template.winCondition}
      options={[
        { value: 'highest', label: tr.rules.highestOption },
        { value: 'lowest', label: tr.rules.lowestOption },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}
