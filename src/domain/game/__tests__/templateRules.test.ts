import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { templateRules } from '@/domain/game/templateRules';
import { toTemplateId } from '@/domain/game/ids';

describe('templateRules', () => {
  it('drops what identifies the saved game', () => {
    expect(templateRules({ ...QUICK_RULES, id: toTemplateId('t'), name: 'Uno', createdAt: 1, catalogId: 'uno' })).toEqual(QUICK_RULES);
  });

  it('carries the score step and the quick buttons to the game that starts from it', () => {
    const template = { ...QUICK_RULES, id: toTemplateId('t'), name: 'Mille Sabords', createdAt: 1, scoreStep: 100, quickButtons: true };

    expect(templateRules(template)).toMatchObject({ scoreStep: 100, quickButtons: true });
  });
});
