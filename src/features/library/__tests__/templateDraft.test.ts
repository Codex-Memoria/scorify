import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toTemplateId } from '@/domain/game/ids';
import { DEFAULT_ROUND_LIMIT } from '@/domain/game/newGame';
import {
  floorAtZeroChosen,
  lowerStep,
  raiseStep,
  roundLimitSwitched,
  scoreStepChosen,
  targetEndChosen,
  targetSwitched,
  withDraftCounting,
  withPatch,
} from '@/features/library/utils/templateDraft';

describe('template draft', () => {
  it('moves the score step through the offered steps, staying at the ends', () => {
    expect(raiseStep(10)).toBe(25);
    expect(raiseStep(1000)).toBe(1000);
    expect(lowerStep(25)).toBe(10);
    expect(lowerStep(1)).toBe(1);
    expect(raiseStep(7)).toBe(10);
  });

  it('moves the quick buttons with the step while they are at the step’s default', () => {
    const byHand = { ...QUICK_RULES, id: toTemplateId('t'), name: 'Jeu', createdAt: 0 };
    const byThousands = { ...byHand, scoreStep: 100, quickButtons: true };

    expect(withPatch(byHand, scoreStepChosen(byHand, 100))).toMatchObject({ scoreStep: 100, quickButtons: true });
    expect(withPatch(byThousands, scoreStepChosen(byThousands, 1))).toMatchObject({ scoreStep: 1, quickButtons: false });
  });

  it('keeps the floor on totals only while negative scores are allowed', () => {
    const draft = { ...QUICK_RULES, id: toTemplateId('t'), name: 'Mille Sabords', createdAt: 0, floorAtZero: true };

    expect(withPatch(draft, { scoreStep: 100 })).toHaveProperty('floorAtZero', true);
    expect(withPatch(draft, { allowNegative: false })).not.toHaveProperty('floorAtZero');
    expect(withPatch(draft, { clear: 'floorAtZero' })).not.toHaveProperty('floorAtZero');
  });
});

describe('a draft edited', () => {
  const draft = { ...QUICK_RULES, id: toTemplateId('t'), name: 'Jeu', createdAt: 0, targetScore: 500, onTarget: 'immediate' as const };

  it('leaves no target end once its target is switched off', () => {
    expect(withPatch(draft, targetSwitched(draft, false))).not.toHaveProperty('onTarget');
  });
});

describe('withDraftCounting', () => {
  it('counts the game in wins, keeping its name and the games it stands for', () => {
    const draft = { ...QUICK_RULES, id: toTemplateId('t'), name: 'Punto', catalogId: 'punto', targetScore: 500 };

    expect(withDraftCounting(draft, 'wins')).toEqual({
      ...QUICK_RULES,
      id: toTemplateId('t'),
      name: 'Punto',
      catalogId: 'punto',
      calculator: 'wins',
    });
  });
});

describe('switches', () => {
  it('switch the target on at the usual one for the win condition, and off', () => {
    expect(targetSwitched({ winCondition: 'lowest' }, true)).toEqual({ targetScore: 100 });
    expect(targetSwitched({ winCondition: 'lowest' }, false)).toEqual({ clear: 'targetScore' });
  });

  it('choose what reaching the target does, finishing the round being the absence of the choice', () => {
    expect(targetEndChosen('oneMoreRound')).toEqual({ onTarget: 'oneMoreRound' });
    expect(targetEndChosen('immediate')).toEqual({ onTarget: 'immediate' });
    expect(targetEndChosen('finishRound')).toEqual({ clear: 'onTarget' });
  });

  it('choose to floor the totals, letting them go below zero being the absence of the choice', () => {
    expect([floorAtZeroChosen(true), floorAtZeroChosen(false)]).toEqual([{ floorAtZero: true }, { clear: 'floorAtZero' }]);
  });

  it('switch the round limit on at the usual limit, and off', () => {
    expect([roundLimitSwitched(true), roundLimitSwitched(false)]).toEqual([{ maxRounds: DEFAULT_ROUND_LIMIT }, { clear: 'maxRounds' }]);
  });
});
