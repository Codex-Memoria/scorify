import { act } from '@testing-library/react-native';
import { DeviceEventEmitter } from 'react-native';

/** The keyboard's events, which need `Platform.OS` set to android before the render. */
const emit = (name: 'keyboardDidShow' | 'keyboardDidHide', height: number): Promise<void> => {
  const frame = { height, screenY: 740 - height, screenX: 0, width: 360 };
  return act(async () => {
    DeviceEventEmitter.emit(name, { duration: 0, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame });
  });
};

/** Raises the keyboard over the window. */
export const showKeyboard = (): Promise<void> => emit('keyboardDidShow', 259);

/** Lowers the keyboard; also run after each test that raised it, the Keyboard module remembering the last frame it was given. */
export const hideKeyboard = (): Promise<void> => emit('keyboardDidHide', 0);
