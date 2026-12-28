import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { HostInstance } from 'react-native';
import { AccessibilityInfo, Platform } from 'react-native';
import { moveScreenReaderFocusTo } from '@/ui/feedback/screenReaderFocus';

// Only its identity matters: the event is sent for this very object.
const element: HostInstance = Object.create(null);
// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const send = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

beforeEach(() => {
  send.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('moveScreenReaderFocusTo', () => {
  it.each(['ios', 'android'] as const)('sends a focus event for the element on %s', (os) => {
    jest.replaceProperty(Platform, 'OS', os);

    moveScreenReaderFocusTo(element);

    expect(send.mock.calls).toEqual([[element, 'focus']]);
  });

  it('does nothing when there is no element to focus', () => {
    moveScreenReaderFocusTo(null);

    expect(send).not.toHaveBeenCalled();
  });
});
