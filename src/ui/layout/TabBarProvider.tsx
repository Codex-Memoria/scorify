import React, { createContext, useContext } from 'react';

interface TabBarProviderProps {
  readonly children: React.ReactNode;
}

const TabBarContext = createContext(false);

/** Marks the screens below as sitting on the tab bar, which already clears the home indicator under them. */
export function TabBarProvider({ children }: Readonly<TabBarProviderProps>): React.JSX.Element {
  return <TabBarContext.Provider value>{children}</TabBarContext.Provider>;
}

/** Whether the screen sits on the tab bar, so that its footer need not clear the home indicator again. */
export function useIsOnTabBar(): boolean {
  return useContext(TabBarContext);
}
