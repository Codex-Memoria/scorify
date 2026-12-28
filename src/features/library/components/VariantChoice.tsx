import React from 'react';
import type { SegmentedOption } from '@/ui/forms/Segmented';
import { Segmented } from '@/ui/forms/Segmented';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';

/** A variant's question, its answers and the one chosen. */
export interface VariantChoiceProps<T extends string> {
  readonly label: string;
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
}

/** A variant answered by one of a few options, its question above them. */
export function VariantChoice<T extends string>({ label, options, value, onChange }: Readonly<VariantChoiceProps<T>>): React.JSX.Element {
  return (
    <Column gap="sm">
      <Body size="body" weight="medium">
        {label}
      </Body>
      <Segmented<T> label={label} options={options} value={value} onChange={onChange} />
    </Column>
  );
}
