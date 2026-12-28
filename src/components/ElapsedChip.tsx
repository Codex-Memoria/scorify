import React from 'react';
import { View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { elapsedMinutes } from '@/domain/game/elapsed';
import { useNowMs } from '@/hooks/useNowMs';
import { useT } from '@/i18n';
import type { EpochMs } from '@/lib/epoch';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';

/** When the game started, and the band the chip sits on: the dark header or a card. */
export interface ElapsedChipProps {
  readonly startedAt: EpochMs;
  readonly tone?: 'hero' | 'surface';
}

/** Redrawn once a minute, the finest unit the chip shows. */
const TICK_MS = 60_000;

/** How long the game has been running, as a timer pill at the top right of its screens. */
export function ElapsedChip({ startedAt, tone = 'hero' }: Readonly<ElapsedChipProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const minutes = elapsedMinutes(startedAt, useNowMs(TICK_MS));
  const onHero = tone === 'hero';
  const ink = onHero ? th.colors.onHero : th.colors.chipText;
  return (
    <View
      accessible
      role="timer"
      aria-label={tr.game.elapsedA11y(minutes)}
      style={{
        backgroundColor: onHero ? th.colors.heroSoft : th.colors.chipBg,
        borderRadius: th.radius.pill,
        minHeight: th.size.pillSm + th.space.xs,
        paddingHorizontal: th.space.md,
        justifyContent: 'center',
      }}
    >
      <Row align="center" gap="xs">
        <Clock size={th.size.iconSm} color={onHero ? th.colors.heroMuted : th.colors.textMuted} strokeWidth={th.stroke.bold} />
        <Score size="small" color={ink}>
          {tr.common.duration(minutes)}
        </Score>
      </Row>
    </View>
  );
}
