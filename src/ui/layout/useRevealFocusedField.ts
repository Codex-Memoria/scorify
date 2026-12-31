import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import type { HostInstance, ScrollViewInstance } from 'react-native';
import { Keyboard } from 'react-native';
import { useNumberEntryControl } from '@/ui/keyboard/NumberEntryProvider';
import { scrollYToReveal } from './scrollYToReveal';
import { spanOf } from './spanOf';
import { windowRectOf } from './windowRectOf';

/** What the reveal reads of a view: where it sits in the window. */
export type Measurable = Pick<HostInstance, 'measureInWindow'>;

/** The scroll view a field is revealed in: where it sits, where its content starts, and how it scrolls. */
export interface RevealScroller extends Measurable {
  readonly getInnerViewRef: () => Measurable | null;
  readonly scrollTo: ScrollViewInstance['scrollTo'];
}

/** How a field says which block is being typed in, so the scroll view can keep it above the footer. */
export interface FocusedFieldTracker {
  readonly focus: (block: Measurable) => void;
  readonly blur: (block: Measurable) => void;
}

/** What the owner of a scroll view wires: the tracker for the fields below it, and the scroll view's layout. */
export interface FocusedFieldReveal {
  readonly tracker: FocusedFieldTracker;
  readonly onViewportLayout: () => void;
}

/**
 * Keeps the focused field's block, its counter included, above the footer once a keyboard is up, the phone's or the app's pad:
 * the native focus scroll only reveals the input, and the page makes room after `keyboardDidShow`, so the block is revealed
 * again on each layout of the viewport.
 * @param scroller - the scroll view holding the fields.
 */
export function useRevealFocusedField(scroller: RefObject<RevealScroller | null>): FocusedFieldReveal {
  const focused = useRef<Measurable | null>(null);
  const { isPadUp } = useNumberEntryControl();
  const reveal = useCallback((): void => {
    if (Keyboard.isVisible() || isPadUp()) void revealFocused(scroller, focused);
  }, [scroller, isPadUp]);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', reveal);
    return () => shown.remove();
  }, [reveal]);
  const tracker = useMemo<FocusedFieldTracker>(
    () => ({
      focus: (block) => {
        focused.current = block;
        reveal();
      },
      blur: (block) => {
        if (focused.current === block) focused.current = null;
      },
    }),
    [reveal]
  );
  return { tracker, onViewportLayout: reveal };
}

/** Scrolls down just enough for the focused block to show, when it does not already. */
async function revealFocused(scroller: RefObject<RevealScroller | null>, focused: RefObject<Measurable | null>): Promise<void> {
  const block = focused.current;
  const list = scroller.current;
  const content = list?.getInnerViewRef();
  if (!block || !list || !content) return;
  const [blockRect, viewportRect, contentRect] = await Promise.all([windowRectOf(block), windowRectOf(list), windowRectOf(content)]);
  const y = scrollYToReveal(spanOf(blockRect), spanOf(viewportRect), contentRect.y);
  // Animated, as Android clamps the offset at every frame: the viewport may not have shrunk natively when the command lands.
  if (y !== undefined) list.scrollTo({ y, animated: true });
}
