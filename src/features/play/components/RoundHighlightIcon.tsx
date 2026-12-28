import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Ban,
  CopyPlus,
  Crown,
  Equal,
  Flame,
  Magnet,
  Rocket,
  Star,
  TrendingDown,
  TrendingUp,
  Undo2,
  Users,
} from 'lucide-react-native';
import type { RoundHighlightId } from '@/domain/awards/roundHighlights';
import { useTheme } from '@/theme/ThemeProvider';

/** Which round highlight to draw, and in which colour. */
export interface RoundHighlightIconProps {
  readonly id: RoundHighlightId;
  readonly color: string;
}

/** The icon of each round highlight; typed on every id, so a new highlight cannot ship without one. */
const ROUND_HIGHLIGHT_ICONS: Readonly<Record<RoundHighlightId, LucideIcon>> = {
  takesLead: Crown,
  allTied: Equal,
  caughtUp: Users,
  roundStreak: Flame,
  bestRoundYet: Star,
  bigClimb: TrendingUp,
  bigDrop: TrendingDown,
  breakaway: Rocket,
  gapClosed: Magnet,
  doubleUp: CopyPlus,
  leavesLast: ArrowUpFromLine,
  newLast: ArrowDownToLine,
  reverseRound: Undo2,
  blankRound: Ban,
};

/** The icon of a round highlight, at the theme's medium icon size and regular stroke. */
export function RoundHighlightIcon({ id, color }: Readonly<RoundHighlightIconProps>): React.JSX.Element {
  const th = useTheme();
  const Icon = ROUND_HIGHLIGHT_ICONS[id];
  return <Icon size={th.size.iconMd} color={color} strokeWidth={th.stroke.regular} />;
}
