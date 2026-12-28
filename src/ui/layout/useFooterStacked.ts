import { useTextScale } from './useTextScale';

/** Whether a footer's actions go one under the other: side by side, their words break at the largest text tier (decision 0014). */
export function useFooterStacked(): boolean {
  return useTextScale() === 'largest';
}
