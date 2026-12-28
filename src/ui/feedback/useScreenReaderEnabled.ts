import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Whether VoiceOver or TalkBack is running, followed as the player turns it on or off. */
export function useScreenReaderEnabled(): boolean {
  const [isEnabled, setIsEnabled] = useState(false);
  useEffect(() => {
    let isCurrent = true;
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setIsEnabled);
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => {
      if (isCurrent) setIsEnabled(on);
    });
    return () => {
      isCurrent = false;
      subscription.remove();
    };
  }, []);
  return isEnabled;
}
