import { act } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform } from 'react-native';

/** The height of the keyboard the tests raise. */
export const KEYBOARD_HEIGHT_PT = 259;

/** Emits the events of a move of the keyboard: before and after it on iOS, only after on Android. */
const emit = (move: 'Show' | 'Hide', height: number): Promise<void> => {
  const frame = { height, screenY: 740 - height, screenX: 0, width: 360 };
  const event = { duration: 0, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame };

  return act(async () => {
    if (Platform.OS === 'ios') DeviceEventEmitter.emit(`keyboardWill${move}`, event);
    DeviceEventEmitter.emit(`keyboardDid${move}`, event);
  });
};

/** Raises the keyboard over the window. */
export const showKeyboard = (): Promise<void> => emit('Show', KEYBOARD_HEIGHT_PT);

/** Lowers the keyboard; also run after each test that raised it, the Keyboard module remembering the last frame it was given. */
export const hideKeyboard = (): Promise<void> => emit('Hide', 0);
