import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import type { ThemeId } from '@/theme/theme.types';
import { decorative } from '@/ui/decorative';
import { ScorifySymbol } from './ScorifySymbol';
import { THEME_EMBLEMS } from './themeEmblems';

/** Whose emblem to draw, whatever the current theme, and the box it is kept whole in. */
export interface ThemeMarkProps {
  readonly themeId: ThemeId;
  readonly widthPt: number;
  readonly heightPt: number;
}

/** A theme's emblem without the app's name, in its own colours, decorative. */
export function ThemeMark({ themeId, widthPt, heightPt }: Readonly<ThemeMarkProps>): React.JSX.Element {
  const emblem = THEME_EMBLEMS[themeId];
  if (emblem.kind === 'symbol') return <ScorifySymbol palette={emblem.palette} widthPt={widthPt} heightPt={heightPt} />;

  return (
    <View {...decorative} style={{ width: widthPt, height: heightPt }}>
      <Image source={emblem.image} contentFit="contain" style={StyleSheet.absoluteFill} />
    </View>
  );
}
