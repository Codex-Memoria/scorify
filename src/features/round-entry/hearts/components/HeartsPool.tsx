import React from 'react';
import { View } from 'react-native';
import { HEARTS } from '@/domain/rulesets/hearts/hearts';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** The hearts still to give out, and the seat colour of each heart already given. */
export interface HeartsPoolProps {
  readonly left: number;
  /** How many hearts are left to give out, or that all are given. */
  readonly status: string;
  readonly colors: readonly number[];
}

interface HeartTileProps {
  readonly color: number | undefined;
}

/** One heart of the pool drawn as a small tile, thirteen to a row. */
const TILE_HEIGHT_PT = 26;

/** The deal's 13 hearts as a row of tiles, each in the colour of the player it went to. */
export function HeartsPool({ left, status, colors }: Readonly<HeartsPoolProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <FormCard gap="sm">
      <Row wrap align="baseline" gap="sm">
        <Title size="titleMedium" accessibilityRole="header" style={{ flexGrow: 1 }}>
          {tr.hearts.poolTitle}
        </Title>
        <Body size="body" weight="bold" color={left === 0 ? th.colors.successText : th.colors.textMuted}>
          {status}
        </Body>
      </Row>
      <Row gap="xxs" aria-hidden>
        {Array.from({ length: HEARTS }, (_, i) => (
          <HeartTile key={i} color={colors[i]} />
        ))}
      </Row>
    </FormCard>
  );
}

/** A heart on its owner's colour, or on the empty tile while nobody took it. */
function HeartTile({ color }: Readonly<HeartTileProps>): React.JSX.Element {
  const th = useTheme();
  const owner = color === undefined ? undefined : playerColor(th, color);
  return (
    <View
      style={{
        flex: 1,
        height: TILE_HEIGHT_PT,
        borderRadius: th.radius.controlSmall,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: owner?.bg ?? th.colors.surfaceAlt,
      }}
    >
      <Body size="body" color={owner?.fg ?? th.colors.accent} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        ♥
      </Body>
    </View>
  );
}
