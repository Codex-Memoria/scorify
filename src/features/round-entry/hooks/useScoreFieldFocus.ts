import { useEffect, useImperativeHandle, useRef } from 'react';
import type { ScoreEntry } from '@/features/round-entry/hooks/useScoreEntry';
import type { ScoreFieldProps } from '@/features/round-entry/utils/scoreField';
import type { TextFieldProps } from '@/ui/forms/TextField';
import { useNumberEntry } from '@/ui/keyboard/NumberEntryProvider';

/** Whether the keys type in a score field, how its input tells that it was reached or left, and what of its text is selected. */
export interface ScoreFieldFocus extends Required<Pick<TextFieldProps, 'onPressIn' | 'onFocus' | 'onBlur' | 'selectTextOnFocus'>> {
  readonly selection: TextFieldProps['selection'];
  readonly isTyped: boolean;
}

/**
 * Ties the entry of a score field to the focus of its input. The phone's keyboard goes with the focus, and so does the entry. The pad
 * does not: a field it leads to is typed in at once, as the phone reports the focus later than a fast thumb types.
 */
export function useScoreFieldFocus(
  { id, inputRef, writer, enter, leave }: Readonly<ScoreEntry>,
  { field, chained, isOnPad }: Readonly<Pick<ScoreFieldProps, 'field' | 'chained' | 'isOnPad'>>
): ScoreFieldFocus {
  const isTyped = useNumberEntry()?.id === id;
  const isLedTo = useRef(false);
  useImperativeHandle(chained?.ref, () => ({
    focus: () => {
      isLedTo.current = isOnPad && !inputRef.current?.isFocused();
      inputRef.current?.focus();
      if (isOnPad) enter('key');
    },
    blur: leave,
  }));
  const isLocked = !field.editable;
  // Locking a field takes the phone's keyboard away from it; the pad must be told.
  useEffect(() => {
    if (isOnPad && isLocked && isTyped) leave();
  }, [isOnPad, isLocked, isTyped, leave]);

  return {
    isTyped,
    // Android selects the text again the first time a field typed in changes size, as when a lone minus is refused. The pad's field is
    // typed in before the phone gives it the focus, and has its text selected until something is written.
    selectTextOnFocus: !isTyped || (isOnPad && writer === undefined),
    // The pad writes at the end of the number, where another keyboard goes on.
    selection: isOnPad && isTyped && writer === 'keys' ? { start: field.value.length, end: field.value.length } : undefined,
    onPressIn: () => {
      isLedTo.current = false;
    },
    onFocus: () => {
      if (!isLedTo.current) enter('touch');
      isLedTo.current = false;
    },
    // Going from one field to another by hand, the pad would close and open again: it closes by its own keys.
    onBlur: () => {
      isLedTo.current = false;
      if (!isOnPad) leave();
    },
  };
}
