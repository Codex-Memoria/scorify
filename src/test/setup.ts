import { jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';

/** Shared Jest setup, run before every test file: the native modules the components touch get light stand-ins. */

// Reanimated picks its JavaScript implementation when it sees Jest on globalThis.
(globalThis as { jest?: unknown }).jest = jest;
jest.requireActual<{ setUpTests: () => void }>('react-native-reanimated').setUpTests();
// Gesture handler's own stand-ins for its native module.
jest.requireActual('react-native-gesture-handler/jestSetup');
// Gesture handler 3 asks Worklets for its UI runtime on load, which Worklets' JavaScript build has not.
jest.mock('react-native-gesture-handler/src/handlers/gestures/installUIRuntimeBindings', () => ({ installUIRuntimeBindings: () => undefined }));
jest.mock('react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings', () => ({
  installUIRuntimeBindings: () => undefined,
}));
// Gesture handler recognises Jest by NODE_ENV: a shell exporting another value hides its hook gestures from the testID registry
// and sends them to Worklets, whose JavaScript build cannot run them.
process.env.NODE_ENV = 'test';
// Gesture handler's swipeable shares values with the UI runtime as it renders: in tests a row is its content with
// its actions already uncovered beside it, and closing it does nothing.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return {
    __esModule: true,
    default: ({
      children,
      renderRightActions,
    }: {
      children: React.ReactNode;
      renderRightActions?: (progress: unknown, drag: unknown, methods: { close: () => void }) => React.ReactNode;
    }) => React.createElement(React.Fragment, null, children, renderRightActions?.(undefined, undefined, { close: () => undefined })),
  };
});
// Screens navigate through a recording stand-in (src/test/router.ts) that tests drive and read.
jest.mock('expo-router', () => jest.requireActual('@/test/router'));
jest.mock('react-native-safe-area-context', () => jest.requireActual<{ default: unknown }>('react-native-safe-area-context/jest/mock').default);
// Icons ship as ES modules Jest does not transform; any icon renders nothing in tests.
jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').iconModule());
// The chart's Skia drawing needs native bindings: light stand-ins in their own files.
jest.mock('@shopify/react-native-skia', () => jest.requireActual('@/test/skia.mock'));
jest.mock('victory-native', () => jest.requireActual('@/test/victory.mock'));
// A bundled image has no size in Jest, where Metro reads it from the file.
jest.mock('react-native/Libraries/Image/resolveAssetSource', () => jest.requireActual('@/test/resolveAssetSource.mock'));
// React Native's stand-in resolves false, a timeout of 0 ms; iOS keeps the timeout it is given.
jest.mocked(AccessibilityInfo.getRecommendedTimeoutMillis).mockImplementation((timeoutMs) => Promise.resolve(timeoutMs));
