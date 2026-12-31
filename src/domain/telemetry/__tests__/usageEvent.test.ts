import { describe, expect, it } from '@jest/globals';
import { seniorityOf, usagePayloadOf } from '@/domain/telemetry/usageEvent';

const DAY_MS = 86_400_000;
const NOW_MS = Date.UTC(2026, 8, 21);
const daysAgo = (days: number): number => NOW_MS - days * DAY_MS;

describe('the payload of a usage event', () => {
  it('names the event, the launch and the kind of phone, its properties as JSON text', () => {
    const payload = usagePayloadOf({ name: 'result_shared', game: 'skyjo' }, { siteId: '2', platform: 'ios', launchId: 'launch-1' });

    expect(JSON.parse(payload)).toEqual({
      type: 'custom_event',
      site_id: '2',
      event_name: 'result_shared',
      anonymous_id: 'launch-1',
      properties: '{"game":"skyjo","platform":"ios"}',
    });
  });
});

describe('the seniority', () => {
  it.each([
    [0, '0'],
    [0.9, '0'],
    [1, '1-6'],
    [6.9, '1-6'],
    [7, '7-29'],
    [30, '30-89'],
    [90, '90-364'],
    [365, '365+'],
    [2000, '365+'],
  ])('puts %d days in the band %s', (days, band) => {
    expect(seniorityOf({ players: [{ createdAt: daysAgo(days) }], games: [] }, NOW_MS)).toBe(band);
  });
});
