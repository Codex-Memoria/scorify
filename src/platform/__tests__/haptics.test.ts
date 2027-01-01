import { describe, expect, it, jest } from '@jest/globals';
import { createHaptics } from '@/platform/haptics';
import { settle } from '@/test/settle';

jest.mock('expo-haptics', () => ({
  selectionAsync: () => Promise.reject(new Error('no vibrator')),
  notificationAsync: () => Promise.resolve(),
  impactAsync: () => Promise.reject(new Error('no light tap')),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
}));

describe('haptics', () => {
  it('notes a vibration the phone refuses instead of dropping it', async () => {
    const recorded: unknown[] = [];
    const haptics = createHaptics({ record: (_kind, error) => recorded.push(error) });

    haptics.selection();
    haptics.success();
    haptics.key();
    await settle();

    expect(recorded).toEqual([
      expect.objectContaining({ message: 'Haptic feedback refused', cause: expect.objectContaining({ message: 'no vibrator' }) }),
      expect.objectContaining({ message: 'Haptic feedback refused', cause: expect.objectContaining({ message: 'no light tap' }) }),
    ]);
  });
});
