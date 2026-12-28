import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createScreenWake } from '@/platform/screenWake';
import { settle } from '@/test/settle';

const mockActivate = jest.fn<(tag?: string) => Promise<void>>();
const mockDeactivate = jest.fn<(tag?: string) => Promise<void>>();
jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: (tag?: string) => mockActivate(tag),
  deactivateKeepAwake: (tag?: string) => mockDeactivate(tag),
}));
const recorded: unknown[] = [];
const wake = createScreenWake({ record: (_kind, error) => recorded.push(error) });

beforeEach(() => {
  mockActivate.mockReset().mockResolvedValue(undefined);
  mockDeactivate.mockReset().mockResolvedValue(undefined);
  recorded.length = 0;
});

describe('screen wake', () => {
  it('holds and releases the screen under one name', () => {
    wake.hold();
    wake.release();

    expect(mockActivate).toHaveBeenCalledWith('game');
    expect(mockDeactivate).toHaveBeenCalledWith('game');
    expect(recorded).toEqual([]);
  });

  it('notes a refused hold instead of dropping it', async () => {
    mockActivate.mockRejectedValue(new Error('no wake lock'));

    wake.hold();
    await settle();

    expect(recorded).toEqual([
      expect.objectContaining({ message: 'Screen hold refused', cause: expect.objectContaining({ message: 'no wake lock' }) }),
    ]);
  });

  it('notes a refused release instead of dropping it', async () => {
    mockDeactivate.mockRejectedValue(new Error('not held'));

    wake.release();
    await settle();

    expect(recorded).toEqual([
      expect.objectContaining({ message: 'Screen release refused', cause: expect.objectContaining({ message: 'not held' }) }),
    ]);
  });
});
