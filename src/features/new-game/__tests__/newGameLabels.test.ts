import { describe, expect, it } from '@jest/globals';
import fr from '@/i18n/fr';
import { toPlayerId } from '@/domain/game/ids';
import type { LineUpIssue } from '@/domain/game/newGame';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Seat } from '@/features/new-game/utils/lineUp';
import type { LineUpHintInput } from '@/features/new-game/utils/newGameLabels';
import { detailChip, lineUpHint, rulesRecap, stepAction, winChip } from '@/features/new-game/utils/newGameLabels';

const rules = { ...QUICK_RULES, minPlayers: 2, maxPlayers: 4 };
const ana: Seat = { playerId: toPlayerId('ana'), color: 0 };

/** A line-up of `seats` that suits the rules unless `issue` says otherwise. */
const lineUpOf = (seats: readonly Seat[], issue?: LineUpIssue): LineUpHintInput => ({ issue, rules, seats });

describe('lineUpHint', () => {
  it('says what keeps the game from starting', () => {
    expect(lineUpHint(fr, { ...lineUpOf([]), issue: 'tooMany' })).toBe(fr.newGame.tooMany(4));
    expect(lineUpHint(fr, { ...lineUpOf([]), issue: 'tooFew' })).toBe(fr.newGame.tooFew(2));
    expect(lineUpHint(fr, { ...lineUpOf([]), issue: 'tooFewForTeams', rules: { ...rules, teamCount: 3 } })).toBe(fr.teams.tooFew(3));
  });

  it('explains how to seat players otherwise', () => {
    expect(lineUpHint(fr, lineUpOf([], 'empty'))).toBe(fr.newGame.hint);
    expect(lineUpHint(fr, lineUpOf([ana, ana]))).toBe(fr.newGame.hint);
  });
});

describe('stepAction', () => {
  it('names the step it opens, or starts the game', () => {
    expect(stepAction(fr, 'teams', false)).toBe(fr.teams.next);
    expect(stepAction(fr, 'rules', false)).toBe(fr.newGame.toRules);
    expect(stepAction(fr, undefined, false)).toBe(fr.newGame.launch);
  });
});

describe('rulesRecap', () => {
  const recap = (text: string): string => fr.common.labelled(fr.newGame.rulesTitle, text);

  it('names the expansions of a game scored at its end, or says it is played without', () => {
    const scoredAtTheEnd = { ...QUICK_RULES, finalScoring: true };

    expect(rulesRecap(fr, scoredAtTheEnd, ['Panthéon', 'Agora'])).toBe(recap('Panthéon et Agora'));
    expect(rulesRecap(fr, scoredAtTheEnd, [])).toBe(recap(fr.newGame.noExpansion));
  });
});

describe('winChip', () => {
  it('says who wins, a darts game going to the first player down to 0', () => {
    expect(winChip(fr, QUICK_RULES)).toBe(fr.rules.highestWins);
    expect(winChip(fr, { ...QUICK_RULES, winCondition: 'lowest' })).toBe(fr.rules.lowestWins);
    expect(winChip(fr, { ...QUICK_RULES, calculator: 'darts' })).toBe('↓ Premier à 0 gagne');
  });

  it('names the counting of a finish order, whose win condition is not a choice', () => {
    expect(winChip(fr, { ...QUICK_RULES, calculator: 'finishOrder' })).toBe(fr.rules.countingFinishOrder);
  });
});

describe('detailChip', () => {
  it('gives the players of a saved game and says a quick game ends by hand', () => {
    expect(detailChip(fr, QUICK_RULES, true)).toBe(fr.rules.playersRange(1, 12));
    expect(detailChip(fr, QUICK_RULES, false)).toBe(fr.newGame.manualEndChip);
  });
});
