import React from 'react';
import type { AccessibilityActionEvent } from 'react-native';
import type { Dart } from '@/domain/game/types';
import { BULL, MISS, SECTORS } from '@/domain/rulesets/darts/darts';
import { dartLabel, dartName } from '@/features/round-entry/darts/utils/dartLabels';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Segmented } from '@/ui/forms/Segmented';
import { Column } from '@/ui/layout/Column';
import { GridRows } from '@/ui/layout/GridRows';
import type { TextScale } from '@/ui/layout/useTextScale';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The ring the next dart goes in, and what the keys do. */
export interface DartKeypadProps {
  readonly ring: Dart['ring'];
  readonly onRing: (ring: Dart['ring']) => void;
  readonly canThrow: boolean;
  readonly onDart: (dart: Dart) => void;
  readonly canUndo: boolean;
  readonly onUndo: () => void;
  /** Back to the board; none while a screen reader runs, the board being touch only. */
  readonly onShowBoard: (() => void) | undefined;
}

interface KeyProps {
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
  /** Said after the label, such as the ring a number goes in. */
  readonly value?: string;
  /** What the key does when its label says too little, as « Retirer ». */
  readonly hint?: string;
  /** A number's rings other than the keypad's, reached from the screen reader's actions without changing it. */
  readonly rings?: NumberRings;
  readonly isNumber?: boolean;
}

/** A number key's other rings, entered from the screen reader's actions. */
interface NumberRings {
  readonly sector: number;
  readonly others: readonly Dart['ring'][];
  readonly onDart: (dart: Dart) => void;
}

/** A key of the bottom row: the bull, a miss, removing a dart, the board. */
interface BottomKey {
  readonly id: string;
  readonly props: Omit<KeyProps, 'isNumber'>;
}

const RINGS: readonly Dart['ring'][] = ['single', 'double', 'triple'];
const NUMBERS = Array.from({ length: SECTORS }, (_, i) => i + 1);
/** Numbers to a row: five, four with the largest text, a fifth of a 375 pt row cutting « 20 » from 3.3. */
const NUMBERS_PER_ROW: Readonly<Record<TextScale, number>> = { regular: 5, large: 5, largest: 4 };
/** Bottom keys to a row, all of them as designed: two with large text, one with the largest, for « Bersaglio » and « Daneben ». */
const BOTTOM_PER_ROW: Readonly<Record<Exclude<TextScale, 'regular'>, number>> = { large: 2, largest: 1 };

/** The ring, the numbers 1 to 20, the bull, a miss, removing the last dart and the board, each key named by its text (WCAG 2.5.3). */
export function DartKeypad({ ring, onRing, canThrow, onDart, canUndo, onUndo, onShowBoard }: Readonly<DartKeypadProps>): React.JSX.Element {
  const tr = useT();
  const scale = useTextScale();
  // The bull has no triple ring: under Triple its key stays the single bull's, greyed out.
  const bull = { sector: BULL, ring: ring === 'double' ? 'double' : 'single' } as const;
  const bottom: readonly BottomKey[] = [
    {
      id: 'bull',
      props: {
        label: dartLabel(tr, bull),
        value: tr.darts.bullValue[bull.ring],
        disabled: !canThrow || ring === 'triple',
        onPress: () => onDart(bull),
      },
    },
    { id: 'miss', props: { label: tr.darts.miss, disabled: !canThrow, onPress: () => onDart(MISS) } },
    { id: 'undo', props: { label: tr.darts.undo, hint: tr.darts.undoHint, disabled: !canUndo, onPress: onUndo } },
    ...(onShowBoard ? [{ id: 'board', props: { label: tr.darts.board, disabled: false, onPress: onShowBoard } }] : []),
  ];
  return (
    <Column gap="sm">
      <Segmented
        label={tr.darts.ring}
        options={RINGS.map((value) => ({ value, label: tr.darts.rings[value] }))}
        value={ring}
        onChange={onRing}
        stacked={scale !== 'regular'}
      />
      <Column gap="xs">
        <GridRows items={NUMBERS} perRow={NUMBERS_PER_ROW[scale]} gap="xs">
          {(sector) => (
            <Key
              key={sector}
              label={String(sector)}
              value={tr.darts.rings[ring]}
              disabled={!canThrow}
              onPress={() => onDart({ sector, ring })}
              rings={{ sector, others: RINGS.filter((other) => other !== ring), onDart }}
              isNumber
            />
          )}
        </GridRows>
        <GridRows items={bottom} perRow={scale === 'regular' ? bottom.length : BOTTOM_PER_ROW[scale]} gap="xs">
          {(key) => <Key key={key.id} {...key.props} />}
        </GridRows>
      </Column>
    </Column>
  );
}

function Key({ label, disabled, onPress, value, hint, rings, isNumber = false }: Readonly<KeyProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const actions = rings?.others.map((name) => ({ name, label: dartName(tr, { sector: rings.sector, ring: name }) }));
  const onAction = ({ nativeEvent }: AccessibilityActionEvent): void => {
    const ring = rings?.others.find((name) => name === nativeEvent.actionName);
    if (rings && ring) rings.onDart({ sector: rings.sector, ring });
  };
  return (
    <Tappable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityValue={value === undefined ? undefined : { text: value }}
      accessibilityActions={disabled ? undefined : actions}
      onAccessibilityAction={actions ? onAction : undefined}
      style={{
        flex: 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        borderWidth: 1,
        borderColor: th.colors.inputBorder,
        backgroundColor: th.colors.surface,
      }}
    >
      {isNumber ? (
        <Score size="lead">{label}</Score>
      ) : (
        <Body size="small" weight="bold" style={{ textAlign: 'center' }}>
          {label}
        </Body>
      )}
    </Tappable>
  );
}
