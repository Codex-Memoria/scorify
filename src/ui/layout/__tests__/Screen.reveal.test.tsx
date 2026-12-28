import React from 'react';
import { afterEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, screen } from '@testing-library/react-native';
import type { ScrollViewInstance } from 'react-native';
import { DeviceEventEmitter, Text, TextInput, View } from 'react-native';
import type { HostElement } from '@/test/hostElements';
import type { Rects } from '@/test/measuredScroller';
import { measuredScroller } from '@/test/measuredScroller';
import { renderApp } from '@/test/render';
import { Screen } from '@/ui/layout/Screen';
import { useRevealWhenFocused } from '@/ui/layout/useRevealWhenFocused';

const keyboardFrame = { height: 259, screenY: 481, screenX: 0, width: 360 };
const keyboardEvent = { duration: 250, easing: 'keyboard', startCoordinates: keyboardFrame, endCoordinates: keyboardFrame };

/** The scroll view from 100 to 500 pt with its content starting at 40, and a name block whose counter hangs 20 pt under the footer. */
const HIDDEN_COUNTER: Rects = { viewport: [0, 100, 360, 400], block: [0, 380, 360, 140] };

const emitKeyboard = (name: 'keyboardDidShow' | 'keyboardDidHide'): Promise<void> =>
  act(async () => void DeviceEventEmitter.emit(name, keyboardEvent));

/** The scroll view's host node around `element`, the one that gets the layout event. */
function scrollViewAround(element: HostElement): HostElement {
  for (let node = element.parent; node; node = node.parent) {
    if (node.type === 'RCTScrollView') return node;
  }
  throw new Error('no scroll view around the element');
}

/** A field with its counter written under it, both to be kept in view. */
function CountedField(): React.JSX.Element {
  const { blockRef, onFocus, onBlur } = useRevealWhenFocused();

  return (
    <View ref={blockRef}>
      <TextInput accessibilityLabel="Nom" onFocus={onFocus} onBlur={onBlur} />
      <Text>0 / 20</Text>
    </View>
  );
}

afterEach(() => emitKeyboard('keyboardDidHide'));

describe('Screen that scrolls', () => {
  it('scrolls a name field and its counter above the footer once the keyboard is up', async () => {
    const handle = React.createRef<ScrollViewInstance>();
    await renderApp(
      <Screen scroll scrollRef={handle} avoidKeyboard>
        <CountedField />
      </Screen>
    );
    const scroller = measuredScroller(handle, HIDDEN_COUNTER);

    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await emitKeyboard('keyboardDidShow');

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 80, animated: true });
  });

  it('scrolls again when the page has made room for the keyboard', async () => {
    const handle = React.createRef<ScrollViewInstance>();
    await renderApp(
      <Screen scroll scrollRef={handle} avoidKeyboard>
        <CountedField />
      </Screen>
    );
    const scroller = measuredScroller(handle, { viewport: [0, 100, 360, 400], block: [0, 380, 360, 100] });
    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await emitKeyboard('keyboardDidShow');
    expect(scroller.scrollTo).not.toHaveBeenCalled();

    measuredScroller(handle, { viewport: [0, 100, 360, 300], block: [0, 380, 360, 100] });
    await fireEvent(scrollViewAround(screen.getByLabelText('Nom')), 'layout');

    expect(scroller.scrollTo).toHaveBeenCalledWith({ y: 140, animated: true });
  });

  it('stays where it is when the keyboard comes up for another field than the one that lost the focus', async () => {
    const handle = React.createRef<ScrollViewInstance>();
    await renderApp(
      <Screen scroll scrollRef={handle} avoidKeyboard>
        <CountedField />
      </Screen>
    );
    const scroller = measuredScroller(handle, HIDDEN_COUNTER);
    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await fireEvent(screen.getByLabelText('Nom'), 'blur');

    await emitKeyboard('keyboardDidShow');

    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });

  it('forgets a field that leaves the page while it is focused', async () => {
    const handle = React.createRef<ScrollViewInstance>();
    const page = (field: React.ReactNode): React.JSX.Element => (
      <Screen scroll scrollRef={handle} avoidKeyboard>
        {field}
      </Screen>
    );
    await renderApp(page(<CountedField />));
    const scroller = measuredScroller(handle, HIDDEN_COUNTER);
    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await screen.rerender(page(null));

    await emitKeyboard('keyboardDidShow');

    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });
});
