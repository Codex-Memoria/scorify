import React from 'react';
import { useT } from '@/i18n';
import { ScreenNotice } from '@/components/ScreenNotice';
import type { Rules } from '@/domain/game/types';
import { roundWordingOf } from '@/utils/roundWording';

/** The round the banner tells about. */
export interface RoundSavedBannerProps {
  /** The 1-based number of the round just saved. */
  readonly round: number;
  /** The game's rules, which say how its rounds are named. */
  readonly rules: Readonly<Pick<Rules, 'calculator'>>;
}

/** « Tour 6 enregistré », between the board and the footer: told as a polite live region, without an action, a timer or the focus. */
export function RoundSavedBanner({ round, rules }: Readonly<RoundSavedBannerProps>): React.JSX.Element {
  const tr = useT();
  return <ScreenNotice kind="success" message={roundWordingOf(tr, rules).saved(round)} />;
}
