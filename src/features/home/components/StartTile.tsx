import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { Title } from '@/ui/typography/Title';
import { Tappable } from '@/ui/buttons/Tappable';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';

/** How a start tile is cut: square in a row of two, wide when they stack. */
export type TileShape = 'square' | 'wide';

/** One way to start, as a tile: what it says, how it is coloured, and where it leads. */
export interface StartTileProps {
  /** What a screen reader says: the action in full, where `title` breaks it over two lines. */
  readonly label: string;
  readonly title: string;
  readonly shape: TileShape;
  readonly fill: string;
  readonly ink: string;
  /** Makes the tile the place the guided tour points at. */
  readonly tourTarget: TourTargetProps;
  readonly onPress: () => void;
}

type TileTitleProps = Pick<StartTileProps, 'title' | 'shape' | 'ink'>;

/** The tiles are never shorter than this, room for a three-line title at the largest text size. */
const TILE_MIN_HEIGHT_PT = 160;

/** A wide tile is this share of its width tall, so both stacked tiles clear the tab bar at 360 × 740 dp (decision 0015). */
const WIDE_HEIGHT_SHARE = 0.55;

/** The frame's size rule per shape: a square shares a row, a wide tile takes the width of its column and drops `flex`, which would grow it. */
const SHAPE_FRAME = {
  square: { flex: 1, aspectRatio: 1 },
  wide: { aspectRatio: 1 / WIDE_HEIGHT_SHARE },
} as const;

/** A start tile: its frame, its edge where the theme needs one, and its title at the bottom. */
export function StartTile({ label, title, shape, fill, ink, tourTarget, onPress }: Readonly<StartTileProps>): React.JSX.Element {
  const th = useTheme();
  const edge = th.colors.startTileEdge;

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
      {edge ? <TileEdge color={edge} /> : null}
      <TileTitle title={title} shape={shape} ink={ink} />
    </Tappable>
  );
}

/** The outline that keeps a tile apart from the page, drawn inside its frame so it moves nothing the tile holds. */
function TileEdge({ color }: Readonly<{ color: string }>): React.JSX.Element {
  const th = useTheme();

  return (
    <View
      testID="tile-edge"
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderWidth: th.border.heavy, borderColor: color, borderRadius: th.radius.cardLarge }]}
    />
  );
}

/** The title between the tile's margins, on the lines it is written in, or on one in a wide tile; it shrinks rather than break a word. */
function TileTitle({ title, shape, ink }: Readonly<TileTitleProps>): React.JSX.Element {
  const th = useTheme();
  const text = shape === 'wide' ? title.replaceAll('\n', ' ') : title;

  return (
    <Title
      size="headline"
      leading="tight"
      color={ink}
      maxFontSizeMultiplier={BOXED_TEXT_SCALE}
      adjustsFontSizeToFit
      numberOfLines={text.split('\n').length}
      style={{ position: 'absolute', left: th.space.lg, right: th.space.lg, bottom: th.space.lg }}
    >
      {text}
    </Title>
  );
}
