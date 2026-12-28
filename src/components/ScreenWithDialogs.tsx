import React from 'react';
import { useIsFocused } from 'expo-router';
import { DialogHost } from '@/ui/feedback/DialogHost';

/** A screen of the root stack. */
export interface ScreenWithDialogsProps {
  readonly children: React.ReactNode;
}

/**
 * A screen that shows the dialogs while it is on top. iOS presents a window from the screen holding it, and ignores the request when a
 * sheet already covers that screen: a host at the root would never show a sheet's question (decision 0013).
 */
export function ScreenWithDialogs({ children }: Readonly<ScreenWithDialogsProps>): React.JSX.Element {
  const isOnTop = useIsFocused();
  return (
    <>
      {children}
      {isOnTop ? <DialogHost /> : null}
    </>
  );
}
