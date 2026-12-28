import { useEffect, useSyncExternalStore } from 'react';
import { jest } from '@jest/globals';

/**
 * Expo Router stand-in, installed for every test by src/test/setup.ts: tests set the route params
 * and the screen's focus, and read where the screen navigated on `router`.
 */

/** A navigation action, as leaving the screen sends it. */
interface Action {
  readonly type: string;
}

/** What a guard set with usePreventRemove receives: the action it held back, and `repeat` to let it go. */
interface LeaveEvent {
  readonly data: { readonly action: Action };
  readonly repeat: () => void;
}

/** The guard the screen set with usePreventRemove, when it holds leaving back. */
let leaveGuard: ((event: LeaveEvent) => void) | undefined;

/**
 * Every navigation the screen under test asked for, as Jest mocks. Going back, dismissing all or dismissing to a route passes
 * the screen's guard, if it set one, as Expo Router's do: a screen that guards its leaving must lift the guard before it leaves itself.
 */
export const router = {
  back: jest.fn(() => leave({ type: 'GO_BACK' })),
  push: jest.fn(),
  replace: jest.fn(),
  dismissAll: jest.fn(() => leave({ type: 'POP_TO_TOP' })),
  dismissTo: jest.fn((_href: string) => leave({ type: 'POP_TO' })),
};

/** Every time the screen was actually left, once its guard, if any, let the leaving go. */
export const left = jest.fn();

/** As Expo Router does, a leaving dispatched while the guard holds is held back again; `repeat` lifts the guard first. */
function leave(action: Action): void {
  const guard = leaveGuard;
  if (!guard) {
    left(action);
    return;
  }
  guard({
    data: { action },
    repeat: () => {
      leaveGuard = undefined;
      leave(action);
    },
  });
}

/** Route params as Expo Router gives them: a parameter repeated in the URL comes as a list. */
type RouteParams = Readonly<Record<string, string | readonly string[]>>;

let params: RouteParams = {};
let segments: string[] = [];
let focused = true;
const focusListeners = new Set<() => void>();
const segmentListeners = new Set<() => void>();

/** Sets the route params the screen under test reads. */
export function setParams(next: RouteParams): void {
  params = next;
}

/** Sets the route segments the screen under test reads, as the home's `['(tabs)']`; the screens reading them draw again, as on a navigation. */
export function setSegments(next: readonly string[]): void {
  segments = [...next];
  segmentListeners.forEach((notify) => notify());
}

function subscriberTo(listeners: Set<() => void>): (notify: () => void) => () => void {
  return (notify) => {
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  };
}

const subscribeSegments = subscriberTo(segmentListeners);
const subscribeFocus = subscriberTo(focusListeners);

/** Takes the screen under test out of focus or back, as navigating away from it and back does. */
export function setFocused(next: boolean): void {
  focused = next;
  focusListeners.forEach((notify) => notify());
}

/** Empties the params and the recorded navigation, and focuses the screen, for the next test. */
export function resetRouter(): void {
  params = {};
  setSegments([]);
  setFocused(true);
  leaveGuard = undefined;
  Object.values(router).forEach((navigate) => navigate.mockClear());
  left.mockClear();
  redirected.mockClear();
}

/** Leaves the screen as the back gesture or Android's back button does: through its guard, if it set one. */
export function leaveScreen(): void {
  leave({ type: 'GO_BACK' });
}

/** The recording `router`. */
export const useRouter = (): typeof router => router;
/** The params `setParams` set. */
export const useLocalSearchParams = (): RouteParams => params;
/** Runs the effect after render while the screen has the focus, and again each time it gains it back, as Expo Router does. */
export function useFocusEffect(effect: () => void | (() => void)): void {
  const isFocused = useIsFocused();
  useEffect(() => (isFocused ? effect() : undefined), [effect, isFocused]);
}
/** The focus `setFocused` set. */
export const useIsFocused = (): boolean => useSyncExternalStore(subscribeFocus, () => focused);
/** The segments `setSegments` set: the root route until a test names another. */
export const useSegments = (): string[] => useSyncExternalStore(subscribeSegments, () => segments);
/** Where a screen redirected to, as `Redirect` rendered it. */
export const redirected = jest.fn<(href: unknown) => void>();
/** Renders nothing and navigates nowhere: it only records where it would send the player, on `redirected`. */
export function Redirect({ href }: { readonly href: unknown }): null {
  useEffect(() => redirected(href), [href]);
  return null;
}
/** Holds leaving the screen back while `prevented`, handing the leaving to `onLeave` as `leaveScreen` does it. */
export function usePreventRemove(prevented: boolean, onLeave: (event: LeaveEvent) => void): void {
  useEffect(() => {
    leaveGuard = prevented ? onLeave : undefined;
    return () => {
      leaveGuard = undefined;
    };
  }, [prevented, onLeave]);
}
