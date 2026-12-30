import { describe, expect, it } from '@jest/globals';
import type { LogEntry } from '@/lib/errorLogFormat';
import { appendEntry, describeConsole, describeError, formatLog, isFileOversized, parseLog, serializeLog } from '@/lib/errorLogFormat';

const entry = (message: string, at = '2026-09-27T10:00:00.000Z'): LogEntry => ({ at, kind: 'error', message });

describe('describeError', () => {
  it('follows the causes an error chains, and stops on a loop', () => {
    const read = new Error('unreadable game g1', { cause: new SyntaxError('Unexpected end of JSON input') });
    expect(describeError(read).message).toBe('Error: unreadable game g1\nCaused by: SyntaxError: Unexpected end of JSON input');
    expect(describeError(new Error('save failed', { cause: 'SQLITE_FULL' })).message).toBe('Error: save failed\nCaused by: SQLITE_FULL');
    const loop = new Error('loop');
    loop.cause = loop;
    expect(describeError(loop).message.split('Caused by').length).toBe(6);
  });

  it('keeps text as it is and any other value by its kind only, which may hold scores or names', () => {
    expect(describeError('boom').message).toBe('boom');
    expect(describeError({ name: 'Ana', score: 42 }).message).toBe('[object]');
    expect(describeError([1, 2]).message).toBe('[array]');
    expect(describeError(null).message).toBe('[null]');
    expect(describeError(undefined).message).toBe('[undefined]');
    expect(describeError(new Error('save failed', { cause: { player: 'Ana' } })).message).toBe('Error: save failed\nCaused by: [object]');
  });

  it('keeps a message of 1000 characters whole', () => {
    expect(describeError('a'.repeat(1000)).message).toBe('a'.repeat(1000));
  });

  it('leaves the stack out for an Error that has none', () => {
    const e = new Error('boom');
    delete e.stack;

    expect(Object.keys(describeError(e))).toEqual(['message']);
  });
});

describe('describeConsole', () => {
  it('joins the arguments and takes the stack from the first Error', () => {
    const d = describeConsole(['Failed to save the round:', new Error('disk full')]);
    expect(d.message).toBe('Failed to save the round: Error: disk full');
    expect(d.stack).toContain('disk full');
  });

  it('keeps only the kind of any other value, which may hold scores or names', () => {
    expect(describeConsole(['Render of', { name: 'Ana', score: 120 }, ['Ben'], 42, null]).message).toBe('Render of [object] [array] [number] [null]');
  });

  it('keeps the message a warning is formatted from, not the strings put into it', () => {
    expect(describeConsole(['Each child needs a unique key, found %s.', 'Ana Martin']).message).toBe(
      'Each child needs a unique key, found %s. [string]'
    );
  });
});

describe('appendEntry', () => {
  it('drops the oldest entries past the limit', () => {
    let log: LogEntry[] = [];
    for (let i = 0; i < 5; i++) log = appendEntry(log, entry(String(i)), 3);
    expect(log.map((e) => e.message)).toEqual(['2', '3', '4']);
  });
});

describe('isFileOversized', () => {
  it('lets the file hold 100 entries past the 300 kept before it is rewritten', () => {
    expect(isFileOversized(400)).toBe(false);
    expect(isFileOversized(401)).toBe(true);
  });
});

describe('storage format', () => {
  const stored = { at: '2026-09-27T10:00:00.000Z', kind: 'error', message: 'm' };

  it.each([
    ['a kind it does not know', { ...stored, kind: 'panic' }],
    ['a kind that is an Object property', { ...stored, kind: 'toString' }],
    ['a kind that is the constructor', { ...stored, kind: 'constructor' }],
    ['a kind that is the prototype', { ...stored, kind: '__proto__' }],
    ['no kind', { at: stored.at, message: stored.message }],
    ['no message', { at: stored.at, kind: stored.kind }],
    ['a number for a time', { ...stored, at: 1_790_000_000_000 }],
  ])('skips and counts a line of the wrong shape: %s', (_name, line) => {
    expect(parseLog(`${JSON.stringify(line)}\n`)).toEqual({ entries: [], skipped: 1 });
  });

  it('leaves out a stack or a screen that is not text', () => {
    expect(parseLog(`${JSON.stringify({ ...stored, stack: 1, screen: 2 })}\n`)).toEqual({ entries: [entry('m')], skipped: 0 });
  });

  it('serialises an empty log as an empty text', () => {
    expect(serializeLog([])).toBe('');
  });
});

describe('formatLog', () => {
  it('puts the header first and the newest entry on top', () => {
    const text = formatLog([entry('old', '2026-09-26T10:00:00.000Z'), { ...entry('new'), screen: '/settings' }], 'Scorify 1.0.0');
    expect(text.startsWith('Scorify 1.0.0\n\n2 entries')).toBe(true);
    expect(text.indexOf('new')).toBeLessThan(text.indexOf('old'));
    expect(text).toContain('ERROR · /settings');
  });
});
