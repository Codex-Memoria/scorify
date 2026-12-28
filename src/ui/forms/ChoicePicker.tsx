import React from 'react';
import { ChoiceMenu } from '@/ui/forms/ChoiceMenu';
import type { SegmentedProps } from '@/ui/forms/Segmented';
import { Segmented } from '@/ui/forms/Segmented';
import { useTextScale } from '@/ui/layout/useTextScale';

/**
 * Exclusive options that stay side by side until the largest text tier (decision 0014), then one full-width
 * menu, « Vue : Podium ▾ », opening them stacked in a bottom sheet: three segments cannot hold their words at ×2.
 */
export function ChoicePicker<T extends string>(props: Readonly<SegmentedProps<T>>): React.JSX.Element {
  const scale = useTextScale();
  if (scale !== 'largest') return <Segmented {...props} />;
  return <ChoiceMenu {...props} />;
}
