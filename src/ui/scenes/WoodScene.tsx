import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import { rng } from './rng';

interface WoodSceneProps {
  readonly widthPt: number;
  readonly heightPt: number;
  readonly seed: number;
}

/** A knot of the grain: where it sits and how big. */
interface Knot {
  readonly x: number;
  readonly y: number;
  readonly radiusPt: number;
}

/** Wood grain lines and a few knots over the whole parent. */
export function WoodScene({ widthPt, heightPt, seed }: Readonly<WoodSceneProps>): React.JSX.Element {
  const lines = grainLines(widthPt, heightPt, seed);
  const knots = knotsOf(widthPt, heightPt, seed);
  return (
    <Svg width={widthPt} height={heightPt} style={StyleSheet.absoluteFill}>
      <G stroke="#000000" strokeWidth={1} opacity={0.12} fill="none">
        {lines.map((d, i) => (
          <Path key={i} d={d} />
        ))}
      </G>
      {knots.map((k, i) => (
        <G key={i} opacity={0.18}>
          <Ellipse cx={k.x} cy={k.y} rx={k.radiusPt * 1.8} ry={k.radiusPt} fill="#000000" opacity={0.5} />
          <Ellipse cx={k.x} cy={k.y} rx={k.radiusPt * 2.8} ry={k.radiusPt * 1.6} stroke="#000000" fill="none" />
        </G>
      ))}
    </Svg>
  );
}

/** The grain: wavy lines across the width, a few points apart. */
function grainLines(widthPt: number, heightPt: number, seed: number): readonly string[] {
  const random = rng(seed * 23 + 11);
  const out: string[] = [];
  for (let y = 6; y < heightPt; y += 7 + random() * 9) {
    const amp = 2 + random() * 5;
    const phase = random() * Math.PI * 2;
    const pts: string[] = [];
    for (let x = 0; x <= widthPt; x += 12) pts.push(`${x},${(y + Math.sin(x / 55 + phase) * amp).toFixed(1)}`);
    out.push(`M${pts.join(' L')}`);
  }
  return out;
}

/** A knot every 60 000 square points, at least one. */
function knotsOf(widthPt: number, heightPt: number, seed: number): readonly Knot[] {
  const random = rng(seed * 29 + 3);
  return Array.from({ length: Math.max(1, Math.round((widthPt * heightPt) / 60000)) }, () => ({
    x: random() * widthPt,
    y: random() * heightPt,
    radiusPt: 5 + random() * 8,
  }));
}
