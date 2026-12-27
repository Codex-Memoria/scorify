import { describe, expect, it } from '@jest/globals';
import { errorReportOf } from '@/domain/telemetry/errorReport';
import { describeError } from '@/lib/errorLogFormat';

const BUILD = { version: '1.0.0', update: 'embedded', system: 'android 36' };
const AT = '2026-09-21T10:00:00.000Z';

describe('the report of an error', () => {
  it('holds the logged entry and the build it happened on', () => {
    const entry = { at: AT, kind: 'fatal', message: 'Error: boom', stack: 'at a', screen: '/game/[id]' } as const;

    expect(JSON.parse(errorReportOf(entry, BUILD))).toEqual({ ...entry, ...BUILD });
  });

  it('leaves the stack out when the server would refuse the whole', () => {
    // A control character takes six bytes once escaped, the most a character of the log can.
    const error = new Error('\u0001'.repeat(2000));
    error.stack = '\u0001'.repeat(9000);

    const report = errorReportOf({ at: AT, kind: 'error', ...describeError(error) }, BUILD);

    expect(new TextEncoder().encode(report).length).toBeLessThanOrEqual(16 * 1024);
    expect(JSON.parse(report)).toEqual({ at: AT, kind: 'error', message: expect.stringMatching(/^Error: /), ...BUILD });
  });
});
