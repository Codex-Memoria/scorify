import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { Check, Info, TriangleExclamationPoint } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import type { BannerAction } from './Banner';
import { Banner } from './Banner';

/** What a notice tells: a thing done, a thing to know, or a thing that went wrong or was lost. */
export type NoticeKind = 'success' | 'info' | 'warning';

/** A notice's kind, its message, its title when it has one, and what the player can do about it. */
export interface NoticeBannerProps {
  readonly kind: NoticeKind;
  /** Set apart above the message, and said first. */
  readonly title?: string;
  readonly message: string;
  /** Closing it, or taking back what it tells of. */
  readonly action?: BannerAction;
}

/** What a notice says, without its action: what a screen holds until the player moves on. */
export type NoticeContent = Pick<NoticeBannerProps, 'kind' | 'title' | 'message'>;

/** Puts a notice up in its screen, or takes the one up down when given none. */
export type ShowNotice = (notice: NoticeContent | undefined) => void;

/** What a kind looks like: its icon, and the tone and role of its banner. */
interface NoticeLook {
  readonly icon: LucideIcon;
  readonly tone: 'dark' | 'warning';
  readonly role: 'text' | 'alert';
}

const LOOKS: Readonly<Record<NoticeKind, NoticeLook>> = {
  success: { icon: Check, tone: 'dark', role: 'text' },
  info: { icon: Info, tone: 'dark', role: 'text' },
  warning: { icon: TriangleExclamationPoint, tone: 'warning', role: 'alert' },
};

/**
 * What a screen tells the player inside itself: said as it appears by screen readers, with no timer.
 * A thing done or to know is a polite text on the header colour; a loss or a failure is an alert on the warning colours.
 */
export function NoticeBanner({ kind, title, message, action }: Readonly<NoticeBannerProps>): React.JSX.Element {
  const th = useTheme();
  const { icon: Icon, tone, role } = LOOKS[kind];
  const ink = tone === 'dark' ? th.colors.onHero : th.colors.warningText;
  return (
    <Banner
      tone={tone}
      role={role}
      size="callout"
      icon={<Icon size={th.size.iconLg} color={tone === 'dark' ? th.colors.stage.highlight : ink} strokeWidth={th.stroke.bold} />}
      label={title ? `${title}. ${message}` : message}
      action={action}
    >
      {title ? (
        <Body size="callout" weight="bold" color={ink}>
          {title}
          {'\n'}
        </Body>
      ) : null}
      {message}
    </Banner>
  );
}
