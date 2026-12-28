import React from 'react';
import { View } from 'react-native';
import { ThemeBackdrop } from '@/ui/ThemeBackdrop';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';
import { PODIUM_PLACES } from '@/features/play/utils/podiumPlaces';
import { PodiumRestList } from './PodiumRestList';
import { PodiumStage } from './PodiumStage';

/** The ranking that stands on the podium, first place first, each seat with its gap to the first. */
export interface PodiumStepsProps {
  readonly entries: readonly PodiumEntry[];
}

/** The live podium: the first three places on steps, the others listed below. */
export function PodiumSteps({ entries }: Readonly<PodiumStepsProps>): React.JSX.Element {
  const rest = entries.slice(PODIUM_PLACES);
  return (
    <View>
      <ThemeBackdrop seed={11} />
      <PodiumStage entries={entries} phase="live" />
      {rest.length > 0 ? <PodiumRestList entries={rest} /> : null}
    </View>
  );
}
