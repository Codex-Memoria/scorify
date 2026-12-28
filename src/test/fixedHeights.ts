import { StyleSheet } from 'react-native';
import type { screen } from '@testing-library/react-native';

/** A rendered tree, as `toJSON()` gives it: one root, several, or nothing. */
type Rendered = ReturnType<typeof screen.toJSON>;
/** One host element of it. */
type HostNode = Exclude<Rendered, null | readonly unknown[]>;

/** The text a node shows, its nested text included. */
function textOf(node: HostNode | string): string {
  if (typeof node === 'string') return node;
  return node.children.map(textOf).join('');
}

/**
 * Texts and fields drawn in a box of fixed height whose text neither caps its scale nor shrinks to
 * fit: at a font scale of 2 it would spill out of the box or be cut.
 */
export function textsInFixedHeights(rendered: Rendered): string[] {
  const found: string[] = [];
  const visit = (node: HostNode | string, boxed: boolean): void => {
    if (typeof node === 'string') return;
    const style = StyleSheet.flatten(node.props.style as Parameters<typeof StyleSheet.flatten>[0]) ?? {};
    const fixed = boxed || typeof style.height === 'number';
    if (node.type === 'Text' || node.type === 'TextInput') {
      const capped = typeof node.props.maxFontSizeMultiplier === 'number' || node.props.adjustsFontSizeToFit === true;
      if (fixed && !capped) found.push(textOf(node) || String(node.props.placeholder ?? node.props.accessibilityLabel ?? node.type));
      return;
    }
    for (const child of node.children) visit(child, fixed);
  };
  for (const root of [rendered].flat()) if (root) visit(root, false);
  return found;
}
