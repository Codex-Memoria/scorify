import { describe, expect, it } from '@jest/globals';
import type { LogEntry } from '@/lib/errorLogFormat';
import { appendEntry, describeConsole, describeError, formatLog, isFileOversized, newestEntries, parseLog, serializeLog } from '@/lib/errorLogFormat';

const entry = (message: string, at = '2026-09-27T10:00:00.000Z'): LogEntry => ({ at, kind: 'error', message });

describe('describeError', () => {
  it('keeps the name, message and stack of an Error', () => {
    const e = new TypeError('x is undefined');
    const d = describeError(e);
    expect(d.message).toBe('TypeError: x is undefined');
    expect(d.stack).toContain('x is undefined');
  });

  it('follows the causes an error chains, and stops on a loop', () => {
    const read = new Error('unreadable game g1', { cause: new SyntaxError('Unexpected end of JSON input') });
    expect(describeError(read).message).toBe('Error: unreadable game g1\nCaused by: SyntaxError: Unexpected end of JSON input');
    expect(describeError(new Error('save failed', { cause: 'SQLITE_FULL' })).message).toBe('Error: save failed\nCaused by: SQLITE_FULL');
    const loop = new Error('loop');
    loop.cause = loop;
    expect(describeError(loop).message.split('Caused by').length).toBe(6);
  });

  it('follows each failure of a batch held as a list of causes, and the cause of each', () => {
    const batch = new Error('2 of 3 games not deleted', {
      cause: [new Error('Game g1 not deleted', { cause: new Error('disk full') }), new Error('Game g3 not deleted')],
    });

    expect(describeError(batch).message).toBe(
      [
        'Error: 2 of 3 games not deleted',
        'Caused by: Error: Game g1 not deleted',
        'Caused by: Error: disk full',
        'Caused by: Error: Game g3 not deleted',
      ].join('\n')
    );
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

  it('cuts a message past 1000 characters to its first 1000, then an ellipsis', () => {
    expect(describeError('a'.repeat(1001)).message).toBe(`${'a'.repeat(1000)}…`);
  });

  it('cuts a stack past 4000 characters to its first 4000, then an ellipsis', () => {
    const e = new Error('boom');
    e.stack = 'a'.repeat(5000);

    expect(describeError(e).stack).toBe(`${'a'.repeat(4000)}…`);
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

  it('cuts the joined message past 1000 characters, then an ellipsis', () => {
    const { message } = describeConsole(['a'.repeat(600), new Error('b'.repeat(600))]);

    expect(message).toHaveLength(1001);
    expect(message.endsWith('…')).toBe(true);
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

describe('newestEntries', () => {
  it('keeps the newest entries up to the limit, and all of a shorter list', () => {
    const log = ['a', 'b', 'c', 'd'].map((message) => entry(message));

    expect(newestEntries(log, 3).map((e) => e.message)).toEqual(['b', 'c', 'd']);
    expect(newestEntries(log.slice(0, 2), 3)).toEqual(log.slice(0, 2));
  });
});

describe('isFileOversized', () => {
  it('lets the file hold 100 entries past the 300 kept before it is rewritten', () => {
    expect(isFileOversized(400)).toBe(false);
    expect(isFileOversized(401)).toBe(true);
  });
});

describe('storage format', () => {
  const log = [entry('a'), { ...entry('b'), stack: 'at x\nat y', screen: '/game/[id]' }];
  const stored = { at: '2026-09-27T10:00:00.000Z', kind: 'error', message: 'm' };

  it('round-trips entries with their stack and screen', () => {
    expect(parseLog(serializeLog(log))).toEqual({ entries: log, skipped: 0 });
  });

  it('skips and counts a line cut by a crash', () => {
    expect(parseLog(serializeLog(log) + '{broken\n42\n')).toEqual({ entries: log, skipped: 2 });
  });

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
  it('writes the header, the count, then an entry with its stack and no screen', () => {
    const text = formatLog([{ ...entry('boom'), stack: 'at x' }], 'Scorify 1.0.0');

    expect(text).toBe('Scorify 1.0.0\n\n1 entries\n\n[2026-09-27T10:00:00.000Z] ERROR\nboom\nat x\n');
  });

  it('writes an empty log', () => {
    expect(formatLog([], 'Scorify 1.0.0')).toBe('Scorify 1.0.0\n\n0 entries\n');
  });

  it('puts the header first and the newest entry on top', () => {
    const text = formatLog([entry('old', '2026-09-26T10:00:00.000Z'), { ...entry('new'), screen: '/settings' }], 'Scorify 1.0.0');
    expect(text.startsWith('Scorify 1.0.0\n\n2 entries')).toBe(true);
    expect(text.indexOf('new')).toBeLessThan(text.indexOf('old'));
    expect(text).toContain('ERROR · /settings');
  });
});
