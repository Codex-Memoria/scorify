import React, { useRef } from 'react';
import { View } from 'react-native';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { useBringIntoSight } from '@/ui/layout/useBringIntoSight';

/** What an action of the settings tells under its rows, brought into sight as it appears: the rows may end at the bottom of the screen. */
export function SettingsNotice(notice: Readonly<NoticeContent>): React.JSX.Element {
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
