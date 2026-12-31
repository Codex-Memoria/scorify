import React from 'react';
import { Platform } from 'react-native';
import { useKeyboardCover } from '@/ui/layout/useKeyboardCovering';
import { KeyboardBar } from './KeyboardBar';
import { useNumberEntry } from './NumberEntryProvider';
import { NumberPad } from './NumberPad';

/** What the number field typed in needs at the bottom of its page: the app's own pad, or the bar an iPhone's number pad calls for. */
export function NumberEntryKeys(): React.JSX.Element | null {
  const entry = useNumberEntry();
  const { heightPt } = useKeyboardCover();
  if (!entry) return null;
  if (entry.isOnPad) return <NumberPad entry={entry} />;

  return Platform.OS === 'ios' && heightPt > 0 ? <KeyboardBar entry={entry} /> : null;
}
