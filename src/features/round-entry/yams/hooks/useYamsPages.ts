import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import type { ParticipantId } from '@/domain/game/ids';
import type { YamsBox } from '@/domain/game/types';

/** Which page of the turn is shown: a player's, with at most one box open, or the whole sheet. */
export interface YamsPages {
  /** The player asked for, none until one is. */
  readonly shownId: ParticipantId | undefined;
  readonly openBox: YamsBox | undefined;
  readonly isOverview: boolean;
  /** Shows a player's page, with `box` open when given. */
  readonly show: (id: ParticipantId, box?: YamsBox) => void;
  /** Opens a box's values, or closes them when they are open. */
  readonly toggleBox: (box: YamsBox) => void;
  readonly closeBox: () => void;
  readonly showOverview: () => void;
  /** The page's scroll view, brought back to its top when the page changes. */
  readonly scroller: RefObject<ScrollViewInstance | null>;
}

interface Page {
  readonly shownId?: ParticipantId;
  readonly openBox?: YamsBox | undefined;
  readonly isOverview: boolean;
}

/** The pages of a Yams turn, entered player by player. */
export function useYamsPages(): YamsPages {
  const scroller = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState<Page>({ isOverview: false });
  const turnTo = (next: Page): void => {
    setPage(next);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  return {
    shownId: page.shownId,
    openBox: page.openBox,
    isOverview: page.isOverview,
    show: (shownId, openBox) => turnTo({ shownId, openBox, isOverview: false }),
    toggleBox: (box) => setPage((now) => ({ ...now, openBox: now.openBox === box ? undefined : box })),
    closeBox: () => setPage((now) => ({ ...now, openBox: undefined })),
    showOverview: () => turnTo({ ...page, openBox: undefined, isOverview: true }),
    scroller,
  };
}
