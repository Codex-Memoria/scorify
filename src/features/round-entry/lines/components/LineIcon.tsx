import React from 'react';
import { View } from 'react-native';
import { G, Path, Svg } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import type { PieceArt } from '@/ui/icons/pieces/piece';

/** The piece to draw. */
export interface LineIconProps {
  readonly piece: PieceArt;
}

/** The piece of the game a line stands for, in its own colours in every theme; hidden from screen readers, as the line's name beside it says the same. */
export function LineIcon({ piece }: Readonly<LineIconProps>): React.JSX.Element {
  const sizePt = useTheme().size.avatarSm;
  return (
    <View aria-hidden>
      <Svg width={sizePt} height={sizePt} viewBox="0 0 32 32">
        <G strokeLinecap="round" strokeLinejoin="round">
          {piece.shapes.map(({ color, d, lineWidth }) => {
            // An outline comes twice where it is edged: once in each colour.
            const key = `${color}${d}`;
            return lineWidth === undefined ? (
              <Path key={key} d={d} fill={color} />
            ) : (
              <Path key={key} d={d} fill="none" stroke={color} strokeWidth={lineWidth} />
            );
          })}
        </G>
      </Svg>
    </View>
  );
}
