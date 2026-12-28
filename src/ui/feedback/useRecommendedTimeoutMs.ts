import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * `timeoutMs` stretched to the time the phone's accessibility settings ask for messages that go away
 * on their own (Android's « Time to take action »); iOS has no such setting and keeps `timeoutMs`.
 */
export function useRecommendedTimeoutMs(timeoutMs: number): number {
  const [recommendedMs, setRecommendedMs] = useState(timeoutMs);
  useEffect(() => {
    let isCurrent = true;
    void AccessibilityInfo.getRecommendedTimeoutMillis(timeoutMs).then((ms) => {
      if (isCurrent) setRecommendedMs(ms);
    });
    return () => {
      isCurrent = false;
    };
  }, [timeoutMs]);
  return recommendedMs;
}
