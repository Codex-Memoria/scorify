import React from 'react';
import { useT } from '@/i18n';
import { ToggleRow } from '@/ui/forms/ToggleRow';

/** Whether totals are floored at 0, and what switching it does. */
export interface FloorAtZeroToggleProps {
  readonly value: boolean;
  readonly onChange: (floored: boolean) => void;
}

/** Whether a total goes back to 0 rather than below it (Mille Sabords); one row of a settings card, the same in the editor and the quick game. */
export function FloorAtZeroToggle({ value, onChange }: Readonly<FloorAtZeroToggleProps>): React.JSX.Element {
  const tr = useT();
  return <ToggleRow title={tr.rules.floorAtZero} sub={tr.rules.floorAtZeroSub} value={value} onChange={onChange} />;
}
