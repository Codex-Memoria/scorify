import { describe, expect, it } from '@jest/globals';
import { errorReportOf } from '@/domain/telemetry/errorReport';
import { describeError } from '@/lib/errorLogFormat';
import type { LogEntry } from '@/lib/errorLogFormat';

const BUILD = { version: '1.0.0', update: 'embedded', system: 'android 36' };
const AT = '2026-09-21T10:00:00.000Z';

/** The report of `entry`, its properties read back from their JSON text. */
function readReport(entry: LogEntry) {
  const { properties, ...event } = JSON.parse(errorReportOf(entry, { siteId: '2', build: BUILD }, 'report-1')) as { properties: string };

  return { event, text: properties, properties: JSON.parse(properties) as Record<string, unknown> };
}

describe('the report of an error', () => {
  it("is an error of Rybbit's, with the logged entry and the build it happened on", () => {
    const entry = { at: AT, kind: 'fatal', message: 'TypeError: boom', stack: 'at a', screen: '/game/[id]' } as const;

    const { event, properties } = readReport(entry);

    expect(event).toEqual({ type: 'error', site_id: '2', event_name: 'TypeError', anonymous_id: 'report-1' });
    expect(properties).toEqual({ ...entry, ...BUILD });
  });

  it('is named by its kind when what was logged is not an error', () => {
    expect(readReport({ at: AT, kind: 'console', message: 'something odd' }).event).toMatchObject({ event_name: 'console' });
  });

  it('holds no record id, which would link the errors of one phone', () => {
    const message = 'Error: Unreadable game record my7q9t96-fi3o8655 skipped';

    const { properties } = readReport({ at: AT, kind: 'error', message, stack: `${message}\n    at a` });

    expect(properties).toMatchObject({
      message: 'Error: Unreadable game record <id> skipped',
      stack: 'Error: Unreadable game record <id> skipped\n    at a',
    });
  });

  it('keeps the whole message and the top of a long stack', () => {
    const error = new Error('m'.repeat(900));
    error.stack = Array.from({ length: 200 }, (_, line) => `at step${line} (address at index.android.bundle:1:${line})`).join('\n');

    const { text, properties } = readReport({ at: AT, kind: 'error', ...describeError(error) });

    expect(text.length).toBeLessThanOrEqual(4096);
    expect(properties.message).toBe(`Error: ${'m'.repeat(900)}`);
    expect(properties.stack).toMatch(/^at step0 [\s\S]*at step40 /);
  });

  it('leaves the stack out, then cuts the message, when Rybbit would refuse the whole', () => {
    // A control character takes six characters once escaped, the most a character of the log can.
    const error = new Error('\u0001'.repeat(2000));
    error.stack = '\u0001'.repeat(9000);

    const { text, properties } = readReport({ at: AT, kind: 'error', ...describeError(error) });

    expect(text.length).toBeLessThanOrEqual(4096);
    expect(properties).toEqual({ at: AT, kind: 'error', message: expect.stringMatching(/^Error: /), ...BUILD });
  });
});
