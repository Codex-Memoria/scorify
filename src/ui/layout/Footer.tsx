import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { Column } from './Column';
import { FooterInset } from './FooterInset';
import { Row } from './Row';
import { useFooterStacked } from './useFooterStacked';
import type { Tone } from './tone';

/** A footer's actions, and the background it sits on. */
export interface FooterProps {
  /** Secondary action first, primary last: stacked, the primary stays at the bottom, under the thumb. */
  readonly children: React.ReactNode;
  readonly tone?: Extract<Tone, 'surface' | 'stage'>;
}

/** The space above the buttons, which the space under them matches on the tab bar. */
const PADDING_TOP = 'lg';
/** The space on each side of the actions, which a share of the footer's width is taken from. */
export const FOOTER_PADDING_X: SpaceToken = 'xl';

/** Bar holding the main actions of a screen, on the card colour, or transparent on the dark stage; one under the other at the largest text tier. */
export function Footer({ children, tone = 'surface' }: Readonly<FooterProps>): React.JSX.Element {
  const isOnStage = tone === 'stage';
  const th = useTheme();
  const isStacked = useFooterStacked();
  const Bar = isStacked ? Column : Row;
  return (
    <FooterInset
      ownPt={th.space.xs}
      topPt={th.space[PADDING_TOP]}
      style={{
        backgroundColor: isOnStage ? 'transparent' : th.colors.surface,
        borderTopWidth: isOnStage ? 0 : 1,
        borderTopColor: th.colors.border,
      }}
    >
      <Bar gap="md" paddingTop={PADDING_TOP} paddingX={FOOTER_PADDING_X}>
        {children}
      </Bar>
    </FooterInset>
  );
}
