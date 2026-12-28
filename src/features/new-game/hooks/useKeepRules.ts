import { useState } from 'react';
import { applicableRules } from '@/domain/game/applicableRules';
import type { Rules } from '@/domain/game/types';
import type { GameToPlay } from '@/features/new-game/utils/gameToPlay';
import { keptRulesOf } from '@/features/new-game/utils/keptRules';
import { sameData } from '@/lib/equal';

/** Keeping the rules being set for the next games: whether it is offered, chosen, and the choice. */
export interface KeepRulesModel {
  readonly isOffered: boolean;
  readonly isKept: boolean;
  readonly keep: (isKept: boolean) => void;
  /** What starting the game writes as the game's own rules, undefined unless chosen. */
  readonly kept: Rules | undefined;
}

/** Offers to keep `rules` while they differ from those of the game, when it has a place for them (decision 0044). */
export function useKeepRules(toPlay: Readonly<GameToPlay>, rules: Readonly<Rules>): KeepRulesModel {
  const [isChosen, keep] = useState(false);
  const rulesToKeep = keptRulesOf(toPlay, rules);
  const isOffered = toPlay.canKeepRules && !sameData(rulesToKeep, applicableRules(toPlay.defaults));
  const isKept = isOffered && isChosen;

  return { isOffered, isKept, keep, kept: isKept ? rulesToKeep : undefined };
}
