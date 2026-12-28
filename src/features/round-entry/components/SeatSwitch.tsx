import React from 'react';
import { SeatMenu } from '@/features/round-entry/components/SeatMenu';
import type { SeatTabsProps } from '@/features/round-entry/components/SeatTabs';
import { SeatTabs } from '@/features/round-entry/components/SeatTabs';
import { useTextScale } from '@/ui/layout/useTextScale';

/** How a sheet filled seat by seat changes seat: a tab per seat, or a list under the largest text (decision 0014). */
export function SeatSwitch({ refused, ...seats }: Readonly<SeatTabsProps>): React.JSX.Element {
  return useTextScale() === 'largest' ? <SeatMenu {...seats} /> : <SeatTabs {...seats} refused={refused} />;
}
