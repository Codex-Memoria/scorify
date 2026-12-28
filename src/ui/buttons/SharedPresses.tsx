import React from 'react';
import { SharedGhostFilter, useGhostPress } from './useGhostPress';

/** The controls that take their presses as one. */
export interface SharedPressesProps {
  readonly children: React.ReactNode;
}

/**
 * Controls that move when pressed: the ghost of a press on one is ignored on whichever slides under the finger.
 * Only for them: elsewhere two players may press two controls at the same time, and both count.
 */
export function SharedPresses({ children }: Readonly<SharedPressesProps>): React.JSX.Element {
  return <SharedGhostFilter value={useGhostPress()}>{children}</SharedGhostFilter>;
}
