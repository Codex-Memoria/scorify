import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { useTheme } from '@/theme/ThemeProvider';

/** Which safety to draw, and the ink of the tile it sits on. */
export interface SafetyIconProps {
  readonly card: Safety;
  readonly color: string;
}

/** A safety's drawing in two layers of one size: the black as alpha, for the app to tint, and the red and blue parts as drawn. */
interface SafetyLayers {
  readonly tint: number;
  readonly accent: number;
}

/** Each safety's layers, as the asset ids Metro gives. */
const SAFETY_LAYERS: Readonly<Record<Safety, SafetyLayers>> = {
  // Every `require` stays a literal path so Metro bundles the file and serves the @2x or @3x copy the density needs.
  extraTank: { tint: require('@/assets/safeties/extra-tank-tint.png'), accent: require('@/assets/safeties/extra-tank-accent.png') },
  punctureProof: { tint: require('@/assets/safeties/puncture-proof-tint.png'), accent: require('@/assets/safeties/puncture-proof-accent.png') },
  drivingAce: { tint: require('@/assets/safeties/driving-ace-tint.png'), accent: require('@/assets/safeties/driving-ace-accent.png') },
  rightOfWay: { tint: require('@/assets/safeties/right-of-way-tint.png'), accent: require('@/assets/safeties/right-of-way-accent.png') },
};

/**
 * A safety's drawing, decorative: its black part tinted with the tile's ink, its red and blue parts as drawn on top,
 * centred in one box so every name starts at the same place.
 */
export function SafetyIcon({ card, color }: Readonly<SafetyIconProps>): React.JSX.Element {
  const th = useTheme();
  const { tint, accent } = SAFETY_LAYERS[card];

  return (
    <View aria-hidden style={{ width: th.size.iconXl, height: th.size.iconLg }}>
      <Image source={tint} tintColor={color} contentFit="contain" style={StyleSheet.absoluteFill} />
      <Image source={accent} contentFit="contain" style={StyleSheet.absoluteFill} />
    </View>
  );
}
