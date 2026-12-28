import React from 'react';
import { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { Matrix4 } from '@shopify/react-native-skia';
import type { Participant } from '@/domain/game/types';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import type { PlotPoint, SeatPoints } from '@/features/play/utils/chartGeometry';
import { lineYAt, unzoomedX, zoomedY } from '@/features/play/utils/chartGeometry';
import type { PlotBox } from '@/features/play/utils/chartZoom';

/** The seats whose lines end here, where their lines are drawn, and the zoom and plot edge they are read at. */
export interface LineEndsProps {
  readonly lines: readonly SeatPoints[];
  /** Each line's points on the canvas, in the order of `lines`, set once Victory has laid the plot out. */
  readonly drawn: SharedValue<readonly (readonly PlotPoint[])[]>;
  readonly zoom: SharedValue<Matrix4>;
  readonly plot: SharedValue<PlotBox>;
  /** The room between the plot's right edge and the avatars' centre. */
  readonly gapPt: number;
}

interface LineEndProps {
  readonly seat: Participant;
  readonly index: number;
  readonly sizePt: number;
  readonly drawn: LineEndsProps['drawn'];
  readonly zoom: LineEndsProps['zoom'];
  readonly plot: LineEndsProps['plot'];
}

/**
 * Each line's end, marked by its seat's avatar right of the plot, level with where the line leaves the plot
 * at the current zoom and pan; hidden while that point is above or below the plot. Avatars of close lines
 * overlap, the leader's on top (it is drawn last); zooming in sets them apart.
 */
export function LineEnds({ lines, drawn, zoom, plot, gapPt }: Readonly<LineEndsProps>): React.JSX.Element {
  const th = useTheme();
  const sizePt = th.size.avatarSm;
  // Only a picture: it takes no touch, and screen readers skip badges anyway (Avatar).
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: sizePt + gapPt }}>
      {lines.map(({ seat }, i) => (
        <LineEnd key={seat.id} seat={seat} index={i} sizePt={sizePt} drawn={drawn} zoom={zoom} plot={plot} />
      ))}
    </View>
  );
}

function LineEnd({ seat, index, sizePt, drawn, zoom, plot }: Readonly<LineEndProps>): React.JSX.Element {
  const placed = useAnimatedStyle(() => {
    const { right, top, bottom } = plot.get();
    const m = zoom.get();
    const lineY = lineYAt(drawn.get()[index] ?? [], unzoomedX(right, m));
    const y = lineY === undefined ? undefined : zoomedY(lineY, m);
    return y === undefined || y < top || y > bottom ? { opacity: 0 } : { opacity: 1, transform: [{ translateY: y - sizePt / 2 }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', right: 0, top: 0 }, placed]}>
      <ParticipantAvatar seat={seat} size={sizePt} />
    </Animated.View>
  );
}
