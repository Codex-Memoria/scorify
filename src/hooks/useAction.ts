import { useRef, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { useDialogs } from '@/ui/feedback/useDialogs';
import { useT } from '@/i18n';
import { useErrorMessage } from './useErrorMessage';

/**
 * Runs a screen action one at a time: taps while it runs are ignored (no second game from a double tap on « Revanche »), and a
 * failure shows a message. After a success it stays busy until its screen is focused, so one that left ignores taps as it slides out.
 * @param fallback - What an unexpected failure says, the generic message by default.
 */
export function useAction<A extends unknown[]>(
  action: (...args: A) => Promise<unknown>,
  { fallback }: Readonly<{ fallback?: string }> = {}
): readonly [(...args: A) => void, boolean] {
  const tr = useT();
  const dialogs = useDialogs();
  const errorMessage = useErrorMessage();
  const focused = useIsFocused();
  const [phase, setPhase] = useState<'idle' | 'running' | 'done' | 'away'>('idle');
  const running = useRef(false);
  // Settled during render, before anything is painted: the first render after a success tells
  // whether the action navigated away.
  if (phase === 'done') setPhase(focused ? 'idle' : 'away');
  else if (phase === 'away' && focused) setPhase('idle');
  const busy = phase !== 'idle';
  // A new function each render, so it always runs the latest action and state. The ref catches two
  // taps before the next render.
  const run = (...args: A) => {
    if (running.current || busy) return;
    running.current = true;
    setPhase('running');
    // Inside a promise, so an action that throws before its first await fails like any other.
    new Promise<unknown>((resolve) => resolve(action(...args))).then(
      () => {
        running.current = false;
        setPhase('done');
      },
      (e: unknown) => {
        running.current = false;
        setPhase('idle');
        dialogs.alert(tr.common.oops, errorMessage(e, fallback));
      }
    );
  };
  return [run, busy];
}
