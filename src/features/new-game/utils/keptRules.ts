import { isPlayedWith, withExpansion, withoutExpansion } from '@/catalog/expansions';
import type { CatalogExpansion } from '@/catalog/types';
import { applicableRules } from '@/domain/game/applicableRules';
import { withRoundLimit, withTarget } from '@/domain/game/newGame';
import type { Rules, SheetLine } from '@/domain/game/types';
import type { GameToPlay } from '@/features/new-game/utils/gameToPlay';

/**
 * The rules a game gets when those of this game are kept: its own, with what the rules card lets a game set. An older
 * game played again may have been counted another way, which nothing on the card says.
 */
export function keptRulesOf(
  { defaults, expansions, isQuick }: Readonly<Pick<GameToPlay, 'defaults' | 'expansions' | 'isQuick'>>,
  rules: Readonly<Rules>
): Rules {
  if (isQuick) return applicableRules(rules);
  const { darts: _darts, babyfoot: _babyfoot, ...own } = withRoundLimit(withTarget(defaults, rules.targetScore), rules.maxRounds);

  return applicableRules({
    ...own,
    // A point race's target only makes sense with what a press is worth.
    ...(defaults.calculator === 'perPoint' && { scoreStep: rules.scoreStep }),
    ...(rules.darts && { darts: rules.darts }),
    ...(rules.babyfoot && { babyfoot: rules.babyfoot }),
    ...(defaults.sheetLines && { sheetLines: withSameExpansions(defaults.sheetLines, rules.sheetLines ?? [], expansions) }),
  });
}

/** `lines` with those of `expansions` that `played` counts, and without the others. */
function withSameExpansions(
  lines: readonly SheetLine[],
  played: readonly SheetLine[],
  expansions: readonly CatalogExpansion[]
): readonly SheetLine[] {
  return expansions.reduce(
    (sheet, expansion) => (isPlayedWith(played, expansion) ? withExpansion(sheet, expansion) : withoutExpansion(sheet, expansion)),
    lines
  );
}
