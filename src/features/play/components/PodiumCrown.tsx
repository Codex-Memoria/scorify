import React from 'react';
import { Crown } from 'lucide-react-native';
import type { PerPlace, Place } from '@/features/play/utils/podiumPlaces';
import { medalOf } from '@/features/play/utils/podiumPlaces';
import { useTheme } from '@/theme/ThemeProvider';

/** The place a crown sits on a step: gold for the first, silver for the second, bronze for the third. */
export interface PodiumCrownProps {
  readonly place: Place;
}

/** The first place's crown is the largest, as its avatar is. */
const CROWN_SIZES: PerPlace<'iconXl' | 'iconLg'> = ['iconXl', 'iconLg', 'iconLg'];

/** A filled crown in its place's metal over the step's seat; it repeats the place, which the step already says. */
export function PodiumCrown({ place }: Readonly<PodiumCrownProps>): React.JSX.Element {
  const th = useTheme();
  const metal = medalOf(th.colors.stage, place);
  return <Crown aria-hidden size={th.size[CROWN_SIZES[place]]} color={metal} fill={metal} strokeWidth={th.stroke.regular} />;
}
