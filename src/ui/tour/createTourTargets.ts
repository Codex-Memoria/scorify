import type { Rect } from '@/lib/rect';
import type { ScrollIntoView } from '@/ui/layout/scrollIntoView';
import type { Measurable } from '@/ui/layout/useRevealFocusedField';
import { windowRectOf } from '@/ui/layout/windowRectOf';

/** Where the guided tour finds the views its bubbles point at, which register themselves while they are shown. */
export interface TourTargets {
  /** Makes `view` the place of `id`, brought into sight by `scrollIntoView` when it sits in a scroll view; returns the call that withdraws it. Listeners hear of it as of a layout. */
  register(id: string, view: Measurable, scrollIntoView: ScrollIntoView | undefined): () => void;
  /** Tells the listeners that `id` was laid out again, so a bubble pointing at it measures it anew. */
  laidOut(id: string): void;
  /** Where `id` sits in the window, scrolled into sight; undefined while it is not shown or has no size. */
  measure(id: string): Promise<Rect | undefined>;
  /** Calls `listener` with the id of each target laid out again. */
  subscribe(listener: (id: string) => void): () => void;
}

interface Registration {
  readonly view: Measurable;
  readonly scrollIntoView: ScrollIntoView | undefined;
}

/** An empty set of tour targets, one per `TourTargetsProvider`. */
export function createTourTargets(): TourTargets {
  const registrations = new Map<string, Registration>();
  const listeners = new Set<(id: string) => void>();
  return {
    register(id, view, scrollIntoView) {
      const registration: Registration = { view, scrollIntoView };
      registrations.set(id, registration);
      // Its layout event may have come before it registered.
      listeners.forEach((listener) => listener(id));
      return () => {
        if (registrations.get(id) === registration) registrations.delete(id);
      };
    },
    laidOut: (id) => listeners.forEach((listener) => listener(id)),
    async measure(id) {
      const registration = registrations.get(id);
      if (!registration) return undefined;
      const rect = await (registration.scrollIntoView ?? windowRectOf)(registration.view);
      return rect.width > 0 && rect.height > 0 ? rect : undefined;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
