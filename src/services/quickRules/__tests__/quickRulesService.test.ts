import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { createTestApp } from '@/test/testApp';

describe('quickRules', () => {
  it('gives back the rules saved last, none before', () => {
    const { quickRules } = createTestApp().services;
    expect(quickRules.load()).toBeUndefined();

    quickRules.save({ ...QUICK_RULES, targetScore: 200 });
    quickRules.save({ ...QUICK_RULES, calculator: 'perPoint', targetScore: 10 });

    expect(quickRules.load()).toMatchObject({ calculator: 'perPoint', targetScore: 10 });
  });

  it('drops damaged rules, so a quick game still starts', () => {
    const { services, storage } = createTestApp();
    storage.set('quickRules', '{"calculator":"unknown"}');

    expect(services.quickRules.load()).toBeUndefined();
    expect(storage.get('quickRules')).toBeNull();
  });
});
