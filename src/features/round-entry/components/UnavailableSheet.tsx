import React from 'react';
import { useT } from '@/i18n';
import type { MessageSheetProps } from '@/ui/layout/MessageSheet';
import { MessageSheet } from '@/ui/layout/MessageSheet';
import type { UnavailableReason } from '@/features/round-entry/utils/unavailableSheet';
import { useRoundWording } from '@/hooks/useRoundWording';

/** Why the sheet cannot show its game, and closing it. */
export interface UnavailableSheetProps extends Pick<MessageSheetProps, 'isPage'> {
  readonly reason: UnavailableReason;
  readonly onClose: () => void;
}

/** Shown by an entry sheet whose game is gone, is not for it (a two-sided sheet for three seats, free entry for a finish order) or is over. */
export function UnavailableSheet({ reason, isPage, onClose }: Readonly<UnavailableSheetProps>): React.JSX.Element {
  const tr = useT();
  const words = useRoundWording();
  const messages: Readonly<Record<UnavailableReason, string>> = {
    missing: tr.game.missing,
    wrongSheet: tr.game.wrongSheet,
    finished: words.finishedSheet,
  };
  return <MessageSheet title={words.name} action={tr.common.close} onAction={onClose} message={messages[reason]} isPage={isPage} />;
}
