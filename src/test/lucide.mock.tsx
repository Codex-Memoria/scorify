import React from 'react';
import { View } from 'react-native';

interface IconProps {
  readonly size: number;
  readonly testID: string;
}

/** The testID of the check drawn by `tickIcons`. */
export const TICK_ICON_ID = 'tick-icon';

/** An icon stand-in that keeps the size and the testID it is given, for tests that assert them. */
export function Icon({ size, testID }: Readonly<IconProps>): React.JSX.Element {
  return <View testID={testID} style={{ width: size }} />;
}

/** The testID of the chevron drawn by `chevronIcons`. */
export const CHEVRON_ICON_ID = 'chevron-icon';

/** An icon component that draws a view of the size it is given, findable by `testID`. */
function findableIcon(testID: string): (props: Readonly<Pick<IconProps, 'size'>>) => React.JSX.Element {
  return function FindableIcon({ size }) {
    return <Icon size={size} testID={testID} />;
  };
}

/** The icon module of `lucide-react-native` for tests: the `overrides` are the icons it names, every other icon draws nothing. */
export function iconModule(overrides: Readonly<Record<string, unknown>> = {}): Readonly<Record<string, unknown>> {
  const Blank = (): null => null;
  // The app's own icons are made by `createLucideIcon` as their modules load: each draws nothing too.
  const createLucideIcon = (): typeof Blank => () => null;
  return new Proxy(
    { __esModule: true, createLucideIcon, ...overrides },
    { get: (target, key) => (key in target ? target[key as keyof typeof target] : Blank) }
  );
}

/** The icon module for tests that look for a check: the check is findable, every other icon draws nothing. */
export const tickIcons: Readonly<Record<string, unknown>> = iconModule({ Check: findableIcon(TICK_ICON_ID) });

/** The icon module for tests that look for a right chevron: it is findable, every other icon draws nothing. */
export const chevronIcons: Readonly<Record<string, unknown>> = iconModule({ ChevronRight: findableIcon(CHEVRON_ICON_ID) });
