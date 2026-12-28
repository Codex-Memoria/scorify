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

/** When the game started. */
export interface ElapsedChipProps {
  readonly startedAt: EpochMs;
}

/** Redrawn once a minute, the finest unit the chip shows. */
const TICK_MS = 60_000;

/** How long the game has been running, as a timer pill on the dark header of its screens. */
export function ElapsedChip({ startedAt }: Readonly<ElapsedChipProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const minutes = elapsedMinutes(startedAt, useNowMs(TICK_MS));
  return (
    <View
      accessible
      role="timer"
      aria-label={tr.game.elapsedA11y(minutes)}
      style={{
        backgroundColor: th.colors.heroSoft,
        borderRadius: th.radius.pill,
        minHeight: th.size.pillSm + th.space.xs,
        paddingHorizontal: th.space.md,
        justifyContent: 'center',
      }}
    >
      <Row align="center" gap="xs">
        <Clock size={th.size.iconSm} color={th.colors.heroMuted} strokeWidth={th.stroke.bold} />
        <Score size="small" color={th.colors.onHero}>
          {tr.common.duration(minutes)}
        </Score>
      </Row>
    </View>
  );
}
