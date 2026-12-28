import type { ViewStyle } from 'react-native';
import type { Theme } from '@/theme/theme.types';

/** The frame of an option tile and the ink of the text drawn on it. */
export interface OptionLook {
  readonly frame: ViewStyle;
  /** The ink on the chosen fill; `undefined` leaves each text its usual colour, muted or not. */
  readonly ink: string | undefined;
}

/** A choice among options, chosen or not: a chip, a trump, a capot. The chosen one is filled like a chosen chip. */
export function optionFrame(th: Theme, on: boolean): OptionLook {
  if (!on) return { frame: restingFrame(th), ink: undefined };
  const { bg, fg } = th.colors.selected;
  return { frame: { borderWidth: th.border.thick, borderColor: bg, backgroundColor: bg }, ink: fg };
}

/** A frame that marks a state, not a choice: where one is, a card laid. Tinted, so the text keeps its colours. */
export function tintedFrame(th: Theme, marked: boolean): ViewStyle {
  if (!marked) return restingFrame(th);
  return { borderWidth: th.border.thick, borderColor: th.colors.selected.bg, backgroundColor: th.colors.selectedTint };
}

function restingFrame(th: Theme): ViewStyle {
  return { borderWidth: 1, borderColor: th.colors.inputBorder, backgroundColor: th.colors.surface };
}
