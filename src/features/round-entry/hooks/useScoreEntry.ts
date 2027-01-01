import { useCallback, useEffect, useId, useRef } from 'react';
import type { RefObject } from 'react';
import type { TextInputInstance } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type { ScoreFieldProps, ScoreKind } from '@/features/round-entry/utils/scoreField';
import type { Writer } from '@/features/round-entry/hooks/useTypedNumber';
import { useTypedNumber } from '@/features/round-entry/hooks/useTypedNumber';
import { useServices } from '@/hooks/useServices';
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
export type ScoreEntryInput = Pick<ScoreFieldProps, 'field' | 'takes' | 'chained' | 'isOnPad' | 'events'>;

/** A score field's identity among the fields, its place in the page, and how it starts and stops being typed in. */
export interface ScoreEntry {
  readonly id: string;
  readonly blockRef: RevealWhenFocused['blockRef'];
  readonly inputRef: RefObject<TextInputInstance | null>;
  /** `by`: the finger or the phone's own keyboard on the field itself, or the pad's key that leads to it. */
  readonly enter: (by: 'touch' | 'key') => void;
  readonly leave: () => void;
  /** Undefined until something is written in the field since it was reached. */
  readonly writer: Writer | undefined;
  /** The field was written in by the phone's keyboard, a physical one, a paste or a voice. */
  readonly onChangeText: (text: string) => void;
}

/** Tells the page's keys which score field is typed in and what it takes, and keeps its row in sight above them. */
export function useScoreEntry(input: Readonly<ScoreEntryInput>): ScoreEntry {
  const tr = useT();
  const { device } = useServices();
  const id = useId();
  const { open, close, isPadUp, isTypedIn } = useNumberEntryControl();
  const { blockRef, onFocus, onBlur } = useRevealWhenFocused(useTheme().space.md);
  const inputRef = useRef<TextInputInstance>(null);
  const typed = useTypedNumber({ value: input.field.value, onChangeText: input.events.onChangeText, onTakeBack: input.events.onTakeBack });
  // The provider keeps the entry given when the field was reached, and its keys must act on the field as it is at the press.
  const latest = useLatest(input);
  useEntryEnd(id, input.isOnPad);

  const leave = (): void => close(id);
  const entry: Omit<NumberEntry, 'isReaderCalled'> = {
    id,
    isOnPad: input.isOnPad,
    extraKey: extraKeyOf(tr, input.takes),
    submitKey: input.chained?.returnKeyType ?? 'done',
    press: (key) => {
      if (input.isOnPad) holdFocus(inputRef.current);
      typed.press(key);
    },
    takeBack: typed.takeBack,
    // The pad goes with the key the screen reader was on, which the field takes back; the phone sees to it for its own keyboard.
    submit: () => {
      device.keySound.play();
      if (leadOn(latest.current.chained, leave) === 'done' && input.isOnPad) moveScreenReaderFocusTo(inputRef.current);
    },
    dismiss: (by) => {
      if (by === 'key') device.keySound.play();
      leave();
      if (input.isOnPad) moveScreenReaderFocusTo(inputRef.current);
    },
    leave: () => {
      inputRef.current?.blur();
      onBlur();
      latest.current.events.onBlur?.();
      latest.current.events.onEndEditing?.();
    },
  };
  const enter: ScoreEntry['enter'] = (by) => {
    if (isTypedIn(id)) return;
    // The pad already up keeps the screen reader on its keys, which would not say whose score comes next.
    if (input.isOnPad && isPadUp()) announce(spokenField(tr, latest.current.field));
    typed.startOver();
    open({ ...entry, isReaderCalled: by === 'touch' || !isPadUp() });
    onFocus();
    input.events.onFocus?.();
  };

  return { id, blockRef, inputRef, enter, leave, writer: typed.writer, onChangeText: typed.byHand };
}

/** Takes back the focus the phone gave up, as for a tap beside the fields: another keyboard and the key's sound need it. */
function holdFocus(input: TextInputInstance | null): void {
  if (!input?.isFocused()) input?.focus();
}

/** Goes to the next field, or out of the last one; returns which of the two. */
function leadOn(chained: ScoreEntryInput['chained'], leave: () => void): NumberEntry['submitKey'] {
  if (!chained) {
    leave();
    return 'done';
  }
  chained.onSubmitEditing();

  return chained.returnKeyType;
}

function spokenField(tr: Dict, { label, value }: Readonly<Pick<ScoreFieldProps['field'], 'label' | 'value'>>): string {
  return tr.common.labelled(label, value === '' ? tr.numberPad.empty : value);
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
