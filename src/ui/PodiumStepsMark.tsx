import React from 'react';
import { View } from 'react-native';
import { decorative } from '@/ui/decorative';

/** What the mark is drawn with: its size and the colours of its first step and of the other two. */
export interface PodiumStepsMarkProps {
  /** The height of the first step; the other steps follow its proportions. */
  readonly heightPt: number;
  readonly ink: string;
  readonly accent: string;
}

/** The steps for a first one 24 pt tall: second, first and third place, the third one faded. */
const PODIUM_STEP = { widthPt: 8.5, gapPt: 2.25, radiusPt: 1.5, secondPt: 15, firstPt: 24, thirdPt: 10, thirdOpacity: 0.55 } as const;

/** Three podium steps, the app's mark. */
export function PodiumStepsMark({ heightPt, ink, accent }: Readonly<PodiumStepsMarkProps>): React.JSX.Element {
  const k = heightPt / PODIUM_STEP.firstPt;
  const step = { width: PODIUM_STEP.widthPt * k, borderRadius: PODIUM_STEP.radiusPt * k };

  return (
    <View {...decorative} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: PODIUM_STEP.gapPt * k, height: heightPt }}>
      <View style={[step, { height: PODIUM_STEP.secondPt * k, backgroundColor: accent }]} />
      <View style={[step, { height: heightPt, backgroundColor: ink }]} />
      <View style={[step, { height: PODIUM_STEP.thirdPt * k, backgroundColor: accent, opacity: PODIUM_STEP.thirdOpacity }]} />
    </View>
  );
}
