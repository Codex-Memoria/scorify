import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useServices } from './useServices';

/**
 * The time, read again on focus, on return to the foreground and, with `tickMs`, at that interval. A render never reads it: the React
 * Compiler would keep the first answer, and a game of yesterday would still say « today » after midnight.
 */
export function useNowMs(tickMs?: number): number {
  const { device } = useServices();
  const [nowMs, setNowMs] = useState(() => device.nowMs());
  // useFocusEffect runs its callback again whenever it is a new function.
  useFocusEffect(useCallback(() => setNowMs(device.nowMs()), [device]));
  useEffect(() => device.lifecycle.onForeground(() => setNowMs(device.nowMs())), [device]);
  useEffect(() => {
    if (tickMs === undefined) return undefined;
    // Re-armed after each read: a timeout, as the reduced-motion test keeps intervals for animations only.
    const timer = setTimeout(() => setNowMs(device.nowMs()), tickMs);
    return () => clearTimeout(timer);
  }, [device, tickMs, nowMs]);
  return nowMs;
}
