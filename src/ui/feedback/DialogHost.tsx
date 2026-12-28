import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Keyboard, ScrollView, useWindowDimensions, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { SheetDragZone } from '@/ui/layout/SheetDragZone';
import { SheetGrabber } from '@/ui/layout/SheetGrabber';
import { useSheetTitleRef } from '@/ui/layout/SheetTitleProvider';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { orderDialogActions, placementOfActions, variantOfAction } from './dialogActions';
import type { DialogQueue, QueuedDialog } from './dialogQueue';
import { useDialogQueue } from './DialogProvider';
import { MESSAGE_SIZE, messageMinHeightPt } from './messageLayout';
import { ModalCard } from './ModalCard';

/** The tallest a dialog gets: its message scrolls inside, its title and buttons stay in view. */
const MAX_PANEL_HEIGHT = '90%';

/** Renders the dialog at the front of the nearest DialogProvider's queue; mounted by the screen on top (`ScreenWithDialogs`). */
export function DialogHost(): React.JSX.Element | null {
  const queue = useDialogQueue();
  const dialog = useSyncExternalStore(queue.subscribe, queue.front);
  // One window per dialog: a window that stayed mounted would not report being shown again for the next one.
  return dialog ? <DialogCard key={dialog.id} dialog={dialog} queue={queue} /> : null;
}

interface DialogCardProps {
  readonly dialog: QueuedDialog;
  readonly queue: DialogQueue;
}

function DialogCard({ dialog, queue }: Readonly<DialogCardProps>): React.JSX.Element {
  const th = useTheme();
  const placement = placementOfActions(dialog.actions);
  const cancel = dialog.actions.find((a) => a.style === 'cancel');

  return (
    <ModalCard
      placement={placement}
      // A swipe down answers as the backdrop does: with the cancel, or with nothing when there is none. A card with a single action is not swipeable.
      onDismiss={() => queue.close(dialog, cancel?.key ?? null)}
      role="alert"
      // The sheet's handle takes the top margin the card's padding would give.
      style={{ gap: th.space.md, maxHeight: MAX_PANEL_HEIGHT, ...(placement === 'bottom' ? { paddingTop: 0 } : null) }}
    >
      <KeyboardDismisser />
      {placement === 'bottom' ? (
        <SheetDragZone>
          <View>
            <SheetGrabber />
            <View style={{ paddingTop: th.space.md }}>
              <DialogTitle text={dialog.title} />
            </View>
          </View>
        </SheetDragZone>
      ) : (
        <DialogTitle text={dialog.title} />
      )}
      {dialog.message ? <DialogMessage text={dialog.message} /> : null}
      <View style={{ gap: th.space.md, marginTop: th.space.xs }}>
        {orderDialogActions(dialog.actions).map((a) => (
          <Button key={a.key} label={a.text} variant={variantOfAction(a.style)} selected={a.selected} onPress={() => queue.close(dialog, a.key)} />
        ))}
      </View>
    </ModalCard>
  );
}

/** The title a screen reader is asked to focus once the dialog is shown: it names the question the buttons answer. */
function DialogTitle({ text }: Readonly<{ text: string }>): React.JSX.Element {
  return (
    <Title ref={useSheetTitleRef()} size="titleLarge" accessibilityRole="header">
      {text}
    </Title>
  );
}

/** The message, the only part of a dialog that scrolls; it never gives up its first lines to a tall title or tall buttons. */
function DialogMessage({ text }: Readonly<{ text: string }>): React.JSX.Element {
  const th = useTheme();
  const { fontScale } = useWindowDimensions();
  const [contentHeightPt, setContentHeightPt] = useState(0);
  return (
    <ScrollView
      style={{ flexShrink: 1, minHeight: messageMinHeightPt(th, { fontScale, contentHeightPt }) }}
      onContentSizeChange={(_width, height) => setContentHeightPt(height)}
      persistentScrollbar
    >
      <Body size={MESSAGE_SIZE} leading="relaxed">
        {text}
      </Body>
    </ScrollView>
  );
}

/** Closes the keyboard once when its dialog opens: the sheet would sit under it, and its buttons are not a field. */
function KeyboardDismisser(): null {
  useEffect(() => {
    Keyboard.dismiss();
  }, []);
  return null;
}
