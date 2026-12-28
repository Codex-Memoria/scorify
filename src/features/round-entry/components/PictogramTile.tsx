import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** The tile's fill, and the pictogram drawn on it. */
export interface PictogramTileProps {
  readonly fill: string;
  /** Its side, that of a row by default. */
  readonly sizePt?: number;
  readonly children: React.ReactNode;
}

/** The square a row's pictogram sits on; hidden from screen readers, as the row's name beside it says the same. */
export function PictogramTile({ fill, sizePt, children }: Readonly<PictogramTileProps>): React.JSX.Element {
  const th = useTheme();
  const sidePt = sizePt ?? th.size.avatarSm;
  return (
    <View
      aria-hidden
      style={{
        width: sidePt,
        height: sidePt,
        borderRadius: th.radius.control,
        backgroundColor: fill,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}
