import { describe, expect, it } from '@jest/globals';
import { createTestApp } from '@/test/testApp';

describe('quickRules', () => {
  it('drops damaged rules, so a quick game still starts', () => {
    const { services, storage } = createTestApp();
    storage.set('quickRules', '{"calculator":"unknown"}');

    expect(services.quickRules.load()).toBeUndefined();
    expect(storage.get('quickRules')).toBeNull();
  });
});
