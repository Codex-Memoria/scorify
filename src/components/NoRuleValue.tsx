import React from 'react';
import type { TextSize } from '@/theme/scale';
import { Body } from '@/ui/typography/Body';

/** What the missing value is called when read aloud, and its text size. */
export interface NoRuleValueProps {
  readonly label: string;
  readonly size: TextSize;
}

/** A dash where a rule has no value, read aloud as what it stands for. */
export function NoRuleValue({ label, size }: Readonly<NoRuleValueProps>): React.JSX.Element {
  return (
    <Body size={size} muted accessibilityLabel={label}>
      –
    </Body>
  );
}
