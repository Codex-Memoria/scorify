import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** Says `message` to the screen reader at once, on both platforms: for a change made by a button, which no live region shows. */
export function announce(message: string): void {
  AccessibilityInfo.announceForAccessibility(message);
}

/** When and where a message is said. */
export interface AnnounceOptions {
  /** `shown` also says the first message, for text that appears rather than changes. */
  readonly when?: 'changed' | 'shown';
  /** `everywhere` tells Android too, for a message no live region shows, such as the dart just entered. */
  readonly where?: 'ios' | 'everywhere';
  /**
   * Waits on iOS for what VoiceOver is saying, for a message the control just used would cut off as it changes;
   * Android says it at once.
   */
  readonly queue?: boolean;
}

/**
 * Says `message` to the screen reader each time it changes. Android reads the caller's
 * accessibilityLiveRegion on its own; iOS has no live regions, so it is told here.
 */
export function useAnnounce(message: string, { when = 'changed', where = 'ios', queue = false }: AnnounceOptions = {}): void {
  const said = useRef(when === 'shown' ? '' : message);
  useEffect(() => {
    if (said.current === message) return;
    said.current = message;
    if (!message || (where === 'ios' && Platform.OS !== 'ios')) return;
    if (queue) AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue });
    else AccessibilityInfo.announceForAccessibility(message);
  }, [message, where, queue]);
}
