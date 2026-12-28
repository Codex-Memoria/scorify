import type { RefObject } from 'react';
import type { HostInstance, LayoutChangeEvent } from 'react-native';

/** What a view spreads on itself to be a place the guided tour can point at, with no wrapper around it to change its layout. */
export interface TourTargetProps {
  readonly ref: RefObject<HostInstance | null>;
  /** Keeps Android from flattening the view away when it draws nothing itself, which would leave nothing to measure. */
  readonly collapsable: false;
  readonly onLayout: (event: LayoutChangeEvent) => void;
}
