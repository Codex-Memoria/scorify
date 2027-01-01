import { useLayoutEffect, useRef, useState } from 'react';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';
import type { NumberKey, Replaced } from '@/ui/keyboard/numberKeys';
import { replacedAfterKey, textAfterKey } from '@/ui/keyboard/numberKeys';

/** What a field holds, and how to change it. */
export interface TypedText {
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly onTakeBack?: ((text: string) => void) | undefined;
}

/** What wrote last in a field since it was reached: the app's keys, or the phone's keyboard, a physical one, a paste or a voice. */
export type Writer = 'keys' | 'hand';

/** What the app's keys do to the number of a field. */
export interface TypedNumber {
  /** Undefined until something is written. */
  readonly writer: Writer | undefined;
  readonly press: (key: NumberKey) => void;
  /** Undoes a key, when it is the last one pressed since the field was reached. */
  readonly takeBack: (key: NumberKey) => void;
  /** The field was just reached: the next digit begins its number again, as over a selected text. */
  readonly startOver: () => void;
  /** The field was written in by the phone's keyboard, a physical one, a paste or a voice: the keys go on from there. */
  readonly byHand: (text: string) => void;
}

/** A key's press: what the field held before it, and what a digit was to replace. */
interface TypedKey {
  readonly key: NumberKey;
  readonly before: string;
  readonly replaced: Replaced;
}

/** Writes the app's keys in a field, each on what the one before it left, drawn or not yet. */
export function useTypedNumber(text: Readonly<TypedText>): TypedNumber {
  const tr = useT();
  const { device } = useServices();
  const replaced = useRef<Replaced>('nothing');
  const [writer, setWriter] = useState<Writer>();
  const last = useRef<TypedKey>(undefined);
  const latest = useRef(text);
  useLayoutEffect(() => {
    latest.current = text;
  });

  const write = (value: string, by: Writer, change: TypedText['onChangeText']): void => {
    setWriter(by);
    latest.current = { ...latest.current, value };
    change(value);
    // A screen reader stays on the key, and hears the number as a keyboard would echo it.
    if (by === 'keys') announce(value === '' ? tr.numberPad.empty : value);
  };

  return {
    writer,
    press: (key) => {
      const before = latest.current.value;
      const after = textAfterKey(before, key, replaced.current);
      last.current = undefined;
      // An erase key held on an empty field has nothing to feel, to hear or to say; the same number typed over the selected one does.
      if (after === before && (before === '' || replaced.current !== 'number')) return;
      last.current = { key, before, replaced: replaced.current };
      replaced.current = replacedAfterKey(key, replaced.current);
      device.haptics.key();
      device.keySound.play();
      write(after, 'keys', latest.current.onChangeText);
    },
    takeBack: (key) => {
      const typed = last.current;
      if (typed?.key !== key) return;
      last.current = undefined;
      replaced.current = typed.replaced;
      write(typed.before, 'keys', latest.current.onTakeBack ?? latest.current.onChangeText);
    },
    startOver: () => {
      setWriter(undefined);
      last.current = undefined;
      replaced.current = 'number';
    },
    byHand: (value) => {
      last.current = undefined;
      replaced.current = 'nothing';
      write(value, 'hand', latest.current.onChangeText);
    },
  };
}
