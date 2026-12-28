import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { CircleDot, Fuel, Siren, SteeringWheel } from 'lucide-react-native';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { useTheme } from '@/theme/ThemeProvider';

/** Which safety to draw, and the ink of the tile it sits on. */
export interface SafetyIconProps {
  readonly card: Safety;
  readonly color: string;
}

/** What each safety protects: fuel, a tire, the driver, and the way an emergency vehicle clears. */
const SAFETY_ICONS: Readonly<Record<Safety, LucideIcon>> = {
  extraTank: Fuel,
  punctureProof: CircleDot,
  drivingAce: SteeringWheel,
  rightOfWay: Siren,
};

/** A safety's icon in the tile's ink, decorative: the tile writes its name. */
export function SafetyIcon({ card, color }: Readonly<SafetyIconProps>): React.JSX.Element {
  const th = useTheme();
  const Icon = SAFETY_ICONS[card];

  return (
    <View aria-hidden>
      <Icon size={th.size.iconLg} color={color} strokeWidth={th.stroke.regular} />
    </View>
  );
}
