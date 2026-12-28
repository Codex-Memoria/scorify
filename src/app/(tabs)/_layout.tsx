import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '@/components/TabBar';
import { useTheme } from '@/theme/ThemeProvider';
import { TabBarProvider } from '@/ui/layout/TabBarProvider';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

/** The home, players, games and history tabs under the app's tab bar. */
export default function TabsLayout(): React.JSX.Element {
  const th = useTheme();
  return (
    <TabBarProvider>
      {/* Tabs not shown are frozen: saving a round would otherwise re-render every list already opened
          in another tab. A frozen tab catches up when it is shown again. */}
      <Tabs tabBar={renderTabBar} screenOptions={{ headerShown: false, freezeOnBlur: true, sceneStyle: { backgroundColor: th.colors.bg } }}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="players" />
        <Tabs.Screen name="games" />
        <Tabs.Screen name="history" />
      </Tabs>
    </TabBarProvider>
  );
}

// Expo Router calls `tabBar` as a function; it hands over to a component so the bar can use hooks.
function renderTabBar(props: BottomTabBarProps): React.JSX.Element {
  return <TabBar {...props} />;
}
