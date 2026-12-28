import React, { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { useT } from '@/i18n';
import { parseScore } from '@/lib/parseNumber';
import { useTheme } from '@/theme/ThemeProvider';
import { numberKeyboard } from './numberKeyboard';
import { TextField } from './TextField';

/** A number field's value, what it accepts and how it shows it; `undefined` turns it off. */
export interface NumberFieldProps {
  readonly value: number | undefined;
  readonly onChange: (value: number) => void;
  readonly label: string;
  readonly isValid?: (value: number) => boolean;
  /** Offers a keyboard with a minus sign (iOS number pads have none). */
  readonly allowNegative?: boolean;
  /** How the value shows while not edited; the language's score format by default. */
  readonly format?: (value: number) => string;
  readonly widthPt?: number;
  /** Highlighted, as the target on the new game screen. */
  readonly strong?: boolean;
}

/** Fits a five-digit score and its thousands separator. */
const DEFAULT_WIDTH_PT = 84;
/** The box widens with the text past ×1.4, once « 10 000 » has used the room it leaves. */
const WIDTH_PER_TEXT_SCALE = 0.7;

/** A count or a target above zero; at module level, as the React Compiler cannot compile an inline default. */
const isPositive = (value: number): boolean => value > 0;

/**
 * A number typed in a small box: each valid number (`isValid`) is reported as it is typed, so a save pressed while
 * the field is focused gets it, and leaving the field shows the last valid value. Shows « — », not editable, while off.
 */
export function NumberField({
  value,
  onChange,
  label,
  isValid = isPositive,
  allowNegative = false,
  format,
  widthPt = DEFAULT_WIDTH_PT,
  strong = false,
}: Readonly<NumberFieldProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // The text being typed; null when not editing, the value is then shown formatted.
  const [text, setText] = useState<string | null>(null);
  const isOff = value === undefined;
  const { fontScale } = useWindowDimensions();

  const handleChangeText = (typed: string): void => {
    setText(typed);
    const v = parseScore(typed);
    if (v !== null && isValid(v)) onChange(v);
  };

  return (
    <TextField
      variant="score"
      size={strong ? 'lead' : 'callout'}
      bold={strong}
      value={isOff ? '—' : (text ?? (format ?? tr.format.score)(value))}
      editable={!isOff}
      onChangeText={handleChangeText}
      onEndEditing={() => setText(null)}
      keyboardType={numberKeyboard(allowNegative)}
      selectTextOnFocus
      label={label}
      style={{
        width: widthPt * Math.max(1, fontScale * WIDTH_PER_TEXT_SCALE),
        // A TextInput takes no hit slop: the field itself is the touch target.
        minHeight: th.size.touch,
        borderWidth: strong ? th.border.thick : 1,
        borderColor: strong ? th.colors.primary : th.colors.inputBorder,
        color: isOff ? th.colors.placeholder : th.colors.text,
        backgroundColor: strong ? th.colors.primarySoft : th.colors.surface,
      }}
    />
  );
}
