import React, { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { rng } from './rng';
import { SceneLayer } from './SceneLayer';
import type { LayoutSize } from './useLayoutSize';

/** Where the stars are drawn from: `seed` varies the field from one place to another. */
interface StarfieldProps {
  readonly seed: number;
}

/** A star of the field: where it shines, its size and brightness, and how it twinkles. */
interface Star {
  readonly x: number;
  readonly y: number;
  readonly radiusPt: number;
  readonly opacity: number;
  readonly delayMs: number;
  readonly durationMs: number;
}

interface StarsProps extends StarfieldProps {
  readonly size: LayoutSize;
  readonly shouldTwinkle: boolean;
}

interface TwinklingStarProps {
  readonly x: number;
  readonly y: number;
  readonly radiusPt: number;
  readonly delayMs: number;
  readonly durationMs: number;
}

/** Stars drawn over the parent (which must be positioned); with `effects.twinkle`, part of them slowly glow in and out. */
export function Starfield({ seed }: Readonly<StarfieldProps>): React.JSX.Element {
  const shouldTwinkle = !!useTheme().effects?.twinkle;
  return <SceneLayer>{(size) => <Stars seed={seed} size={size} shouldTwinkle={shouldTwinkle} />}</SceneLayer>;
}

function Stars({ seed, size, shouldTwinkle }: Readonly<StarsProps>): React.JSX.Element {
  const { still, twinkling } = starsOf(seed, size, shouldTwinkle);
  return (
    <>
      <Svg width={size.widthPt} height={size.heightPt}>
        {still.map((s, i) => (
          <Circle key={i} cx={s.x} cy={s.y} r={s.radiusPt} fill="#FFFFFF" opacity={s.opacity} />
        ))}
      </Svg>
      {twinkling.map((s, i) => (
        <TwinklingStar key={i} x={s.x} y={s.y} radiusPt={Math.max(1, s.radiusPt)} delayMs={s.delayMs} durationMs={s.durationMs} />
      ))}
    </>
  );
}

/** The stars over an area, those that twinkle apart from those drawn once. */
function starsOf(
  seed: number,
  size: Readonly<LayoutSize>,
  shouldTwinkle: boolean
): { readonly still: readonly Star[]; readonly twinkling: readonly Star[] } {
  const random = rng(seed);
  const count = Math.round((size.widthPt * size.heightPt) / 2600);
  const stars: readonly Star[] = Array.from({ length: count }, () => ({
    x: random() * size.widthPt,
    y: random() * size.heightPt,
    radiusPt: random() < 0.9 ? 0.6 + random() * 0.6 : 1.3 + random() * 0.7,
    opacity: 0.35 + random() * 0.65,
    delayMs: Math.round(random() * 3000),
    durationMs: 900 + Math.round(random() * 1600),
  }));
  // Animating every star would be costly: about a third of them, at most 18 per area.
  const animated = shouldTwinkle ? stars.filter((_, i) => i % 3 === 0).slice(0, 18) : [];
  return { still: stars.filter((s) => !animated.includes(s)), twinkling: animated };
}

function TwinklingStar({ x, y, radiusPt, delayMs, durationMs }: Readonly<TwinklingStarProps>): React.JSX.Element {
  const opacity = useSharedValue(0.25);
  useEffect(() => {
    opacity.set(
      withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(1, { duration: durationMs, easing: Easing.inOut(Easing.quad) }),
            withTiming(0.25, { duration: durationMs, easing: Easing.inOut(Easing.quad) })
          ),
          -1
        )
      )
    );
  }, [opacity, delayMs, durationMs]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: 0.7 + opacity.value * 0.5 }] }));
  const diameterPt = radiusPt * 2;
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: x - radiusPt,
          top: y - radiusPt,
          width: diameterPt,
          height: diameterPt,
          borderRadius: radiusPt,
          backgroundColor: '#FFFFFF',
          boxShadow: `0 0 ${Math.round(radiusPt * 4)}px rgba(255,255,255,0.9)`,
        },
        style,
      ]}
    />
  );
}
