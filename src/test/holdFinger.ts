import { fireEvent } from '@testing-library/react-native';

const touch = {
  nativeEvent: { changedTouches: [], touches: [], identifier: 0, locationX: 0, locationY: 0, pageX: 0, pageY: 0, target: 0, timestamp: 0 },
  currentTarget: { measure: () => undefined },
  persist: () => undefined,
};

/** Puts a finger down on `element` and keeps it there, so a pressable draws its pressed state. */
export async function holdFinger(element: Parameters<typeof fireEvent>[0]): Promise<void> {
  await fireEvent(element, 'responderGrant', touch);
}

/** Lifts the finger `holdFinger` put on `element`, so a pressable decides whether the press was a tap or a long press. */
export async function releaseFinger(element: Parameters<typeof fireEvent>[0]): Promise<void> {
  await fireEvent(element, 'responderRelease', touch);
}
