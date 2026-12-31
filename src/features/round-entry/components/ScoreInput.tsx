import React from 'react';
import { SCORE_KEYS } from '@/domain/preferences';
import { usePreference } from '@/hooks/usePreference';
import type { ChainedField } from '@/ui/forms/useFieldChain';
import type { TextSize } from '@/theme/scale';
import type { Theme } from '@/theme/theme.types';
import { useTheme } from '@/theme/ThemeProvider';
import { KeyboardScoreInput } from './KeyboardScoreInput';
import { PadScoreInput } from './PadScoreInput';
import type { ScoreFieldEvents, ScoreKind } from '@/features/round-entry/utils/scoreField';

/** A score field's text, what it takes, its look and events; `widthPt` and `size` set its size. */
export interface ScoreInputProps extends ScoreFieldEvents {
  readonly value: string;
  readonly label: string;
  /** What a screen reader says after the label: what the field takes, as « Nombres entiers, par 100 ». */
  readonly hint?: string;
  readonly takes: ScoreKind;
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
  /** The field's place among those typed one after the other; alone when absent. */
  readonly chained?: ChainedField | undefined;
}

/** The outline, fill and ink of a score field; `thick` draws the theme's thick outline. */
export interface ScoreInputFrame {
  readonly border: string;
  readonly bg: string;
  readonly ink: string;
  readonly thick: boolean;
}

/** A score typed in a centred box, in the theme's mono face, on the phone's keyboard or on the app's keys as the user chose. */
export function ScoreInput({
  value,
  label,
  hint,
  placeholder,
  size,
  bold = false,
  widthPt,
  flexible = false,
  heightPt,
  frame,
  italic = false,
  editable = true,
  takes,
  chained,
  ...events
}: Readonly<ScoreInputProps>): React.JSX.Element {
  const th = useTheme();
  const [keys] = usePreference(SCORE_KEYS);
  const { border, bg, ink, thick } = frame ?? plainFrame(th);
  const Field = keys === 'app' ? PadScoreInput : KeyboardScoreInput;

  return (
    <Field
      takes={takes}
      chained={chained}
      events={events}
      field={{
        variant: 'score',
        value,
        label,
        size,
        bold,
        editable,
        ...(hint !== undefined && { hint }),
        ...(placeholder !== undefined && { placeholder }),
      }}
      box={flexible ? { flex: 1, minWidth: widthPt } : { width: widthPt }}
      look={{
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
