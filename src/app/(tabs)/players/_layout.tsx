import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';

/** The players tab: the list, and a player's profile over it with the tab bar still in view. */
export default function PlayersTabLayout(): React.JSX.Element {
  const th = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.colors.bg } }} />;
}
