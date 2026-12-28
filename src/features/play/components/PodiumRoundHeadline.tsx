import React from 'react';
import { View } from 'react-native';
import type { PodiumHeadline } from '@/features/play/utils/podiumHeadline';
import { useTheme } from '@/theme/ThemeProvider';
import { withAlpha } from '@/theme/color';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';

/** The headline the podium shows above its steps. */
export interface PodiumRoundHeadlineProps {
  readonly headline: PodiumHeadline;
}

/** How much of the winner's colour tints the round chip, as a strong chip on the header does. */
const ROUND_CHIP_ALPHA = 0.16;

/** The round the podium stands after, what it did, and the leader's figures, centred above the steps. */
export function PodiumRoundHeadline({ headline }: Readonly<PodiumRoundHeadlineProps>): React.JSX.Element {
  const th = useTheme();
  const { stage } = th.colors;
  return (
    <Column align="center" gap="xs" paddingX="xl" paddingTop="lg">
      <View
        style={{
          paddingHorizontal: th.space.md,
          paddingVertical: th.space.xxs,
          borderRadius: th.radius.pill,
          backgroundColor: withAlpha(stage.highlight, ROUND_CHIP_ALPHA),
        }}
      >
        <Label color={stage.highlight}>{headline.after}</Label>
      </View>
      <Title size="headline" color={stage.text} accessibilityRole="header" style={{ textAlign: 'center' }}>
        {headline.title}
      </Title>
      {headline.summary ? (
        <Body size="small" color={stage.muted} style={{ textAlign: 'center' }}>
          {headline.summary}
        </Body>
      ) : null}
    </Column>
  );
}
