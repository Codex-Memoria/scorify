import { act, fireEvent } from '@testing-library/react-native';
import { DeviceEventEmitter, StyleSheet } from 'react-native';
import type { HostElement } from './hostElements';
import { KEYBOARD_HEIGHT_PT } from './keyboard';

/** The height of the window the keyboard rises over. */
const WINDOW_HEIGHT_PT = 740;

/** The nearest ancestor of `element` that lays out as a frame and pads its bottom: a `KeyboardAvoidingView`. */
function avoidingFrameAround(element: HostElement): HostElement | undefined {
  for (let node = element.parent; node; node = node.parent) {
    if (typeof node.props.onLayout === 'function' && StyleSheet.flatten(node.props.style)?.paddingBottom !== undefined) return node;
  }
  return undefined;
}

/**
 * How far the page around `element` pads its bottom once the keyboard is up, or `undefined` when it makes no room for it.
 * Needs `Platform.OS` set to android before the render, whose `Did` events it sends.
 */
export async function bottomPaddingUnderKeyboard(element: HostElement): Promise<number | string | undefined> {
  const frame = avoidingFrameAround(element);
  if (!frame) return undefined;
  await fireEvent(frame, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: WINDOW_HEIGHT_PT } }, persist: () => undefined });
  const keyboardFrame = { height: KEYBOARD_HEIGHT_PT, screenY: WINDOW_HEIGHT_PT - KEYBOARD_HEIGHT_PT, screenX: 0, width: 360 };
  await act(async () => {
    DeviceEventEmitter.emit('keyboardDidShow', { duration: 250, easing: 'keyboard', startCoordinates: keyboardFrame, endCoordinates: keyboardFrame });
  });
  return StyleSheet.flatten(frame.props.style)?.paddingBottom;
}
