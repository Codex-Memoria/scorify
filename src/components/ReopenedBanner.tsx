import React from 'react';
import type { ReopenedNoticeText } from '@/hooks/useReopenedNotice';
import type { ScreenNoticeProps } from './ScreenNotice';
import { ScreenNotice } from './ScreenNotice';

/** Why the game plays on, and who sets the margins of the banner. */
export type ReopenedBannerProps = ReopenedNoticeText & Pick<ScreenNoticeProps, 'flush'>;

/** « La partie reprend », with why: a polite text with no action and no timer. */
export function ReopenedBanner({ title, message, flush = false }: Readonly<ReopenedBannerProps>): React.JSX.Element {
  return <ScreenNotice kind="info" title={title} message={message} flush={flush} />;
}
