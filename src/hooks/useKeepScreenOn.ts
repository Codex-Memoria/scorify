import { useEffect } from 'react';
import { KEEP_SCREEN_ON } from '@/domain/preferences';
import { usePreference } from '@/hooks/usePreference';
import { useServices } from '@/hooks/useServices';

/**
 * Keeps the screen on while `playing`, if the setting allows it, and lets it turn off again once
 * the game is over or the screen is left.
 */
export function useKeepScreenOn(playing: boolean): void {
  const { device } = useServices();
  const [setting] = usePreference(KEEP_SCREEN_ON);
  const held = playing && setting === 'on';
  useEffect(() => {
    if (!held) return;
    device.screen.hold();
    return () => device.screen.release();
  }, [device, held]);
}
