import { StyleSheet } from 'react-native';
import type { TestInstance } from 'test-renderer';

/** A host element, as the queries of Testing Library return it. */
export type HostElement = TestInstance;

/** The host children of an element, without the text nodes. */
export function hostChildren(element: HostElement): HostElement[] {
  return element.children.filter((child): child is HostElement => typeof child !== 'string');
}

/** The style of a host element, flattened; empty for an element that has none. */
export function styleOf(element: HostElement): Record<string, unknown> {
  return StyleSheet.flatten(element.props.style) ?? {};
}
