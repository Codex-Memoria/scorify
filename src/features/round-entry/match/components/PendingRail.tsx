import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Row } from '@/ui/layout/Row';

/** The demis in play between the two sides, and what the next goal is worth. */
export interface PendingRailProps {
  /** Demis in play: one marker each. */
  readonly demis: number;
  /** The line that says it, none when no demi is in play. */
  readonly text: string | undefined;
}

const DEMI_MARKER_PT = 22;
/** Room for the markers and the line, kept when none is in play so the lanes do not jump. */
const RAIL_MIN_HEIGHT_PT = 24;

/** The demis in play as markers between the sides, with the line that gives the next goal's value. */
export function PendingRail({ demis, text }: Readonly<PendingRailProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Row align="center" justify="center" gap="sm" style={{ minHeight: RAIL_MIN_HEIGHT_PT }} accessibilityLiveRegion="polite">
      {Array.from({ length: demis }, (_, i) => (
        <View
          key={i}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{
            minWidth: DEMI_MARKER_PT,
            minHeight: DEMI_MARKER_PT,
            flexShrink: 0,
            paddingHorizontal: th.space.xs,
            borderRadius: th.radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: th.colors.medalOnSurface.gold,
          }}
        >
          <Body size="footnote" weight="bold" color={th.colors.surface}>
            ½
          </Body>
        </View>
      ))}
      {text ? (
        <View style={{ flexShrink: 1 }}>
          <Body size="callout" weight="medium" tone="page">
            {text}
          </Body>
        </View>
      ) : null}
    </Row>
  );
}
