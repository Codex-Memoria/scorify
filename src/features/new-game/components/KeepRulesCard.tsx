import React from 'react';
import type { KeepRulesModel } from '@/features/new-game/hooks/useKeepRules';
import { useT } from '@/i18n';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { Card } from '@/ui/layout/Card';

/** Whether the rules being set become the game's own, and whether that game is a quick one. */
export interface KeepRulesCardProps {
  readonly keepRules: KeepRulesModel;
  readonly isQuick: boolean;
}

/** The switch that keeps the rules of this game for the next ones, in a card apart from the rules it applies to. */
export function KeepRulesCard({ keepRules, isQuick }: Readonly<KeepRulesCardProps>): React.JSX.Element {
  const tr = useT();
  const hint = isQuick ? tr.newGame.keepQuickRulesHint : tr.newGame.keepRulesHint;
  return (
    <Card style={{ overflow: 'hidden' }}>
      <ToggleRow title={tr.newGame.keepRules} sub={hint} value={keepRules.isKept} onChange={keepRules.keep} last />
    </Card>
  );
}
