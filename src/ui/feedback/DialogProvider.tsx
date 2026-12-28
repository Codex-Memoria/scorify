import React, { createContext, useContext, useState } from 'react';
import type { DialogQueue } from './dialogQueue';
import { createDialogQueue } from './dialogQueue';

interface DialogProviderProps {
  readonly children: React.ReactNode;
}

const DialogContext = createContext<DialogQueue | null>(null);

/** Holds the dialogs of the screens below it, which a DialogHost under it shows one at a time. */
export function DialogProvider({ children }: Readonly<DialogProviderProps>): React.JSX.Element {
  const [queue] = useState(createDialogQueue);
  return <DialogContext.Provider value={queue}>{children}</DialogContext.Provider>;
}

/** The dialog queue of the nearest DialogProvider. */
export function useDialogQueue(): DialogQueue {
  const queue = useContext(DialogContext);
  if (!queue) throw new Error('useDialogQueue needs a DialogProvider above it');
  return queue;
}
