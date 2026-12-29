import { describe, expect, it } from '@jest/globals';
import { rybbitSiteOf } from '@/domain/telemetry/rybbitSite';

describe('the site a build sends to', () => {
  it.each([
    ['production', '1'],
    ['preview', '2'],
    ['development', '3'],
    ['', '3'],
    [null, '3'],
  ])('is, on the channel %p, the site %s', (channel, siteId) => {
    expect(rybbitSiteOf(channel)).toBe(siteId);
  });
});
