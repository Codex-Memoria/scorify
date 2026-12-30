import React, { useRef } from 'react';
import { View } from 'react-native';
import { useBringIntoSight } from '@/ui/layout/useBringIntoSight';
import type { NoticeContent } from './NoticeBanner';
import { NoticeBanner } from './NoticeBanner';

/** A notice under the button it answers, brought into sight as it appears: the button may be at the bottom of what the page shows. */
export function NoticeInSight(notice: Readonly<NoticeContent>): React.JSX.Element {
  const { viewRef, bringIntoSight } = useBringIntoSight();
  const wasShown = useRef(false);
  // Once: a new language or text size lays the page out again, which must not take the user away from where they scrolled.
  const showOnce = (): void => {
    if (wasShown.current) return;
    wasShown.current = true;
    bringIntoSight();
  };
  return (
    <View ref={viewRef} collapsable={false} onLayout={showOnce}>
      <NoticeBanner {...notice} />
    </View>
  );
}
