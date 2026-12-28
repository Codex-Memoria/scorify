import React from 'react';
import { Body } from '@/ui/typography/Body';
import { Screen } from './Screen';
import type { SheetHeaderProps } from './SheetHeader';
import { SheetHeader } from './SheetHeader';

/** The sheet's title and its closing action, over the one message it shows. */
export interface MessageSheetProps extends Pick<SheetHeaderProps, 'isPage'> {
  readonly title: string;
  readonly action: string;
  readonly onAction: () => void;
  readonly message: string;
}

/** A sheet that has only a message to show, with its header kept so it still closes by a button. */
export function MessageSheet({ title, action, onAction, message, isPage }: Readonly<MessageSheetProps>): React.JSX.Element {
  return (
    <Screen tone="surface" header={<SheetHeader title={title} action={action} onAction={onAction} isPage={isPage} />} padding="xl">
      <Body muted>{message}</Body>
    </Screen>
  );
}
