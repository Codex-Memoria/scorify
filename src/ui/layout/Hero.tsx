import React from 'react';
import type { ViewStyle, StyleProp } from 'react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { ThemeBackdrop } from '@/ui/ThemeBackdrop';
import { useStatusBarHeight } from './useStatusBarHeight';

/** A header band's content and its padding, in steps of the theme's scale. */
export interface HeroProps {
  readonly children: React.ReactNode;
  /** Below the status bar; a band that opens on a HeroNav takes `sm`, its 48 pt buttons adding the rest. */
  readonly paddingTop?: SpaceToken;
  /** Under the content; `none` where the band runs on into the podium's stage. */
  readonly paddingBottom?: SpaceToken | 'none';
  /** How far the content under the band rides up over its bottom, which the band leaves free. */
  readonly overlapPt?: number;
  readonly style?: StyleProp<ViewStyle>;
}

/** Dark header band used at the top of most screens. */
export function Hero({ children, paddingTop = 'xl', paddingBottom = 'xl', overlapPt = 0, style }: Readonly<HeroProps>): React.JSX.Element {
  const th = useTheme();
  const statusBarHeight = useStatusBarHeight();
  const topPt = th.space[paddingTop];
  const bottomPt = (paddingBottom === 'none' ? 0 : th.space[paddingBottom]) + overlapPt;
  return (
    <View
      style={[
        {
          backgroundColor: th.colors.hero,
          paddingTop: statusBarHeight + topPt,
          paddingBottom: bottomPt,
          paddingHorizontal: th.space.xl,
        },
        th.effects && { overflow: 'hidden' },
        style,
      ]}
    >
      <ThemeBackdrop seed={topPt + bottomPt} />
      {children}
    </View>
  );
}
