import React from 'react';
import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { PictogramTile } from '@/features/round-entry/components/PictogramTile';
import { useTheme } from '@/theme/ThemeProvider';
import type { TokenArt } from '@/ui/icons/splendorTokens';

/** The drawing to set in the token. */
export interface TokenIconProps {
  readonly art: TokenArt;
}

/** The token's face under its drawing, the same in every theme as on a table. */
const FACE = '#F0E4D2';

/** How much of the token's colour shows round its face. */
const RIM_PT = 2.5;

/** The room left between the drawing and the rim. */
const MARGIN_PT = 2.5;

/** Widens each shape over the hairline that would show between two of them. */
const SEAM = 0.3;

/** A piece of the game as on a table: its drawing in colour on a light face, in a rim of its colour. */
export function TokenIcon({ art }: Readonly<TokenIconProps>): React.JSX.Element {
  const th = useTheme();
  const facePt = th.size.avatarSm - 2 * RIM_PT;
  const drawingPt = facePt - 2 * MARGIN_PT;
  return (
    <PictogramTile fill={art.rim}>
      <View
        style={{
          width: facePt,
          height: facePt,
          borderRadius: Math.max(0, th.radius.control - RIM_PT),
          backgroundColor: FACE,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Svg width={drawingPt} height={drawingPt} viewBox="0 0 24 24">
          {art.shapes.map(({ fill, d }) => (
            <Path key={fill} d={d} fill={fill} stroke={fill} strokeWidth={SEAM} />
          ))}
        </Svg>
      </View>
    </PictogramTile>
  );
}
