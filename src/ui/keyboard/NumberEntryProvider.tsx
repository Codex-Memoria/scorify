import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import type { DecimalKey, NumberKey } from './numberKeys';

/** The number field being typed in, as the keys at the bottom of its screen see it. */
export interface NumberEntry {
  readonly id: string;
  /** Typed on the app's own pad, rather than on the phone's keyboard with a bar above it. */
  readonly isOnPad: boolean;
  /** Whether the screen reader is to come to the pad's keys: the field was reached by hand, away from them, not by their « next ». */
  readonly isReaderCalled: boolean;
  /** The key a digit pad lacks and the field takes. */
  readonly extraKey: DecimalKey | 'sign' | undefined;
  /** Whether its last key leads to another field or ends the typing. */
  readonly submitKey: 'next' | 'done';
  readonly press: (key: NumberKey) => void;
  /** Undoes a key, when it is the last one pressed since the field was reached. */
  readonly takeBack: (key: NumberKey) => void;
  readonly submit: () => void;
  /** Ends the typing where it stands, by the pad's own key or Android's back button, which sounds like no key. */
  readonly dismiss: (by: 'key' | 'back') => void;
  /** What the field does once another one, or none, is typed in. */
  readonly leave: () => void;
}

/** What the keys do to the field typed in as they are touched: a thumb can land on one before it is drawn again for the next field. */
export type NumberEntryKeysControl = Pick<NumberEntry, 'press' | 'takeBack' | 'submit' | 'dismiss'>;

/** How a field says it is typed in, or no longer, and how the keys reach it; stable, so that reading it draws nothing again. */
export interface NumberEntryControl extends NumberEntryKeysControl {
  readonly open: (entry: NumberEntry) => void;
  readonly close: (id: string) => void;
  /** Closes the entry of a field that leaves the screen, which has nothing left to do. */
  readonly forget: (id: string) => void;
  /** Whether a field is the one typed in as it stands, for an event that comes before it is drawn so. */
  readonly isTypedIn: (id: string) => boolean;
  /** Whether the app's pad is up as it stands, for a measure taken outside a render. */
  readonly isPadUp: () => boolean;
  /** Whether the app's pad went so lately that a finger tapping twice on its last key lands on what it covered. */
  readonly isPadJustGone: () => boolean;
}

interface NumberEntryProviderProps {
  readonly children: React.ReactNode;
}

/** The second tap of a finger tapping twice comes within this time. */
const DOUBLE_TAP_MS = 400;

const EntryContext = createContext<NumberEntry | undefined>(undefined);
const ControlContext = createContext<NumberEntryControl | undefined>(undefined);

/** Holds the one number field being typed in, as the phone holds one keyboard: the page, its footer and the keys all follow it. */
export function NumberEntryProvider({ children }: Readonly<NumberEntryProviderProps>): React.JSX.Element {
  const [entry, setEntry] = useState<NumberEntry>();
  const current = useRef<NumberEntry>(undefined);
  const padGoneAtMs = useRef(-Infinity);
  const control = useMemo<NumberEntryControl>(() => {
    const show = (next: NumberEntry | undefined): void => {
      if (current.current?.isOnPad && !next) padGoneAtMs.current = Date.now();
      current.current = next;
      setEntry(next);
    };

    return {
      open: (next) => {
        const left = current.current;
        show(next);
        if (left && left.id !== next.id) left.leave();
      },
      close: (id) => {
        const left = current.current;
        if (left?.id !== id) return;
        show(undefined);
        left.leave();
      },
      forget: (id) => {
        if (current.current?.id === id) show(undefined);
      },
      press: (key) => current.current?.press(key),
      takeBack: (key) => current.current?.takeBack(key),
      submit: () => current.current?.submit(),
      dismiss: (by) => current.current?.dismiss(by),
      isTypedIn: (id) => current.current?.id === id,
      isPadUp: () => current.current?.isOnPad ?? false,
      isPadJustGone: () => Date.now() - padGoneAtMs.current < DOUBLE_TAP_MS,
    };
  }, []);

  return (
    <ControlContext.Provider value={control}>
      <EntryContext.Provider value={entry}>{children}</EntryContext.Provider>
    </ControlContext.Provider>
  );
}

/** The number field being typed in, if any. */
export function useNumberEntry(): NumberEntry | undefined {
  return useContext(EntryContext);
}

/**
 * How a number field reports that it is typed in, and how the keys act on it.
 * @throws Error outside a NumberEntryProvider, where a field would take no key and say nothing of it.
 */
export function useNumberEntryControl(): NumberEntryControl {
  const control = useContext(ControlContext);
  if (!control) throw new Error('useNumberEntryControl needs a NumberEntryProvider above it');

  return control;
}
