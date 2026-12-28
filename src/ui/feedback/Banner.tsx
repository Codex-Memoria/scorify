import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { TextSize } from '@/theme/scale';
import { TextLink } from '@/ui/buttons/TextLink';
import { FlexBox } from '@/ui/layout/FlexBox';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { useAnnounce } from './useAnnounce';

/** The roles of a banner: Android's native `accessibilityRole` takes both. */
export type BannerRole = 'alert' | 'text';

/** What a banner offers to do: close itself, take back what it tells of. */
export interface BannerAction {
  readonly label: string;
  readonly onPress: () => void;
}

/** A banner's icon and message, on the warning colours or on the dark header colour. */
export interface BannerProps {
  readonly icon: React.ReactNode;
  /** The message as screen readers say it: the children may set parts of it apart, as a score. */
  readonly label: string;
  readonly children: React.ReactNode;
  readonly tone?: 'warning' | 'dark';
  /**
   * `alert` for a warning, `text` for a banner that only informs; either is a polite live region unless `announcement` is set.
   * Only roles Android accepts: it throws on `status` and the like, which the JS types let through.
   */
  readonly role?: BannerRole;
  /** Said once when the banner appears, for a `label` that changes as the player types; `label` is read on focus. */
  readonly announcement?: string;
  readonly size?: TextSize;
  /** A button beside the message, a target of its own: the message is one element for screen readers, which would hide a button inside it. */
  readonly action?: BannerAction | undefined;
}

/** A message that alerts the player inside a screen, said by screen readers as it appears. */
export function Banner({
  icon,
  label,
  children,
  tone = 'warning',
  role = 'alert',
  announcement,
  size = 'small',
  action,
}: Readonly<BannerProps>): React.JSX.Element {
  const th = useTheme();
  const isDark = tone === 'dark';
  // At the largest text size (decision 0014) an action beside the message would leave it a column of a few letters.
  const isStacked = useTextScale() === 'largest' && action !== undefined;
  // A label that changes is not a live region: Android would say every change, so the announcement is made once, on both platforms.
  useAnnounce(announcement ?? label, { when: 'shown', where: announcement === undefined ? 'ios' : 'everywhere' });
  return (
    <FlexBox
      direction={isStacked ? 'column' : 'row'}
      align={isStacked ? 'stretch' : 'center'}
      gap="md"
      padding="md"
      style={{ borderRadius: th.radius.card, backgroundColor: isDark ? th.colors.hero : th.colors.warningBg }}
    >
      <Row
        accessible
        accessibilityRole={role}
        accessibilityLabel={label}
        accessibilityLiveRegion={announcement === undefined ? 'polite' : 'none'}
        align="center"
        gap="md"
        flex={isStacked ? 0 : 1}
      >
        {icon}
        <Body size={size} color={isDark ? th.colors.onHero : th.colors.warningText} style={{ flex: 1 }}>
          {children}
        </Body>
      </Row>
      {action ? (
        <Row justify={isStacked ? 'flex-end' : undefined}>
          <TextLink label={action.label} onPress={action.onPress} size={size} tone={isDark ? 'hero' : 'warning'} />
        </Row>
      ) : null}
    </FlexBox>
  );
}
