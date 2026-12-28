import React, { useRef } from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';
import { Modal } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createAnimatedComponent } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { useBottomInset } from '@/ui/layout/useBottomInset';
import { SheetSwipeProvider } from '@/ui/layout/SheetSwipeProvider';
import { SheetTitleProvider } from '@/ui/layout/SheetTitleProvider';
import type { ModalPlacement } from './placementLayout';
import { placementLayout } from './placementLayout';
import { moveScreenReaderFocusTo } from './screenReaderFocus';
import { useSheetSwipe } from './useSheetSwipe';

/** A modal card's content and how it is dismissed. */
export interface ModalCardProps {
  readonly placement: ModalPlacement;
  readonly onDismiss: () => void;
  readonly role?: 'alert';
  readonly style?: StyleProp<ViewStyle>;
  readonly children: React.ReactNode;
}

const SwipeablePanel = createAnimatedComponent(Pressable);

/**
 * A dimmed card or bottom sheet for dialogs and small pickers. The backdrop, Back, the screen reader's escape gesture and a
 * sheet's swipe down call `onDismiss`; once shown, it asks the screen reader to focus the title a `SheetHeader` or a dialog gives it.
 */
export function ModalCard({ placement, onDismiss, role, style, children }: Readonly<ModalCardProps>): React.JSX.Element {
  const th = useTheme();
  const bottomInset = useBottomInset();
  const title = useRef<HostInstance>(null);
  const isSheet = placement === 'bottom';
  const swipe = useSheetSwipe(onDismiss, { enabled: isSheet });
  const { scrim, panel } = placementLayout(th, placement, bottomInset);
  // A sheet's dimmed backdrop runs under the Android navigation bar; the bottom inset keeps its buttons above the gesture area.
  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={onDismiss}
      onShow={() => moveScreenReaderFocusTo(title.current)}
      statusBarTranslucent
      navigationBarTranslucent={isSheet}
    >
      {/* A window of its own on Android holds no gesture of the app's root view: the swipe needs a root view inside it. */}
      <GestureHandlerRootView>
        {/* Neither pressable is a screen-reader element: iOS would read the card as one and never reach its buttons, and
            on Android a Pressable stays a TalkBack and keyboard stop unless focusable is false. */}
        <Pressable onPress={onDismiss} accessible={false} focusable={false} style={scrim}>
          <SwipeablePanel
            accessible={false}
            focusable={false}
            accessibilityViewIsModal
            accessibilityRole={role}
            onAccessibilityEscape={onDismiss}
            onLayout={swipe.onPanelLayout}
            style={[panel, style, swipe.panelStyle]}
          >
            <SheetTitleProvider titleRef={title}>
              <SheetSwipeProvider gesture={isSheet ? swipe.gesture : null}>{children}</SheetSwipeProvider>
            </SheetTitleProvider>
          </SwipeablePanel>
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  );
}
