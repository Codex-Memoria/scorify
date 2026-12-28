import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useServices } from './useServices';

/**
 * The time, read again on focus and on return to the foreground. A render never reads it: the React Compiler would keep the first answer,
 * and a game of yesterday would still say « today » after midnight.
 */
export function useNowMs(): number {
  const { device } = useServices();
  const [nowMs, setNowMs] = useState(() => device.nowMs());
  // useFocusEffect runs its callback again whenever it is a new function.
  useFocusEffect(useCallback(() => setNowMs(device.nowMs()), [device]));
  useEffect(() => device.lifecycle.onForeground(() => setNowMs(device.nowMs())), [device]);

  return nowMs;
}
