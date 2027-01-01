import { useLayoutEffect, useRef } from 'react';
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

/** What the app's keys do to the number of a field. */
export interface TypedNumber {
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
  const last = useRef<TypedKey>(undefined);
  const latest = useRef(text);
  useLayoutEffect(() => {
    latest.current = text;
  });

  const write = (value: string, change: TypedText['onChangeText']): void => {
    latest.current = { ...latest.current, value };
    change(value);
  };
  /** A screen reader stays on the key, and hears the number as a keyboard would echo it. */
  const say = (value: string): void => announce(value === '' ? tr.numberPad.empty : value);

  return {
    press: (key) => {
      const before = latest.current.value;
      const after = textAfterKey(before, key, replaced.current);
      last.current = { key, before, replaced: replaced.current };
      replaced.current = replacedAfterKey(key, replaced.current);
      // An erase key held on an empty field has nothing to feel, to hear or to say.
      if (after === before) return;
      device.haptics.key();
      device.keySound.play();
      write(after, latest.current.onChangeText);
      say(after);
    },
    takeBack: (key) => {
      const typed = last.current;
      if (typed?.key !== key) return;
      last.current = undefined;
      replaced.current = typed.replaced;
      if (typed.before === latest.current.value) return;
      write(typed.before, latest.current.onTakeBack ?? latest.current.onChangeText);
      say(typed.before);
    },
    startOver: () => {
      last.current = undefined;
      replaced.current = 'number';
    },
    byHand: (value) => {
      last.current = undefined;
      replaced.current = 'nothing';
      write(value, latest.current.onChangeText);
    },
  };
}
