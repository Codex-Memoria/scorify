import { useEffect, useRef } from 'react';
import { useSegments } from 'expo-router';
import { useServices } from '@/hooks/useServices';

const END_ROUTE = 'game/[id]/end';
const HOME_ROUTE = '(tabs)';

/**
 * Requests the store review, when it is due, as the home comes back from an end screen: the game is over and nothing is
 * being typed. Runs at the root, the only place that sees both screens.
 */
export function useReviewRequest(): void {
  const { feedback, errors } = useServices();
  const route = useSegments().join('/');
  const previousRoute = useRef(route);
  useEffect(() => {
    const isBackFromEnd = previousRoute.current === END_ROUTE && route === HOME_ROUTE;
    previousRoute.current = route;
    if (isBackFromEnd) feedback.requestDueReview().catch(errors.record);
  }, [route, feedback, errors]);
}
