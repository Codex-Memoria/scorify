import React from 'react';
import { Share2 } from 'lucide-react-native';
import type { SpokenLine } from '@/features/play/utils/spokenLine';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Chip } from '@/ui/display/Chip';
import { IconButton } from '@/ui/buttons/IconButton';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** Why the game ended, what it was and how long it took, and what sharing it does. */
export interface EndTopBarProps {
  readonly reason: string;
  /** The game, the rounds played and the time taken (endSummary). */
  readonly summary: SpokenLine;
  /** The game and its time alone, the header's one line at the largest text tier (endShortSummary). */
  readonly shortSummary: SpokenLine;
  readonly onShare: () => void;
}

/**
 * The end screen's header: why the game ended, in a pill, and the share button, then the game, its
 * rounds and its time. At the largest text tier one line, for the header not to wrap: the game and its time,
 * the reason and the rounds left to the rounds tab.
 */
export function EndTopBar({ reason, summary, shortSummary, onShare }: Readonly<EndTopBarProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const scale = useTextScale();
  const share = (
    <IconButton label={tr.share.button} onPress={onShare}>
      <Share2 size={th.size.iconLg} color={th.colors.stage.text} strokeWidth={th.stroke.regular} />
    </IconButton>
  );
  if (scale === 'largest') {
    return (
      <Row align="center" justify="space-between" gap="sm">
        <Body weight="bold" color={th.colors.stage.text} accessibilityLabel={shortSummary.a11y} style={{ flexShrink: 1 }}>
          {shortSummary.text}
        </Body>
        {share}
      </Row>
    );
  }
  return (
    <Column gap="xs">
      <Row align="center" justify="space-between">
        <Chip tone="hero" strong label={reason} />
        {share}
      </Row>
      <Body size="small" color={th.colors.stage.muted} accessibilityLabel={summary.a11y}>
        {summary.text}
      </Body>
    </Column>
  );
}
