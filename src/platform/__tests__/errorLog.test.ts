import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';
import { createErrorLog } from '@/platform/errorLog';

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
interface PhoneGlobals {
  ErrorUtils?: { getGlobalHandler: () => GlobalHandler; setGlobalHandler: (handler: GlobalHandler) => void } | undefined;
  HermesInternal?:
    | {
        enablePromiseRejectionTracker: (options: { allRejections: boolean; onUnhandled: (id: number, error: unknown) => void }) => void;
      }
    | undefined;
  __DEV__: boolean;
}

// An in-memory stand-in for the files the log writes, which can refuse to be read, written or deleted.
const mockFiles = new Map<string, string>();
/** What each write handed to the log's file, so a test sees how much is written per entry. */
const mockWrites: { text: string; append: boolean }[] = [];
const mockRefuses = { read: false, write: false, delete: false };
jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    name: string;
    constructor(dir: { uri: string }, name: string) {
      this.uri = `${dir.uri}/${name}`;
      this.name = name;
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    create() {
      mockFiles.set(this.uri, '');
    }
    writeSync(text: string, options?: { append?: boolean }) {
      if (mockRefuses.write) throw new Error('disk full');
      const append = options?.append === true;
      mockWrites.push({ text, append });
      mockFiles.set(this.uri, append ? (mockFiles.get(this.uri) ?? '') + text : text);
    }
    async write(text: string) {
      this.writeSync(text);
    }
    textSync() {
      if (mockRefuses.read) throw new Error('EIO');
      return mockFiles.get(this.uri) ?? '';
    }
    delete() {
      if (mockRefuses.delete) throw new Error('EACCES');
      mockFiles.delete(this.uri);
    }
  }
  class Directory {
    uri: string;
    constructor(dir: { uri: string }) {
      this.uri = dir.uri;
    }
    list(): File[] {
      const prefix = `${this.uri}/`;
      return [...mockFiles.keys()].filter((uri) => uri.startsWith(prefix)).map((uri) => new File(this, uri.slice(prefix.length)));
    }
  }
  return { File, Directory, Paths: { document: { uri: 'doc' }, cache: { uri: 'cache' } } };
});
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-updates', () => ({ updateId: 'abc', channel: 'preview' }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.0.0' } }));

const linesIn = (text: string): number => text.split('\n').filter(Boolean).length;
const linesWritten = (): number => mockWrites.reduce((total, w) => total + linesIn(w.text), 0);
const storedLines = (): number => linesIn(mockFiles.get('doc/error-log.jsonl') ?? '');
const cachedCopies = (): [string, string][] => [...mockFiles.entries()].filter(([uri]) => uri.startsWith('cache/'));
const sharedCopy = (): string | undefined => cachedCopies()[0]?.[1];

describe('error log', () => {
  beforeEach(() => {
    mockFiles.clear();
    mockWrites.length = 0;
    Object.assign(mockRefuses, { read: false, write: false, delete: false });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps errors on disk across restarts, with the screen they happened on', () => {
    const log = createErrorLog();
    log.setScreen('/game/[id]/round');
    log.record('error', new Error('boom'));
    const again = createErrorLog();
    expect(again.count()).toBe(1);
    expect(mockFiles.get('doc/error-log.jsonl')).toContain('/game/[id]/round');
  });

  it('tells an entry was added since the app started, not one kept from before, even once emptied', () => {
    createErrorLog().record('error', new Error('boom'));
    const again = createErrorLog();
    expect([again.count(), again.hasRecorded()]).toEqual([1, false]);

    again.record('error', new Error('boom again'));
    again.clear();

    expect(again.hasRecorded()).toBe(true);
  });

  it('hands each entry added to its listener once it is on disk, and none from before', () => {
    createErrorLog().record('error', new Error('earlier'));
    const log = createErrorLog();
    const heard: [message: string, isOnDisk: boolean][] = [];
    log.onRecorded(({ message }) => heard.push([message, mockFiles.get('doc/error-log.jsonl')?.includes(message) === true]));

    log.record('fatal', new Error('boom'));

    expect(heard).toEqual([['Error: boom', true]]);
  });

  it('writes each entry as one line added to the file, not the whole log again', () => {
    const log = createErrorLog();

    for (let n = 1; n <= 20; n += 1) log.record('error', new Error(`boom ${n}`));

    expect(linesWritten()).toBe(20);
    expect(mockWrites.every((w) => w.append)).toBe(true);
    expect(createErrorLog().count()).toBe(20);
  });

  it('keeps the newest 300 entries, and rewrites the file only once it holds 100 more', () => {
    const log = createErrorLog();

    for (let n = 1; n <= 400; n += 1) log.record('error', new Error(`boom ${n}`));
    expect(log.count()).toBe(300);
    expect(storedLines()).toBe(400);
    log.record('error', new Error('boom 401'));

    expect(storedLines()).toBe(300);
    expect(mockWrites.filter((w) => !w.append)).toHaveLength(1);
    const again = createErrorLog();
    expect(again.count()).toBe(300);
    expect(mockFiles.get('doc/error-log.jsonl')).toMatch(/boom 401[^\n]*\n$/);
  });

  it('shares a readable copy, the only one left in the cache', async () => {
    mockFiles.set('cache/scorify-errors-2026-01-02.txt', 'an older copy');
    const log = createErrorLog();
    log.record('render', 'oops');

    await log.share('Journal');

    expect(cachedCopies()).toHaveLength(1);
    expect(sharedCopy()).toContain('Update: abc (preview)');
    expect(sharedCopy()).toContain('RENDER');
    expect(jest.requireMock<typeof import('expo-sharing')>('expo-sharing').shareAsync).toHaveBeenCalled();
  });

  it('names the phone model in the shared header when the system gives one', async () => {
    jest.spyOn(Platform, 'constants', 'get').mockReturnValue({ ...Platform.constants, Manufacturer: 'Google', Model: 'Pixel 8' });

    await createErrorLog().share('Journal');

    expect(sharedCopy()).toContain('Device: Google Pixel 8');
  });

  it('leaves the device out of the shared header when the system gives no model', async () => {
    await createErrorLog().share('Journal');

    expect(sharedCopy()).not.toContain('Device:');
  });

  it('clears the entries and the file on demand', () => {
    const log = createErrorLog();
    log.record('error', new Error('boom'));

    log.clear();

    expect(log.count()).toBe(0);
    expect(mockFiles.has('doc/error-log.jsonl')).toBe(false);
  });

  it('clears a log that has no file', () => {
    const log = createErrorLog();

    expect(() => log.clear()).not.toThrow();
    expect(log.count()).toBe(0);
  });

  it('writes again after a clear that follows an unreadable file', () => {
    createErrorLog().record('error', new Error('before'));
    mockRefuses.read = true;
    const log = createErrorLog();
    log.record('error', new Error('while unreadable'));
    mockRefuses.read = false;

    log.clear();
    log.record('error', new Error('after'));

    expect(storedLines()).toBe(1);
    expect(createErrorLog().count()).toBe(1);
  });

  it('names a share that the phone could not write, with its error as the cause', async () => {
    const log = createErrorLog();
    mockRefuses.write = true;

    await expect(log.share('Journal')).rejects.toMatchObject({ message: 'Sharing the error log failed', cause: { message: 'disk full' } });
  });

  it('leaves a file it cannot read as it is, and says so in the entries it keeps meanwhile', async () => {
    createErrorLog().record('error', new Error('before'));
    const stored = mockFiles.get('doc/error-log.jsonl');
    mockRefuses.read = true;

    const log = createErrorLog();
    log.record('error', new Error('after'));
    await log.share('Journal');

    expect(mockFiles.get('doc/error-log.jsonl')).toBe(stored);
    expect(log.count()).toBe(2);
    expect(sharedCopy()).toContain('Error log unreadable, kept in memory until the app closes');
  });

  it('says how many damaged lines of its file it skipped', async () => {
    createErrorLog().record('error', new Error('before'));
    mockFiles.set('doc/error-log.jsonl', `${mockFiles.get('doc/error-log.jsonl') ?? ''}{"at":"2026-\n`);

    const log = createErrorLog();
    await log.share('Journal');

    expect(log.count()).toBe(2);
    expect(sharedCopy()).toContain('1 log lines unreadable, skipped');
  });

  it('rewrites a file with damaged lines at its next entry, so they do not stay', () => {
    createErrorLog().record('error', new Error('before'));
    mockFiles.set('doc/error-log.jsonl', `${mockFiles.get('doc/error-log.jsonl') ?? ''}{"at":"2026-\n`);

    createErrorLog().record('error', new Error('after'));

    const again = createErrorLog();
    expect(again.count()).toBe(3);
    expect(mockFiles.get('doc/error-log.jsonl')).not.toContain('{"at":"2026-\n');
  });

  it('does not glue an entry to a last line that a crash left without its line break', () => {
    createErrorLog().record('error', new Error('before'));
    mockFiles.set('doc/error-log.jsonl', (mockFiles.get('doc/error-log.jsonl') ?? '').trimEnd());

    createErrorLog().record('error', new Error('after'));

    expect(createErrorLog().count()).toBe(2);
  });

  it('rewrites the whole log after a write failed, which may have left a line cut', () => {
    const log = createErrorLog();
    log.record('error', new Error('first'));
    mockRefuses.write = true;
    log.record('error', new Error('refused'));
    mockRefuses.write = false;
    mockWrites.length = 0;

    log.record('error', new Error('after'));

    expect(mockWrites).toHaveLength(1);
    expect(mockWrites[0]?.append).toBe(false);
    expect(storedLines()).toBe(log.count());
  });

  it('keeps an entry it cannot write, with the reason it is not on disk', async () => {
    mockRefuses.write = true;
    const log = createErrorLog();

    log.record('error', new Error('boom'));
    log.record('error', new Error('again'));
    mockRefuses.write = false;
    await log.share('Journal');

    expect(log.count()).toBe(3);
    expect(mockFiles.get('doc/error-log.jsonl') ?? '').toBe('');
    expect(sharedCopy()).toContain('Error log not written to disk');
  });

  it('keeps the entries and says so when its file cannot be cleared', () => {
    const log = createErrorLog();
    log.record('error', new Error('boom'));
    mockRefuses.delete = true;

    expect(() => log.clear()).toThrow('Error log not cleared');
    expect(log.count()).toBe(1);
  });

  describe('once installed', () => {
    // The globals the log hooks, as React Native and Hermes define them; the cast names their shape, which the global types lack.
    const phone = globalThis as unknown as PhoneGlobals;
    const original = { errorUtils: phone.ErrorUtils, hermes: phone.HermesInternal, dev: phone.__DEV__, consoleError: console.error };
    let uncaught: GlobalHandler | undefined;
    let unhandledRejection: ((id: number, error: unknown) => void) | undefined;
    const passedOn: [error: unknown, isFatal: boolean | undefined][] = [];
    const printed: unknown[][] = [];

    beforeEach(() => {
      uncaught = undefined;
      unhandledRejection = undefined;
      passedOn.length = 0;
      printed.length = 0;
      phone.ErrorUtils = {
        getGlobalHandler: () => (error, isFatal) => void passedOn.push([error, isFatal]),
        setGlobalHandler: (handler) => (uncaught = handler),
      };
      phone.HermesInternal = { enablePromiseRejectionTracker: ({ onUnhandled }) => (unhandledRejection = onUnhandled) };
      console.error = (...args: unknown[]) => void printed.push(args);
    });

    afterEach(() => {
      phone.ErrorUtils = original.errorUtils;
      phone.HermesInternal = original.hermes;
      phone.__DEV__ = original.dev;
      console.error = original.consoleError;
    });

    it('records console.error, which still prints', () => {
      const log = createErrorLog();
      log.install();

      console.error('Failed:', new Error('db'));

      expect(log.count()).toBe(1);
      expect(mockFiles.get('doc/error-log.jsonl')).toContain('"kind":"console"');
      expect(printed).toHaveLength(1);
    });

    it('hooks the global handlers once, however often it is installed', () => {
      const log = createErrorLog();
      log.install();
      log.install();

      console.error('Failed:', new Error('db'));

      expect(log.count()).toBe(1);
    });

    it.each([
      [true, 'fatal'],
      [false, 'error'],
    ])('records an uncaught error with isFatal %s as kind %s, then hands it to the previous handler', (isFatal, kind) => {
      const log = createErrorLog();
      log.install();
      const crash = new Error('crash');

      uncaught?.(crash, isFatal);

      expect(mockFiles.get('doc/error-log.jsonl')).toContain(`"kind":"${kind}"`);
      expect(passedOn).toEqual([[crash, isFatal]]);
    });

    it('records an unhandled promise rejection in a release build', () => {
      phone.__DEV__ = false;
      createErrorLog().install();

      unhandledRejection?.(1, new Error('lost'));

      expect(mockFiles.get('doc/error-log.jsonl')).toContain('"kind":"promise"');
    });

    it('leaves unhandled promise rejections to React Native in development', () => {
      phone.__DEV__ = true;
      createErrorLog().install();

      expect(unhandledRejection).toBeUndefined();
    });
  });
});
