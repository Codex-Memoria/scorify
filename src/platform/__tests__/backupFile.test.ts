import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createBackup, MAX_BACKUP_BYTES } from '@/domain/backup/backup';

// The picked file or a closed picker, a phone that runs out of memory reading one larger than it can hold,
// a cache that refuses deletions, and the cache's files by name.
const mockPicked = { cancelled: false, size: 0, text: '', memoryBytes: 0, deleteRefused: false, shareRefused: false };
const mockCache = new Map<string, string>();
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: async () => (mockPicked.cancelled ? { canceled: true, assets: null } : { canceled: false, assets: [{ uri: 'picked.json' }] }),
}));
jest.mock('expo-file-system', () => {
  class File {
    readonly name: string;
    constructor(dirOrUri: string, name?: string) {
      this.name = name ?? dirOrUri;
    }
    get size(): number {
      return mockPicked.size;
    }
    async text(): Promise<string> {
      if (mockPicked.size > mockPicked.memoryBytes) throw new Error('out of memory');
      return mockPicked.text;
    }
    async write(text: string): Promise<void> {
      mockCache.set(this.name, text);
    }
    delete(): void {
      if (mockPicked.deleteRefused) throw new Error('EACCES');
      mockCache.delete(this.name);
    }
  }
  class Directory {
    list(): File[] {
      return [...mockCache.keys()].map((name) => new File(name));
    }
  }
  return { File, Directory, Paths: { cache: 'cache' } };
});
jest.mock('expo-sharing', () => ({
  shareAsync: async () => {
    if (mockPicked.shareRefused) throw new Error('no share target');
  },
}));

const { createBackupFiles } = jest.requireActual<typeof import('@/platform/backupFile')>('@/platform/backupFile');
const recorded: unknown[] = [];
const files = createBackupFiles({ record: (_kind, error) => recorded.push(error) });
const pickBackup = () => files.pick();
const shareBackup = files.share;
const empty = createBackup({ players: [], templates: [], games: [] }, 42);

beforeEach(() => {
  mockCache.clear();
  mockCache.set('picked.json', '');
  mockPicked.cancelled = false;
  mockPicked.deleteRefused = false;
  mockPicked.shareRefused = false;
  recorded.length = 0;
  mockPicked.text = JSON.stringify(empty);
  mockPicked.size = mockPicked.text.length;
  mockPicked.memoryBytes = MAX_BACKUP_BYTES;
});

describe('pickBackup', () => {
  it('reads the picked file, then deletes the copy the picker made', async () => {
    expect(await pickBackup()).toMatchObject({ ok: true, backup: { exportedAt: 42 } });
    expect(mockCache.has('picked.json')).toBe(false);
  });

  it('gives nothing when the user closes the picker', async () => {
    mockPicked.cancelled = true;

    expect(await pickBackup()).toBeNull();
  });

  it('refuses a file too large to be a backup without reading it', async () => {
    mockPicked.size = MAX_BACKUP_BYTES + 1;
    expect(await pickBackup()).toEqual({ ok: false, error: 'tooLarge' });
    expect(mockCache.has('picked.json')).toBe(false);
  });

  it('names a read the phone could not finish, and still deletes the copy', async () => {
    mockPicked.memoryBytes = 0;

    await expect(pickBackup()).rejects.toMatchObject({ message: 'Reading the picked backup failed', cause: { message: 'out of memory' } });
    expect(mockCache.has('picked.json')).toBe(false);
  });
});

describe('a cache that refuses to delete', () => {
  it('still gives the backup read, and notes the copy left behind', async () => {
    mockPicked.deleteRefused = true;

    expect(await pickBackup()).toMatchObject({ ok: true, backup: { exportedAt: 42 } });
    expect(recorded).toEqual([
      expect.objectContaining({ message: 'Picked backup copy not deleted', cause: expect.objectContaining({ message: 'EACCES' }) }),
    ]);
  });

  it('still shares the backup', async () => {
    mockCache.set('scorify-2026-01-02.json', '{}');
    mockPicked.deleteRefused = true;

    await shareBackup(empty, 'Sauvegarder');

    expect(mockCache.has('scorify-1970-01-01.json')).toBe(true);
    expect(recorded).toEqual([expect.objectContaining({ message: 'Shared copy not deleted' })]);
  });
});

describe('shareBackup', () => {
  it('keeps one shared copy in the cache, the other files there alone', async () => {
    mockCache.set('scorify-2026-01-02.json', '{}');
    mockCache.set('scorify-errors-2026-01-02.txt', 'log');

    await shareBackup(empty, 'Sauvegarder');

    expect([...mockCache.keys()].sort()).toEqual(['picked.json', 'scorify-1970-01-01.json', 'scorify-errors-2026-01-02.txt']);
  });

  it('says when the file it shared is too large to be read back', async () => {
    expect(await shareBackup(empty, 'Sauvegarder')).toBe('shared');

    mockPicked.size = MAX_BACKUP_BYTES + 1;

    expect(await shareBackup(empty, 'Sauvegarder')).toBe('sharedTooLarge');
  });

  it('names a share the phone refused, with its error as the cause', async () => {
    mockPicked.shareRefused = true;

    await expect(shareBackup(empty, 'Sauvegarder')).rejects.toMatchObject({
      message: 'Sharing the backup failed',
      cause: { message: 'no share target' },
    });
  });
});
