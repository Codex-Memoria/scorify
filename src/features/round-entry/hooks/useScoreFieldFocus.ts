import { useEffect, useImperativeHandle, useRef } from 'react';
import type { ScoreEntry } from '@/features/round-entry/hooks/useScoreEntry';
import type { ScoreFieldProps } from '@/features/round-entry/utils/scoreField';
import type { TextFieldProps } from '@/ui/forms/TextField';
import { useNumberEntry } from '@/ui/keyboard/NumberEntryProvider';

/** Whether the keys type in a score field, and how its input tells that it was reached or left. */
export interface ScoreFieldFocus extends Required<Pick<TextFieldProps, 'onPressIn' | 'onFocus' | 'onBlur'>> {
  readonly isTyped: boolean;
}

/**
 * Ties the entry of a score field to the focus of its input. The phone's keyboard goes with the focus, and so does the entry. The pad
 * does not: a field it leads to is typed in at once, as the phone reports the focus later than a fast thumb types.
 */
export function useScoreFieldFocus(
  { id, inputRef, enter, leave }: Readonly<ScoreEntry>,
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
