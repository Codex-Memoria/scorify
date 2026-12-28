import React, { useEffect } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * What the tour shows while it leaves its trial game: the whole screen dimmed, taking every touch and Android's back
 * button, until the home is back and the game deleted. No bubble: the step's words may name a player already deleted.
 */
export function TourDepartureVeil(): React.JSX.Element {
  const th = useTheme();
  useEffect(() => {
    // Back would leave a screen the tour is already leaving: the way out is chosen, the veil just waits.
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, []);
  return <View style={[StyleSheet.absoluteFill, { backgroundColor: th.colors.scrim }]} collapsable={false} accessibilityViewIsModal />;
}
