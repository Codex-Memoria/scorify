import React from 'react';
import type { ViewStyle } from 'react-native';
import type { SkyjoGrid } from '@/domain/rulesets/skyjo/skyjo';
import { CARD_VALUES, clearedColumns, GRID_CARDS, GRID_COLUMNS } from '@/domain/rulesets/skyjo/skyjo';
import { useT } from '@/i18n';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import type { PlayerColor, Theme } from '@/theme/theme.types';
import { Button } from '@/ui/buttons/Button';
import { Pressable } from '@/ui/buttons/Pressable';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';
import { Tappable } from '@/ui/buttons/Tappable';

/** A player's grid, the card being entered, and what picking a card or a value does. */
export interface SkyjoGridInputProps {
  readonly who: string;
  readonly grid: SkyjoGrid;
  /** The card being entered, when the keypad is open. */
  readonly editing: number | undefined;
  readonly onSelect: (index: number) => void;
  /** A value for the card being entered, or null to empty it. */
  readonly onPut: (value: number | null) => void;
  readonly onDone: () => void;
}

interface KeypadValueProps {
  readonly value: number;
  readonly onPress: () => void;
}

interface GridCardProps {
  readonly who: string;
  readonly index: number;
  readonly value: number | null;
  readonly isCleared: boolean;
  readonly isEditing: boolean;
  readonly onPress: () => void;
}

interface KeypadProps {
  readonly editing: number;
  readonly filled: number;
  readonly onPut: (value: number | null) => void;
  readonly onDone: () => void;
}

// The colours printed on Skyjo cards by value band, kept in every theme so a grid reads like the real one.
const NEGATIVE_CARD = { bg: '#3F73C4', fg: '#FFFFFF' };
const ZERO_CARD = { bg: '#BFDCEF', fg: '#2B2622' };
const LOW_CARD = { bg: '#8CCFA9', fg: '#2B2622' };
const MID_CARD = { bg: '#F2CC6B', fg: '#2B2622' };
const HIGH_CARD = { bg: '#B23A2E', fg: '#FFFFFF' };
/** Values to a row of the keypad: three rows for the fifteen card values. */
const KEYPAD_COLUMNS = 5;
/** The height of a grid card, above the touch target. */
const CARD_HEIGHT_PT = 58;

/** A player's revealed grid, entered card by card on the keypad under it. */
export function SkyjoGridInput({ who, grid, editing, onSelect, onPut, onDone }: Readonly<SkyjoGridInputProps>): React.JSX.Element {
  const tr = useT();
  // Columns of three matching cards leave the total and are struck through.
  const cleared = clearedColumns(grid);
  return (
    <Column gap="sm">
      {/* One card is entered at a time: the grid's cards are the options of one choice. */}
      <Column accessibilityRole="radiogroup" accessibilityLabel={tr.skyjo.gridLabel(who)} gap="sm">
        {rowStarts(GRID_CARDS, GRID_COLUMNS).map((start) => (
          <Row key={start} gap="sm">
            {grid.slice(start, start + GRID_COLUMNS).map((value, k) => (
              <GridCard
                key={start + k}
                who={who}
                index={start + k}
                value={value}
                isCleared={cleared.includes((start + k) % GRID_COLUMNS)}
                isEditing={editing === start + k}
                onPress={() => onSelect(start + k)}
              />
            ))}
          </Row>
        ))}
      </Column>
      {cleared.length > 0 ? (
        <Body size="footnote" muted>
          {tr.skyjo.cleared(cleared.length)}
        </Body>
      ) : null}
      {editing !== undefined ? <Keypad editing={editing} filled={grid.filter((v) => v !== null).length} onPut={onPut} onDone={onDone} /> : null}
    </Column>
  );
}

function rowStarts(count: number, perRow: number): number[] {
  return Array.from({ length: Math.ceil(count / perRow) }, (_, r) => r * perRow);
}

function GridCard({ who, index, value, isCleared, isEditing, onPress }: Readonly<GridCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { row, column } = placeOf(index);
  const color = value === null ? undefined : cardColor(value);
  const shown = value === null ? tr.skyjo.emptyCell : String(value);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={tr.skyjo.cellLabel(who, row, column, isCleared ? `${shown}, ${tr.skyjo.clearedCell}` : shown)}
      accessibilityState={{ checked: isEditing }}
      style={{
        flex: 1,
        height: CARD_HEIGHT_PT,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        ...cardOutline(th, isEditing, value === null),
        // A column taken off the grid loses its colour and is struck through, its value still readable.
        backgroundColor: isCleared ? th.colors.surfaceAlt : (color?.bg ?? th.colors.surfaceAlt),
      }}
    >
      <Title
        size="headline"
        color={isCleared ? th.colors.textMuted : (color?.fg ?? th.colors.textMuted)}
        style={{ textDecorationLine: isCleared ? 'line-through' : 'none' }}
        maxFontSizeMultiplier={BOXED_TEXT_SCALE}
      >
        {value === null ? '?' : String(value)}
      </Title>
    </Pressable>
  );
}

function placeOf(index: number): { row: number; column: number } {
  return { row: Math.floor(index / GRID_COLUMNS) + 1, column: (index % GRID_COLUMNS) + 1 };
}

function cardColor(value: number): PlayerColor {
  if (value < 0) return NEGATIVE_CARD;
  if (value === 0) return ZERO_CARD;
  if (value <= 4) return LOW_CARD;
  if (value <= 8) return MID_CARD;
  return HIGH_CARD;
}

/** The card being entered stands out; an empty card is dashed, a filled one has no outline. */
function cardOutline(th: Theme, isEditing: boolean, isEmpty: boolean): ViewStyle {
  if (isEditing) return { borderWidth: th.border.heavy, borderStyle: 'solid', borderColor: th.colors.text };
  if (isEmpty) return { borderWidth: th.border.regular, borderStyle: 'dashed', borderColor: th.colors.textMuted };
  return { borderWidth: 0, borderStyle: 'solid', borderColor: th.colors.textMuted };
}

function Keypad({ editing, filled, onPut, onDone }: Readonly<KeypadProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { row, column } = placeOf(editing);
  return (
    <Column gap="sm" padding="md" style={{ borderRadius: th.radius.card, backgroundColor: th.colors.surfaceAlt }}>
      <Body size="footnote" weight="bold" muted>
        {tr.skyjo.keypadTitle(row, column, filled)}
      </Body>
      {rowStarts(CARD_VALUES.length, KEYPAD_COLUMNS).map((start) => (
        <Row key={start} gap="sm">
          {CARD_VALUES.slice(start, start + KEYPAD_COLUMNS).map((value) => (
            <KeypadValue key={value} value={value} onPress={() => onPut(value)} />
          ))}
        </Row>
      ))}
      <Row gap="sm">
        <Button label={tr.skyjo.clearCell} variant="secondary" onPress={() => onPut(null)} style={{ flex: 1, minHeight: th.size.touch }} />
        <Button label={tr.skyjo.done} variant="secondary" onPress={onDone} style={{ flex: 1, minHeight: th.size.touch }} />
      </Row>
    </Column>
  );
}

function KeypadValue({ value, onPress }: Readonly<KeypadValueProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const color = cardColor(value);
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tr.skyjo.valueLabel(value)}
      style={{
        flex: 1,
        minHeight: th.size.touch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: th.radius.control,
        backgroundColor: color.bg,
      }}
    >
      <Score size="lead" color={color.fg}>
        {String(value)}
      </Score>
    </Tappable>
  );
}
