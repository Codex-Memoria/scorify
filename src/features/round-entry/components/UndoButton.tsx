import React from 'react';
import { useT } from '@/i18n';
import { Button } from '@/ui/buttons/Button';

/** What a sheet's undo takes back, and doing it. */
export interface UndoButtonProps {
  /** Names what a press takes back; absent when there is nothing to. */
  readonly label: string | undefined;
  readonly onPress: () => void;
}

/** The one undo button of the sheets that record events: it names what it takes back, or says there is nothing to. */
export function UndoButton({ label, onPress }: Readonly<UndoButtonProps>): React.JSX.Element {
  const tr = useT();
  return <Button label={label ?? tr.round.undoNone} variant="secondary" disabled={label === undefined} onPress={onPress} />;
}
