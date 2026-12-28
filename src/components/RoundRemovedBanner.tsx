import React from 'react';
import type { Rules } from '@/domain/game/types';
import type { RemovedRoundModel } from '@/hooks/useRemovedRound';
import { roundWordingOf } from '@/utils/roundWording';
import { useT } from '@/i18n';
import type { ScreenNoticeProps } from './ScreenNotice';
import { ScreenNotice } from './ScreenNotice';

/** The deleted round the banner tells about, which puts it back, and the rules of its game. */
export interface RoundRemovedBannerProps extends Pick<ScreenNoticeProps, 'flush'> {
  readonly removed: Readonly<RemovedRoundModel>;
  /** The game's rules, which say how its rounds are named. */
  readonly rules: Readonly<Pick<Rules, 'calculator'>>;
}

/**
 * « Tour 2 supprimé · Annuler »: a polite text with its restore as a button, with no timer.
 * Nothing without a deleted round.
 */
export function RoundRemovedBanner({ removed, rules, flush = false }: Readonly<RoundRemovedBannerProps>): React.JSX.Element | null {
  const tr = useT();
  if (removed.shown === undefined) return null;
  return (
    <ScreenNotice
      kind="info"
      message={roundWordingOf(tr, rules).removed(removed.shown)}
      action={{ label: tr.rounds.restore, onPress: removed.restore }}
      flush={flush}
    />
  );
}
