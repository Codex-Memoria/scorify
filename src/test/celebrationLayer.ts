import type { LayoutChangeEvent } from 'react-native';
import { act, screen } from '@testing-library/react-native';
import type { HostElement } from './hostElements';
import { hostChildren } from './hostElements';

/** The celebration's layer, hidden from screen readers: only a query that includes hidden elements finds it. */
export const celebrationLayer = (): HostElement => screen.getByTestId('celebration', { includeHiddenElements: true });

/** Lays the layer out as a phone does. fireEvent skips a view that takes no touch, so its handler is called itself. */
export async function layOutCelebration(): Promise<void> {
  const onLayout = celebrationLayer().props.onLayout as (event: Pick<LayoutChangeEvent, 'nativeEvent'>) => void;
  await act(() => onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } }));
}

/** The halos a laid-out celebration draws behind its winners: one per winner it lights. */
export function haloCount(): number {
  const count = (element: HostElement): number =>
    (element.type === 'RNSVGCircle' ? 1 : 0) + hostChildren(element).reduce((sum, child) => sum + count(child), 0);
  return count(celebrationLayer());
}
