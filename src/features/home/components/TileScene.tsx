import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { decorative } from '@/ui/decorative';

/** The scene of a start tile, and the room its title leaves it. */
export interface TileSceneProps {
  /** The asset `require` gives. */
  readonly source: number;
  /** Where the title starts, from the top of the tile; undefined until it has been laid out. */
  readonly titleTopPt: number | undefined;
  /** The fill left bare above the title. */
  readonly gapPt: number;
}

/**
 * A start tile's scene, decorative: as wide as the tile, from its top edge to a gap above the title, cropped by its
 * bottom. Nothing until the title is laid out, or when it leaves no room, so the title always reads on the plain fill.
 */
export function TileScene({ source, titleTopPt = 0, gapPt }: Readonly<TileSceneProps>): React.JSX.Element | null {
  const heightPt = titleTopPt - gapPt;
  if (heightPt <= 0) return null;

  return (
    <View {...decorative} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: heightPt }}>
      <Image source={source} contentFit="cover" contentPosition="top" style={{ flex: 1 }} />
    </View>
  );
}
