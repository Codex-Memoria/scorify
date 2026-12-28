import { useRouteParam } from '@/hooks/useRouteParam';

/** The 1-based index of the round the route's `edit` param asks to correct, undefined when there is none. */
export function useEditedRound(): number | undefined {
  const edit = useRouteParam('edit');
  return edit === undefined ? undefined : Number(edit);
}
