import { describe, expect, it, jest } from '@jest/globals';
import { createKeySound } from '@/platform/keySound';
import { settle } from '@/test/settle';

jest.mock('expo', () => ({ requireNativeModule: () => ({ play: () => Promise.reject(new Error('no audio')) }) }));

describe('the sound of a key', () => {
  it('notes a sound the phone refuses instead of dropping it', async () => {
    const recorded: unknown[] = [];
    const keySound = createKeySound({ record: (_kind, error) => recorded.push(error) });

    keySound.play();
    await settle();

    expect(recorded).toEqual([expect.objectContaining({ message: 'Key sound refused', cause: expect.objectContaining({ message: 'no audio' }) })]);
  });
});
