import { describe, expect, it } from '@jest/globals';
import { versionLabel } from '@/lib/versionLabel';

describe('versionLabel', () => {
  it.each([
    ['1.0.0', '2', 'preview', false, '1.0.0-beta (2)'],
    ['1.0.0', null, 'preview', false, '1.0.0-beta'],
    ['1.0.0', '2', 'preview', true, '1.0.0-dev'],
    ['1.0.0', '2', 'development', false, '1.0.0-dev'],
    ['1.0.0', '2', 'production', true, '1.0.0-dev'],
    ['1.0.0', '2', 'production', false, '1.0.0'],
    ['1.0.0', '2', null, false, '1.0.0'],
    ['1.2.3', '2', 'production', false, '1.2.3'],
  ])('writes the version %s, build %s, with the suffix it asks for: channel %s, dev %s', (version, build, channel, dev, expected) => {
    expect(versionLabel({ version, build, channel, dev })).toBe(expected);
  });
});
