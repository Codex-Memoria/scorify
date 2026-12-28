import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useIsFocused } from 'expo-router';

/**
 * Makes Android's back button and gesture run `onBack` instead of leaving, while `isActive` and the
 * screen is focused: tabs stay mounted, so a hold kept on a hidden one would swallow Back elsewhere.
 */
export function useBackPress(isActive: boolean, onBack: () => void): void {
  const isFocused = useIsFocused();
  const isHolding = isActive && isFocused;
  useEffect(() => {
    if (!isHolding) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [isHolding, onBack]);
}
