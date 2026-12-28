import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { useWindowDimensions } from 'react-native';
import type { EndTab } from '@/features/play/utils/endTabs';

/** The pager of the end screen's tabs (useEndPager). */
export interface EndPager {
  /** The pages' width: the window's. */
  readonly width: number;
  /** The tabs, left to right, as the pages follow. */
  readonly tabs: readonly EndTab[];
  readonly scroller: RefObject<ScrollViewInstance | null>;
  readonly chartPage: RefObject<ScrollViewInstance | null>;
  readonly tab: EndTab;
  /** The round marked on the chart, 0-based; the last one is read out without it. */
  readonly marked: number | undefined;
  /** Marks a round after a touch on the chart. */
  readonly setMarked: (round: number) => void;
  readonly showTab: (tab: EndTab) => void;
  /** Follows a swipe to the page at horizontal offset `x`. */
  readonly landOn: (x: number) => void;
  /** Marks a highlight's round and scrolls the chart page back to the top. */
  readonly markRound: (round: number) => void;
}

/**
 * The open tab and the pager that slides to it, and the round the highlights mark on the chart.
 * @param tabs - the tabs the screen offers, left to right.
 * @param onTabChange - runs when the player moves to another tab, by touch or by swipe.
 */
export function useEndPager(tabs: readonly EndTab[], onTabChange: (() => void) | undefined): EndPager {
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollViewInstance>(null);
  const chartPage = useRef<ScrollViewInstance>(null);
  const [tab, setTab] = useState<EndTab>('podium');
  const [marked, setMarked] = useState<number | undefined>(undefined);
  const changeTab = (next: EndTab): void => {
    if (next !== tab) onTabChange?.();
    setTab(next);
  };
  return {
    width,
    tabs,
    scroller,
    chartPage,
    tab,
    marked,
    setMarked,
    showTab: (next) => {
      changeTab(next);
      scroller.current?.scrollTo({ x: tabs.indexOf(next) * width, animated: true });
    },
    // A swipe is a shortcut: the tab follows the page it lands on.
    landOn: (x) => changeTab(tabs[Math.round(x / width)] ?? 'podium'),
    // A highlight marks its round on the chart above it, brought back into view.
    markRound: (round) => {
      setMarked(round);
      chartPage.current?.scrollTo({ y: 0, animated: true });
    },
  };
}
