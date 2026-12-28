import React from 'react';
import type { KeyboardTypeOptions } from 'react-native';
import type { TextFieldProps } from '@/ui/forms/TextField';
import { TextField } from '@/ui/forms/TextField';
import type { TextSize } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';
import { useTheme } from '@/theme/ThemeProvider';

/** A score field's text, keyboard, look and events; `widthPt` and `size` set its size. */
export interface ScoreInputProps extends Pick<
  TextFieldProps,
  'ref' | 'returnKeyType' | 'submitBehavior' | 'onSubmitEditing' | 'inputAccessoryViewButtonLabel'
> {
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly label: string;
  /** What a screen reader says after the label: what the field takes, as « Nombres entiers, par 100 ». */
  readonly hint?: string;
  readonly keyboardType: KeyboardTypeOptions;
  readonly widthPt: number;
  /** Takes the room left by the buttons beside it, `widthPt` being its least width. */
  readonly flexible?: boolean;
  readonly size: TextSize;
  /** The least height, one control by default; larger text grows past it. */
  readonly heightPt?: number;
  /** The plain field by default: the input outline on the surface. */
  readonly frame?: ScoreInputFrame | undefined;
  readonly bold?: boolean;
  /** A deduced score, a suggestion until the seat's own is typed. */
  readonly italic?: boolean;
  /** Faded and locked when false, for a field the sheet computes (belote's card points under a capot: all of the deal or none). */
  readonly editable?: boolean;
  readonly placeholder?: string;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly onEndEditing?: () => void;
}

/** The outline, fill and ink of a score field; `thick` draws the theme's thick outline. */
export interface ScoreInputFrame {
  readonly border: string;
  readonly bg: string;
  readonly ink: string;
  readonly thick: boolean;
}

/** A score typed in a centred box, in the theme's mono face. */
export function ScoreInput({
  widthPt,
  flexible = false,
  heightPt,
  frame,
  italic = false,
  editable = true,
  ...field
}: Readonly<ScoreInputProps>): React.JSX.Element {
  const th = useTheme();
  const { border, bg, ink, thick } = frame ?? plainFrame(th);
  return (
    <TextField
      {...field}
      variant="score"
      selectTextOnFocus
      editable={editable}
      style={{
        ...(flexible ? { flex: 1, minWidth: widthPt } : { width: widthPt }),
        ...(heightPt !== undefined && { minHeight: heightPt }),
        borderWidth: thick ? th.border.thick : 1,
        borderColor: border,
        backgroundColor: bg,
        fontStyle: italic ? 'italic' : 'normal',
        color: ink,
        opacity: editable ? 1 : th.opacity.disabled,
      }}
    />
  );
}

function plainFrame(th: Theme): ScoreInputFrame {
  return { border: th.colors.inputBorder, bg: th.colors.surface, ink: th.colors.text, thick: false };
}
