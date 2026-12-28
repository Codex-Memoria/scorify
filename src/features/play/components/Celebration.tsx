import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Polygon, RadialGradient, Stop } from 'react-native-svg';
import type { Confetto } from '@/features/play/utils/confetti';
import { confettiPieces } from '@/features/play/utils/confetti';
import { useTheme } from '@/theme/ThemeProvider';

/** Where the winners stand, so the light falls on each of them. */
export interface CelebrationProps {
  /** Across the screen, from 0 (left) to 1 (right). */
  readonly winnersAt: readonly number[];
}

interface GlowProps {
  readonly width: number;
  readonly winnersAt: readonly number[];
}

interface ConfettoPieceProps {
  readonly piece: Confetto;
  readonly width: number;
  readonly height: number;
}

interface LayerSize {
  readonly width: number;
  readonly height: number;
}

// A beam fading out, a gold halo behind the winner, and paper-slow confetti that stay behind the text, never white,
// at 0.45 opacity but for each glint.
const CONFETTI_COUNT = 18;
const CONFETTO_OPACITY = 0.45;
const BEAM = { alpha: 0.16, topPt: -40, lengthPt: 560, widthPt: 260 } as const;
const HALO = { alpha: 0.28, topPt: 150, diameterPt: 320, fadeAt: '65%' } as const;
/** A confetto starts above the layer and leaves under it, so it never pops in or out on screen. */
const CONFETTO_MARGIN_PT = 20;
const SWAY_DEG = 40;
// A turn on itself: full face and full opacity at its ends, the glint, then
// dimmed and turning edge on at the middle. The same turn, as fractions of it, for the opacity and the flip.
const GLINT_TURN = [0, 0.06, 0.94, 1];
const TUMBLE_TURN = [0, 0.06, 0.5, 0.94, 1];
const EDGE_ON_SCALE = 0.15;

/** The end screen's celebration behind its content: a beam and a halo on each winner, and falling confetti. */
export function Celebration({ winnersAt }: Readonly<CelebrationProps>): React.JSX.Element {
  const th = useTheme();
  const [size, setSize] = useState<LayerSize>({ width: 0, height: 0 });
  const pieces = confettiPieces(CONFETTI_COUNT, [th.colors.stage.highlight, ...th.colors.players.map((p) => p.bg)]);
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={StyleSheet.absoluteFill}
      testID="celebration"
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      {size.width > 0 ? <Glow width={size.width} winnersAt={winnersAt} /> : null}
      {size.height > 0 ? pieces.map((piece, i) => <ConfettoPiece key={i} piece={piece} width={size.width} height={size.height} />) : null}
    </View>
  );
}

/** A beam from the top of the screen down to each winner, fading as it goes, and a halo behind them. */
function Glow({ width, winnersAt }: Readonly<GlowProps>): React.JSX.Element {
  const th = useTheme();
  const gold = th.colors.stage.highlight;
  const beamEnd = BEAM.topPt + BEAM.lengthPt;
  return (
    <Svg width={width} height={beamEnd} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={gold} stopOpacity={BEAM.alpha} />
          <Stop offset="1" stopColor={gold} stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={gold} stopOpacity={HALO.alpha} />
          <Stop offset={HALO.fadeAt} stopColor={gold} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {winnersAt.map((at) => {
        const x = width * at;
        return (
          <React.Fragment key={at}>
            <Polygon points={`${x},${BEAM.topPt} ${x - BEAM.widthPt / 2},${beamEnd} ${x + BEAM.widthPt / 2},${beamEnd}`} fill="url(#beam)" />
            <Circle cx={x} cy={HALO.topPt + HALO.diameterPt / 2} r={HALO.diameterPt / 2} fill="url(#halo)" />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

/**
 * One confetto falling, swaying and turning on itself for ever, glinting once a turn where it faces
 * the viewer; it rests in place, flat and dim, when the phone asks for reduced motion.
 */
function ConfettoPiece({ piece, width, height }: Readonly<ConfettoPieceProps>): React.JSX.Element {
  const reduceMotion = useReducedMotion();
  const fall = useLaps(piece.fallMs, piece.offsetMs, reduceMotion);
  const tumble = useLaps(piece.tumbleMs, piece.tumbleOffsetMs, reduceMotion);
  const sway = useSharedValue(0.5);
  useEffect(() => {
    if (reduceMotion) return undefined;
    sway.set(withRepeat(withTiming(1, { duration: piece.swayMs, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(sway);
  }, [reduceMotion, piece, sway]);
  const style = useAnimatedStyle(() => ({
    opacity: reduceMotion ? CONFETTO_OPACITY : interpolate(tumble.value, GLINT_TURN, [1, CONFETTO_OPACITY, CONFETTO_OPACITY, 1]),
    transform: [
      { translateY: reduceMotion ? piece.restY * height : -CONFETTO_MARGIN_PT + fall.value * (height + 2 * CONFETTO_MARGIN_PT) },
      { rotate: `${(sway.value * 2 - 1) * SWAY_DEG}deg` },
      { scaleY: reduceMotion ? 1 : interpolate(tumble.value, TUMBLE_TURN, [1, 1, EDGE_ON_SCALE, 1, 1]) },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: piece.x * width,
          width: piece.widthPt,
          height: piece.heightPt,
          borderRadius: piece.heightPt / 2,
          backgroundColor: piece.color,
        },
        style,
      ]}
    />
  );
}

/** A value from 0 to 1 that starts `offsetMs` into a lap of `lapMs` and laps for ever; it stays put when the phone asks for reduced motion. */
function useLaps(lapMs: number, offsetMs: number, reduceMotion: boolean): SharedValue<number> {
  const laps = useSharedValue(offsetMs / lapMs);
  useEffect(() => {
    if (reduceMotion) return undefined;
    const lap = withTiming(1, { duration: lapMs, easing: Easing.linear });
    // The first lap starts where the offset put it; the next ones from the top.
    laps.set(
      withSequence(
        withTiming(1, { duration: lapMs - offsetMs, easing: Easing.linear }),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), lap), -1)
      )
    );
    return () => cancelAnimation(laps);
  }, [reduceMotion, lapMs, offsetMs, laps]);
  return laps;
}
