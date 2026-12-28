import { afterEach, beforeEach, jest } from '@jest/globals';
import { BackHandler } from 'react-native';

/** Android's back button, as the calling file's tests press it. */
export interface BackButton {
  /** Presses it as the system does: the latest handler first, none after one that takes it. Whether one took it. */
  press(): boolean;
}

type BackPress = Parameters<typeof BackHandler.addEventListener>[1];

/** Replaces `BackHandler`, which does nothing off Android, for the calling file's tests, and returns the button to press. */
export function installBackButton(): BackButton {
  const handlers: BackPress[] = [];
  let spy: jest.Spied<typeof BackHandler.addEventListener> | undefined;
  beforeEach(() => {
    handlers.length = 0;
    spy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
      handlers.push(handler);
      return {
        remove: () => {
          const index = handlers.indexOf(handler);
          if (index !== -1) handlers.splice(index, 1);
        },
      };
    });
  });
  afterEach(() => {
    spy?.mockRestore();
  });
  const event = new Event('hardwareBackPress');
  return { press: () => [...handlers].reverse().some((handler) => handler(event) === true) };
}
