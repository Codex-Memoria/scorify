import { describe, expect, it } from '@jest/globals';
import { versionLabel } from '@/lib/versionLabel';

describe('versionLabel', () => {
  it.each([
    ['1.0.0', 'preview', false, '1.0.0-beta'],
    ['1.0.0', 'preview', true, '1.0.0-dev'],
    ['1.0.0', 'development', false, '1.0.0-dev'],
    ['1.0.0', 'production', true, '1.0.0-dev'],
    ['1.0.0', 'production', false, '1.0.0'],
    ['1.0.0', null, false, '1.0.0'],
    ['1.2.3', 'production', false, '1.2.3'],
  ])('writes the version %s with the suffix its build asks for: channel %s, dev %s', (version, channel, dev, expected) => {
    expect(versionLabel({ version, channel, dev })).toBe(expected);
  });
});
