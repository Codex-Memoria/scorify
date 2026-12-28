import React from 'react';
import { useT } from '@/i18n';
import type { MessageSheetProps } from '@/ui/layout/MessageSheet';
import { MessageSheet } from '@/ui/layout/MessageSheet';
import type { Counting } from '@/domain/game/counting';
import type { UnavailableReason } from '@/features/round-entry/utils/unavailableSheet';
import { useRoundWording } from '@/hooks/useRoundWording';

/** Why the sheet cannot show its game, how the game is counted where its words differ, and closing it. */
export interface UnavailableSheetProps extends Pick<MessageSheetProps, 'isPage'> {
  readonly reason: UnavailableReason;
  /** The sheet's own words for why, shown in place of the reason's. */
  readonly message?: string | undefined;
  /** The counting the sheet is for; a finish order says its order, not its rounds. Points by default. */
  readonly counting?: Counting;
  readonly onClose: () => void;
}

/** Shown by an entry sheet whose game is gone, is not for it (a two-sided sheet for three seats, free entry for a finish order) or is over. */
export function UnavailableSheet({ reason, message, counting = 'points', isPage, onClose }: Readonly<UnavailableSheetProps>): React.JSX.Element {
  const tr = useT();
  const words = useRoundWording();
  const isOrder = counting === 'finishOrder';
  const messages: Readonly<Record<UnavailableReason, string>> = {
    missing: tr.game.missing,
    wrongSheet: tr.game.wrongSheet,
    finished: isOrder ? tr.finishOrder.finishedSheet : words.finishedSheet,
  };
  return (
    <MessageSheet
      title={isOrder ? tr.finishOrder.title : words.name}
      action={tr.common.close}
      onAction={onClose}
      message={message ?? messages[reason]}
      isPage={isPage}
    />
  );
}
