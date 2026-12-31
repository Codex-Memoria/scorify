import { useEffect, useEffectEvent, useState } from 'react';
import type { PressableProps } from './Pressable';

/** The wait after the first step of a held button: slow enough to let go on the value read. */
const FIRST_WAIT_MS = 300;

/** The shortest wait, ten steps a second: a finger takes about 250 ms to let go, so the value runs two or three steps past the one aimed at. */
const SHORTEST_WAIT_MS = 100;

/** What each wait keeps of the one before it: full speed comes after eleven steps, in about two seconds. */
const WAIT_RATIO = 0.9;

/** What a button takes to step while held, beside its own `onPress`: React Native leaves that one out of a long press. */
type HeldStepProps = Required<Pick<PressableProps, 'onLongPress' | 'onPressOut'>>;

/**
 * Steps again and again while a button is held, faster and faster, until it is let go or disabled.
 * @param onStep - one step, always the last one rendered, so that it starts from the value the previous one left.
 * @param disabled - whether the value has reached its bound.
 */
export function useHeldStep(onStep: () => void, disabled: boolean): HeldStepProps {
  const [isHeld, setIsHeld] = useState(false);
  const step = useEffectEvent(onStep);
  useEffect(() => {
    if (!isHeld || disabled) return undefined;

    let timer: ReturnType<typeof setTimeout>;
    const stepThenWait = (waitMs: number): void => {
      step();
      timer = setTimeout(() => stepThenWait(Math.max(SHORTEST_WAIT_MS, waitMs * WAIT_RATIO)), waitMs);
    };
    stepThenWait(FIRST_WAIT_MS);

    return () => clearTimeout(timer);
  }, [isHeld, disabled]);

  return { onLongPress: () => setIsHeld(true), onPressOut: () => setIsHeld(false) };
}
