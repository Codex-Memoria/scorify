import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TileScene } from '@/features/home/components/TileScene';
import { useTheme } from '@/theme/ThemeProvider';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { glyphRoomPt } from '@/ui/typography/glyphRoom';
import { pointsOf } from '@/ui/typography/textSize';
import { Title } from '@/ui/typography/Title';
import { Tappable } from '@/ui/buttons/Tappable';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';

/** How a start tile is cut: square in a row of two, wide when they stack. */
export type TileShape = 'square' | 'wide';

/** One way to start, as a tile: what it says, how it is coloured and drawn, and where it leads. */
export interface StartTileProps {
  /** What a screen reader says: the action in full, where `title` breaks it over two lines. */
  readonly label: string;
  readonly title: string;
  readonly shape: TileShape;
  readonly fill: string;
  readonly ink: string;
  /** The theme's scene above the title, the asset `require` gives. */
  readonly scene: number;
  /** Makes the tile the place the guided tour points at. */
  readonly tourTarget: TourTargetProps;
  readonly onPress: () => void;
}

interface TileTitleProps extends Pick<StartTileProps, 'title' | 'shape' | 'ink'> {
  /** Called with where the title's text starts, from the top of the tile, each time it is laid out. */
  readonly onTopChange: (topPt: number) => void;
}

type TileEdgeProps = Pick<StartTileProps, 'fill'>;

/** The tile title's size and leading, which also set the room its glyphs take past its text. */
const TITLE_SIZE = 'headline';
const TITLE_LEADING = 'tight';

/** The tiles are never shorter than this, room for a three-line title at the largest text size. */
const TILE_MIN_HEIGHT_PT = 160;

/** A wide tile is this share of its width tall, so both stacked tiles clear the tab bar at 360 × 740 dp (decision 0015). */
const WIDE_HEIGHT_SHARE = 0.55;

/** The frame's size rule per shape: a square shares a row, a wide tile takes the width of its column and drops `flex`, which would grow it. */
const SHAPE_FRAME = {
  square: { flex: 1, aspectRatio: 1 },
  wide: { aspectRatio: 1 / WIDE_HEIGHT_SHARE },
} as const;

/** A start tile: its frame, the theme's scene, its edge, and its title on the fill at the bottom. */
export function StartTile({ label, title, shape, fill, ink, scene, tourTarget, onPress }: Readonly<StartTileProps>): React.JSX.Element {
  const th = useTheme();
  const [titleTopPt, setTitleTopPt] = useState<number>();

  return (
    <Tappable
      {...tourTarget}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        ...SHAPE_FRAME[shape],
        minHeight: TILE_MIN_HEIGHT_PT,
        // Bold corners, as on the card of the game in progress.
        borderRadius: th.radius.cardLarge,
        overflow: 'hidden',
        boxShadow: th.shadow.raised,
        backgroundColor: fill,
      }}
    >
      <TileScene source={scene} titleTopPt={titleTopPt} gapPt={th.space.sm} />
      <TileEdge fill={fill} />
      <TileTitle title={title} shape={shape} ink={ink} onTopChange={setTitleTopPt} />
    </Tappable>
  );
}

/**
 * The outline that keeps a tile apart from the page: the theme's edge where a fill blends into the page, else a finer
 * one in the tile's own fill, as the scene may blend where the fill does not. Drawn inside the frame, it moves nothing.
 */
function TileEdge({ fill }: Readonly<TileEdgeProps>): React.JSX.Element {
  const th = useTheme();
  const edge = th.colors.startTileEdge;
  const line = edge === undefined ? { borderWidth: th.border.regular, borderColor: fill } : { borderWidth: th.border.heavy, borderColor: edge };

  return <View testID="tile-edge" pointerEvents="none" style={[StyleSheet.absoluteFill, line, { borderRadius: th.radius.cardLarge }]} />;
}

/**
 * The title between the tile's margins, on the lines it is written in, or on one in a wide tile; it shrinks rather than
 * break a word. The margin under it is the gap the scene leaves above it, so it sits centred on the fill.
 */
function TileTitle({ title, shape, ink, onTopChange }: Readonly<TileTitleProps>): React.JSX.Element {
  const th = useTheme();
  const text = shape === 'wide' ? title.replaceAll('\n', ' ') : title;
  // The title's box reaches past its text by the room its glyphs draw into.
  const roomPt = glyphRoomPt(pointsOf(th, TITLE_SIZE), TITLE_LEADING);

  return (
    <Title
      size={TITLE_SIZE}
      leading={TITLE_LEADING}
      color={ink}
      maxFontSizeMultiplier={BOXED_TEXT_SCALE}
      adjustsFontSizeToFit
      numberOfLines={text.split('\n').length}
      onLayout={(event) => onTopChange(event.nativeEvent.layout.y + roomPt)}
      style={{ position: 'absolute', left: th.space.lg, right: th.space.lg, bottom: th.space.sm }}
    >
      {text}
    </Title>
  );
}
