import React from 'react';
import { View } from 'react-native';
import type { VisitStatus } from '@/features/round-entry/darts/utils/visitView';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { useAnnounce } from '@/ui/feedback/useAnnounce';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** What the visit so far comes to, and what a screen reader hears as it goes. */
export interface VisitStatusPanelProps {
  readonly status: VisitStatus;
  readonly announcement: string;
  /** Whether the visit takes no more darts, the keys going dim as it is announced. */
  readonly closed: boolean;
}

interface RouteChipProps {
  readonly text: string;
  readonly isFirst: boolean;
}

interface PanelLook {
  readonly bg: string;
  readonly fg: string;
}

/** « Reste 81 · 2 fléchettes » and the ways to finish, on the warning colours for a bust and the gain's for a finish. */
export function VisitStatusPanel({ status, announcement, closed }: Readonly<VisitStatusPanelProps>): React.JSX.Element {
  const th = useTheme();
  const look = panelLook(th, status.tone);
  // Queued as the visit closes, the keys going dim would cut « Reste 41 : valide la volée » off; a dart
  // within the visit cuts in, rather than wait behind the one before it.
  useAnnounce(announcement, { where: 'everywhere', queue: closed });
  return (
    <Column accessible accessibilityLabel={status.label} gap="sm" padding="md" style={{ borderRadius: th.radius.card, backgroundColor: look.bg }}>
      <Row justify="space-between" align="baseline" gap="sm" wrap>
        <Body weight="bold" color={look.fg}>
          {status.text}
        </Body>
        {status.note ? (
          <Body size="footnote" muted>
            {status.note}
          </Body>
        ) : null}
      </Row>
      {status.routesTitle ? (
        <Body size="footnote" weight="bold">
          {status.routesTitle}
        </Body>
      ) : null}
      {status.routes.length > 0 ? (
        <Row wrap gap="xs">
          {status.routes.map((text, i) => (
            <RouteChip key={text} text={text} isFirst={i === 0} />
          ))}
        </Row>
      ) : null}
    </Column>
  );
}

function panelLook(th: Theme, tone: VisitStatus['tone']): PanelLook {
  if (tone === 'danger') return { bg: th.colors.warningBg, fg: th.colors.warningText };
  if (tone === 'success') return { bg: th.colors.gain.bg, fg: th.colors.gain.fg };
  return { bg: th.colors.primaryTint, fg: th.colors.text };
}

/** A way to finish or to set one up; the first, as the checkout charts rank them, is the one to aim for. */
function RouteChip({ text, isFirst }: Readonly<RouteChipProps>): React.JSX.Element {
  const th = useTheme();
  const look = isFirst ? th.colors.selected : { bg: th.colors.surface, fg: th.colors.text };
  return (
    <View style={{ paddingHorizontal: th.space.sm, paddingVertical: th.space.xxs, borderRadius: th.radius.pill, backgroundColor: look.bg }}>
      <Score size="callout" color={look.fg}>
        {text}
      </Score>
    </View>
  );
}
