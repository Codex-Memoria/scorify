import React, { useRef } from 'react';
import { View } from 'react-native';
import type { YamsBox, YamsEntry } from '@/domain/game/types';
import { boxValues } from '@/domain/rulesets/yams/yams';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Column } from '@/ui/layout/Column';
import { GridRows } from '@/ui/layout/GridRows';
import { useScrollIntoView } from '@/ui/layout/ScrollIntoViewProvider';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The open box, this turn's entry, and what its controls do. */
export interface YamsValuesProps {
  readonly box: YamsBox;
  readonly entry: YamsEntry | undefined;
  readonly onPoints: (points: number) => void;
  readonly onToggleCross: () => void;
}

interface ValueButtonProps {
  readonly value: number;
  readonly box: string;
  readonly isPicked: boolean;
  readonly onPress: () => void;
}

interface CrossButtonProps {
  readonly isCrossed: boolean;
  readonly onPress: () => void;
}

/** Values to a row: six keep a touch target each on a 360 dp phone. */
const VALUES_PER_ROW = 6;

/** The values the open box can hold and its cross, brought into sight where they appear. */
export function YamsValues({ box, entry, onPoints, onToggleCross }: Readonly<YamsValuesProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const scrollIntoView = useScrollIntoView();
  const block = useRef<React.ComponentRef<typeof View>>(null);
  const name = tr.yams.boxes[box];
  const picked = entry?.box === box ? entry.points : null;
  const values = boxValues(box).filter((value) => value > 0);
  return (
    <View
      ref={block}
      collapsable={false}
      // A frame after the layout: Android clamps a scroll to the content's height, which grows only then.
      onLayout={() =>
        requestAnimationFrame(() => {
          if (block.current) void scrollIntoView?.(block.current);
        })
      }
      style={{ gap: th.space.sm, paddingBottom: th.space.sm }}
    >
      <Column accessibilityRole="radiogroup" accessibilityLabel={tr.yams.valuesLabel(name)} gap="xs">
        <GridRows items={values} perRow={Math.min(values.length, VALUES_PER_ROW)} gap="xs">
          {(value) => <ValueButton key={value} value={value} box={name} isPicked={picked === value} onPress={() => onPoints(value)} />}
        </GridRows>
      </Column>
      <CrossButton isCrossed={picked === 0} onPress={onToggleCross} />
    </View>
  );
}

function ValueButton({ value, box, isPicked, onPress }: Readonly<ValueButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = optionFrame(th, isPicked);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={tr.yams.pointsFor(value, box)}
      accessibilityState={{ checked: isPicked }}
      style={{
        flex: 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Score size="lead" bold={isPicked} color={look.ink}>
        {String(value)}
      </Score>
    </Pressable>
  );
}

function CrossButton({ isCrossed, onPress }: Readonly<CrossButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = optionFrame(th, isCrossed);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="togglebutton"
      accessibilityState={{ checked: isCrossed }}
      style={{
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Body size="body" weight="bold" color={look.ink}>
        {isCrossed ? tr.yams.uncross : tr.yams.cross}
      </Body>
    </Pressable>
  );
}
