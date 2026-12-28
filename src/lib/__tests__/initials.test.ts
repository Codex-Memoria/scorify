import { describe, expect, it } from '@jest/globals';
import { initials } from '@/lib/initials';

describe('initials', () => {
  it('builds initials', () => {
    expect(initials('Camille')).toBe('CA');
    expect(initials('Léa')).toBe('LÉ');
    expect(initials('Jean-Marc')).toBe('JM');
  });
});
