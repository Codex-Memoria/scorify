import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { decorative } from '@/ui/decorative';
import type { SymbolPalette } from './symbolGeometry';
import { SCORIFY_SYMBOL, symbolInk } from './symbolGeometry';

/** The box the symbol is drawn in, and its colours. */
export interface ScorifySymbolProps {
  readonly palette: SymbolPalette;
  readonly widthPt: number;
  readonly heightPt: number;
}

/** The Scorify symbol, three cards under a crown, decorative, kept whole in its box. */
export function ScorifySymbol({ palette, widthPt, heightPt }: Readonly<ScorifySymbolProps>): React.JSX.Element {
  const { viewBox, paths, circles } = SCORIFY_SYMBOL;

  return (
    <Svg width={widthPt} height={heightPt} viewBox={`0 0 ${viewBox.width} ${viewBox.height}`} {...decorative}>
      {paths.map(({ id, d, color }) => (
        <Path key={id} d={d} fill={symbolInk(palette, color)} />
      ))}
      {circles.map(({ id, cx, cy, r, color }) => (
        <Circle key={id} cx={cx} cy={cy} r={r} fill={symbolInk(palette, color)} />
      ))}
    </Svg>
  );
}
