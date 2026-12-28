import React from 'react';
import type { Dart } from '@/domain/game/types';
import { BULL } from '@/domain/rulesets/darts/darts';
import { dartName } from '@/features/round-entry/darts/utils/dartLabels';
import { TOUCH_ONLY } from '@/features/round-entry/darts/utils/touchOnly';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** What a tap on a bull enters. */
export interface BullPickProps {
  readonly onDart: (dart: Dart) => void;
}

interface BullButtonProps extends BullPickProps {
  readonly dart: Dart;
  /** Above the other bull, at its own height, rather than sharing the width. */
  readonly stacked: boolean;
}

const BULLS: readonly Dart[] = [
  { sector: BULL, ring: 'single' },
  { sector: BULL, ring: 'double' },
];
/** Tall enough to stand for the zoom it replaces, the bull being too small to zoom on. */
const BULL_BUTTON_HEIGHT_PT = 96;

/** The outer bull and the bullseye side by side, in their board colours; one above the other with large text. */
export function BullPick({ onDart }: Readonly<BullPickProps>): React.JSX.Element {
  const stacked = useTextScale() !== 'regular';
  const Bulls = stacked ? Column : Row;
  return (
    <Bulls gap="sm" {...TOUCH_ONLY}>
      {BULLS.map((dart) => (
        <BullButton key={dart.ring} dart={dart} onDart={onDart} stacked={stacked} />
      ))}
    </Bulls>
  );
}

function BullButton({ dart, onDart, stacked }: Readonly<BullButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const board = th.colors.dartboard;
  // As on the board: the outer bull green, the bullseye red.
  const look = dart.ring === 'double' ? board.red : board.green;
  return (
    <Tappable
      testID={`bull-${dart.ring}`}
      onPress={() => onDart(dart)}
      accessibilityRole="button"
      style={{
        flex: stacked ? undefined : 1,
        minHeight: BULL_BUTTON_HEIGHT_PT,
        borderRadius: th.radius.card,
        alignItems: 'center',
        justifyContent: 'center',
        padding: th.space.sm,
        backgroundColor: look.bg,
      }}
    >
      <Body weight="bold" color={look.fg} style={{ textAlign: 'center' }}>
        {dartName(tr, dart)}
      </Body>
    </Tappable>
  );
}
