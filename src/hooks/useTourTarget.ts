import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';
import type { TourTargetId } from '@/domain/tour/tourSteps';
import { useScrollIntoView } from '@/ui/layout/ScrollIntoViewProvider';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';
import { useTourTargets } from '@/ui/tour/TourTargetsProvider';

/**
 * Makes the view that takes the returned props the place of the tour target `id`, for as long as it is shown;
 * with no id, it registers nothing.
 */
export function useTourTarget(id: TourTargetId | undefined): TourTargetProps {
  const targets = useTourTargets();
  const scrollIntoView = useScrollIntoView();
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    const view = ref.current;
    if (id === undefined || !view) return undefined;
    return targets.register(id, view, scrollIntoView);
  }, [id, targets, scrollIntoView]);
  return {
    ref,
    collapsable: false,
    onLayout: () => {
      if (id !== undefined) targets.laidOut(id);
    },
  };
}
