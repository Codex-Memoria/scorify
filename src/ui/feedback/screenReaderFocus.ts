import type { HostInstance } from 'react-native';
import { AccessibilityInfo } from 'react-native';

/** Moves VoiceOver or TalkBack to `element`, as a dialog's title when it opens. */
export function moveScreenReaderFocusTo(element: HostInstance | null): void {
  if (element) AccessibilityInfo.sendAccessibilityEvent(element, 'focus');
}
