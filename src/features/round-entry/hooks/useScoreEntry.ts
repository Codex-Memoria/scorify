import { useCallback, useEffect, useId } from 'react';
import { useFocusEffect } from 'expo-router';
import type { ScoreFieldEvents, ScoreFieldProps, ScoreKind } from '@/features/round-entry/utils/scoreField';
import { useTypedNumber } from '@/features/round-entry/hooks/useTypedNumber';
import { useLatest } from '@/hooks/useLatest';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { moveScreenReaderFocusTo } from '@/ui/feedback/screenReaderFocus';
import { announce } from '@/ui/feedback/useAnnounce';
import type { NumberEntry } from '@/ui/keyboard/NumberEntryProvider';
import { useNumberEntryControl } from '@/ui/keyboard/NumberEntryProvider';
import type { RevealWhenFocused } from '@/ui/layout/useRevealWhenFocused';
import { useRevealWhenFocused } from '@/ui/layout/useRevealWhenFocused';

/** What makes a score field the one being typed in. */
export interface ScoreEntryInput {
  readonly field: Pick<ScoreFieldProps['field'], 'value' | 'label'>;
  readonly takes: ScoreKind;
  readonly submitKey: NumberEntry['submitKey'];
  /** What that key does. */
  readonly submit: () => void;
  /** Whether the app's own pad types in the field, rather than the phone's keyboard. */
  readonly isOnPad: boolean;
  readonly events: ScoreFieldEvents;
}

/** A score field's identity among the fields, its place in the page, and how it starts and stops being typed in. */
export interface ScoreEntry {
  readonly id: string;
  readonly blockRef: RevealWhenFocused['blockRef'];
  /** `by`: the finger or the phone's own keyboard on the field itself, or the pad's key that leads to it. */
  readonly enter: (by: 'touch' | 'key') => void;
  readonly leave: () => void;
}

/** Tells the page's keys which score field is typed in and what it takes, and keeps its row in sight above them. */
export function useScoreEntry(input: Readonly<ScoreEntryInput>): ScoreEntry {
  const tr = useT();
  const id = useId();
  const { open, close, isPadUp } = useNumberEntryControl();
  const th = useTheme();
  const { blockRef, onFocus, onBlur } = useRevealWhenFocused(th.space.md);
  const typed = useTypedNumber({ value: input.field.value, onChangeText: input.events.onChangeText });
  // The provider keeps the entry given when the field was reached, and its keys must act on the field as it is at the press.
  const latest = useLatest(input);
  useEntryEnd(id, input.isOnPad);

  /** The pad goes with the key the screen reader was on, which the field takes back; the phone sees to it for its own keyboard. */
  const giveReaderBack = (): void => {
    if (input.isOnPad) moveScreenReaderFocusTo(blockRef.current);
  };
  const entry: Omit<NumberEntry, 'isReaderCalled'> = {
    id,
    isOnPad: input.isOnPad,
    extraKey: extraKeyOf(tr, input.takes),
    submitKey: input.submitKey,
    press: typed.press,
    takeBack: typed.takeBack,
    submit: () => {
      latest.current.submit();
      if (latest.current.submitKey === 'done') giveReaderBack();
    },
    dismiss: () => {
      close(id);
      giveReaderBack();
    },
    leave: () => {
      onBlur();
      latest.current.events.onBlur?.();
      latest.current.events.onEndEditing?.();
    },
  };

  return {
    id,
    blockRef,
    enter: (by) => {
      const { value, label } = latest.current.field;
      // The pad already up keeps the screen reader on its keys, which would not say whose score comes next.
      if (input.isOnPad && isPadUp()) announce(tr.common.labelled(label, value === '' ? tr.numberPad.empty : value));
      typed.startOver();
      open({ ...entry, isReaderCalled: by === 'touch' || !isPadUp() });
      onFocus();
      input.events.onFocus?.();
    },
    leave: () => close(id),
  };
}

/** Ends the entry of a field that leaves the screen, and of one on the pad once a page, as the guide, opens over its sheet. */
function useEntryEnd(id: string, isOnPad: boolean): void {
  const { close, forget } = useNumberEntryControl();
  useEffect(() => () => forget(id), [forget, id]);
  // The phone puts its own keyboard away under a page, and brings it back.
  useFocusEffect(
    useCallback(
      () => () => {
        if (isOnPad) close(id);
      },
      [close, id, isOnPad]
    )
  );
}

/** The key a digit pad lacks: the sign, or the language's decimal sign, read off how it writes a half. */
function extraKeyOf(tr: Dict, takes: ScoreKind): NumberEntry['extraKey'] {
  if (takes === 'counts') return undefined;
  if (takes === 'signed') return 'sign';

  return tr.format.halfPoints(0.5).includes(',') ? ',' : '.';
}
