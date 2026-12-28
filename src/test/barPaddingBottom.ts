import { screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { HostElement } from './hostElements';

/** The bottom padding of the nearest bar around the rendered `text`, `undefined` when no ancestor sets one. */
export function barPaddingBottom(text: string): number | string | undefined {
  for (let node: HostElement | null = screen.getByText(text); node; node = node.parent) {
    const { paddingBottom } = StyleSheet.flatten(node.props.style) ?? {};
    if (paddingBottom !== undefined) return paddingBottom;
  }
  return undefined;
}
