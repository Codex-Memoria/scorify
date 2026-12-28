import React from 'react';
import { useT } from '@/i18n';
import { MessageSheet } from '@/ui/layout/MessageSheet';

/** The title of the sheet whose game is gone, and what closes it. */
export interface MissingGameSheetProps {
  readonly title: string;
  readonly onClose: () => void;
}

/** What a sheet of a game shows once the game is deleted: its header, still closing it, over the one message. */
export function MissingGameSheet({ title, onClose }: Readonly<MissingGameSheetProps>): React.JSX.Element {
  const tr = useT();
  return <MessageSheet title={title} action={tr.common.close} onAction={onClose} message={tr.game.missing} />;
}
