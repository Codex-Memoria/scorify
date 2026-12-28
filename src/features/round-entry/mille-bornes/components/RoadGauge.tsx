import React from 'react';
import { View } from 'react-native';
import { Car } from 'lucide-react-native';
import { RACE_KM } from '@/domain/rulesets/mille-bornes/milleBornes';
import { useTheme } from '@/theme/ThemeProvider';
import { blend } from '@/theme/color';
import { playerColor } from '@/theme/themes';

/** The distance a side covered, and its colour for the car. */
export interface RoadGaugeProps {
  readonly km: number;
  readonly color: number;
}

/** The road drawn as a bar, and the car riding it a point under its top edge. */
const ROAD = { height: 22, carSize: 24, carTop: 1 } as const;

/** How much of the primary colour fills the road covered: half-way to it, so the car stands out. */
const ROAD_FILL_TINT = 0.55;

/** The side's distance as a road filled up to 1000 km, a car in the side's colour at its end. */
export function RoadGauge({ km, color }: Readonly<RoadGaugeProps>): React.JSX.Element {
  const th = useTheme();
  const share = `${(km / RACE_KM) * 100}%` as const;
  return (
    <View aria-hidden style={{ height: ROAD.height, borderRadius: th.radius.pill, overflow: 'hidden', backgroundColor: th.colors.track }}>
      <View style={{ width: share, height: '100%', backgroundColor: blend(th.colors.surface, th.colors.primary, ROAD_FILL_TINT) }} />
      {/* The car's nose sits at the distance covered, so it slides back by its share of its own length. */}
      <View style={{ position: 'absolute', top: ROAD.carTop, left: share, marginLeft: -(km / RACE_KM) * ROAD.carSize }}>
        <Car size={ROAD.carSize} color={playerColor(th, color).bg} strokeWidth={th.stroke.bold} />
      </View>
    </View>
  );
}
