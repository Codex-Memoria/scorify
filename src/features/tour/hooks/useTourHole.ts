import { useEffect, useEffectEvent, useState } from 'react';
import type { HeldLayerState } from '@/domain/tour/tourLayerState';
import type { TourTargetId } from '@/domain/tour/tourSteps';
import type { Rect } from '@/lib/rect';
import { useTourTargets } from '@/ui/tour/TourTargetsProvider';

/**
 * What the bubble has to be ready in, both at once: READY_MS, a second, and READY_FRAMES drawn frames. Back from the
 * settings, Android draws the home again only at the end of the stack's pop, some 350 ms, and its target measures as an
 * empty rectangle until then. The time alone would give up on a thread that stalled before it drew anything; the frames
 * alone are half a second at 120 Hz.
 */
const READY_MS = 1000;
const READY_FRAMES = 60;

/**
 * Where the target sits in the window, undefined until it has a size; `blocked` mode only waits, and in both modes
 * `onUnreachable` is called once if READY_MS and READY_FRAMES frames pass without one.
 * @param target - the element to wait for; none while the step has nothing to show yet, which starts no wait: the time and
 * the frames are counted from the moment it has one.
 */
export function useTourHole(target: TourTargetId | undefined, mode: HeldLayerState, onUnreachable: () => void): Rect | undefined {
  const targets = useTourTargets();
  const [hole, setHole] = useState<Rect | undefined>(undefined);
  const isBubble = mode === 'bubble';
  // An event, not a dependency: a caller's new callback on each render must not start the measures over.
  const giveUp = useEffectEvent(onUnreachable);
  useEffect(() => {
    if (target === undefined) return undefined;
    let isCancelled = false;
    let frame: number | undefined;
    const measureAndStore = async (): Promise<Rect | undefined> => {
      // A blocked layer measures nothing: the target is still mounted under the screen on top and may return a rectangle.
      const rect = isBubble ? await targets.measure(target) : undefined;
      if (!isCancelled && rect) setHole(rect);
      return rect;
    };
    const startedAtMs = performance.now();
    const retryUntilSized = (framesLeft: number): void => {
      void measureAndStore().then((rect) => {
        if (isCancelled || rect) return;
        if (framesLeft > 0 || performance.now() - startedAtMs < READY_MS) frame = requestAnimationFrame(() => retryUntilSized(framesLeft - 1));
        else giveUp();
      });
    };
    retryUntilSized(READY_FRAMES);
    const unsubscribe = targets.subscribe((id) => {
      if (id === target) void measureAndStore();
    });
    return () => {
      isCancelled = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, [targets, target, isBubble]);
  return isBubble ? hole : undefined;
}
