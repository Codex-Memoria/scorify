import { jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';
import type { screen } from '@testing-library/react-native';
import type { HostElement } from './hostElements';

/**
 * Whether an element sits inside a screen-reader element, a button or a pressable backdrop: iOS reads
 * that ancestor as one and never reaches what it holds.
 */
export function isGroupedByAncestor(element: HostElement): boolean {
  for (let node = element.parent; node; node = node.parent) {
    if (node.props.accessible === true || node.props.accessibilityRole === 'button' || node.props.role === 'button') return true;
  }
  return false;
}

/**
 * The modal view holding `element`: the one a screen reader's escape gesture goes to. It is not an
 * accessibility element itself (iOS would read it as one), so no role query finds it.
 */
export function modalOf(element: HostElement): HostElement {
  for (let node: HostElement | null = element; node; node = node.parent) {
    if (node.props.accessibilityViewIsModal === true) return node;
  }
  throw new Error('The element is in no view marked accessibilityViewIsModal');
}

/** The tour's layers on screen: full-screen views, modal for a screen reader, that hold the touches. */
export const modalLayers = (shown: typeof screen): HostElement[] =>
  shown.container.queryAll((node) => node.props.accessibilityViewIsModal === true && node.props.collapsable === false);

/** The native modal holding `element`: what the system's Back button and the entry animation belong to. */
export function modalHostOf(element: HostElement): HostElement {
  for (let node: HostElement | null = element; node; node = node.parent) {
    if (typeof node.props.onRequestClose === 'function') return node;
  }
  throw new Error('The element is in no native modal (no ancestor with onRequestClose)');
}

/** What the system's Back button calls for the modal holding `element`. */
export const requestCloseOf = (element: HostElement): (() => void) => modalHostOf(element).props.onRequestClose as () => void;

/**
 * What the system calls once the modal holding `element` is on screen. Read off the native modal,
 * not fired as an event: an event would also reach a wrapper's own `onShow` prop that never got to it.
 */
export const showOf = (element: HostElement): (() => void) => modalHostOf(element).props.onShow as () => void;

/** The dialogs open on screen, each a native modal: a dialog's panel is no accessibility element, so no role query finds it. */
export function openDialogs(shown: typeof screen): HostElement[] {
  return shown.container.queryAll((node) => typeof node.props.onRequestClose === 'function', { matchDeepestOnly: true });
}

/** What screen readers are told once this is called, as the test runs on iOS; the calling file restores its mocks after each test. */
export function heardAnnouncements(): readonly string[] {
  const said: string[] = [];
  const hear = (message: string): number => said.push(message);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(hear);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(hear);
  return said;
}

/** The names of the radio buttons on screen that sit in no radio group: a screen reader reads them without their question. */
export function radiosOutsideGroups(shown: typeof screen): string[] {
  const inGroup = (node: HostElement): boolean => {
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (parent.props.accessibilityRole === 'radiogroup' || parent.props.role === 'radiogroup') return true;
    }
    return false;
  };
  return shown
    .queryAllByRole('radio')
    .filter((radio) => !inGroup(radio))
    .map((radio) => String(radio.props.accessibilityLabel ?? radio.props['aria-label'] ?? '(no explicit name)'));
}

/**
 * The names given to more than one button on screen: voice control asks which one is meant, and a
 * screen reader reads two alike. Only explicit names count; a button named by its text is not here.
 */
export function repeatedButtonNames(shown: typeof screen): string[] {
  const names = shown
    .queryAllByRole('button')
    .map((button) => button.props.accessibilityLabel ?? button.props['aria-label'])
    .filter((name): name is string => typeof name === 'string' && name !== '');
  return [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
}
