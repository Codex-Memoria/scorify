import React from 'react';
import { Card } from '@/ui/layout/Card';
import { ToggleRow } from '@/ui/forms/ToggleRow';

/** What a switch turns on, why, and its state. */
export interface ToggleCardProps {
  readonly title: string;
  readonly sub: string;
  readonly value: boolean;
  readonly onChange: (on: boolean) => void;
}

/** A card holding one setting turned on or off by a switch. */
export function ToggleCard({ title, sub, value, onChange }: Readonly<ToggleCardProps>): React.JSX.Element {
  return (
    <Card style={{ overflow: 'hidden' }}>
      <ToggleRow title={title} sub={sub} value={value} onChange={onChange} last />
    </Card>
  );
}
