import React from 'react';
import type { NoticeBannerProps } from '@/ui/feedback/NoticeBanner';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { Column } from '@/ui/layout/Column';

/** What a screen's notice says, what a NoticeBanner takes, and who sets its margins. */
export type ScreenNoticeProps = NoticeBannerProps & {
  /** Sits among the content of a padded screen, adding no margin of its own. */
  readonly flush?: boolean;
};

/** A notice set in the screen's margins, between its board and its footer, or flush in its content. */
export function ScreenNotice({ flush = false, ...notice }: Readonly<ScreenNoticeProps>): React.JSX.Element {
  // Rest, not named props: forwarding an absent title or action as undefined fails exactOptionalPropertyTypes.
  const banner = <NoticeBanner {...notice} />;
  if (flush) return banner;
  return (
    <Column paddingX="xl" paddingBottom="md">
      {banner}
    </Column>
  );
}
