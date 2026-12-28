import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useRecordOnce } from '@/features/play/hooks/useRecordOnce';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('failures recorded once', () => {
  it('logs a failure built again on a later render once', async () => {
    const { rerender } = await renderHook((failures: readonly Error[]) => useRecordOnce(failures), {
      initialProps: [new Error('Round highlight takesLead names seat s9, absent from game g1')],
      wrapper: TestProviders,
    });

    await rerender([new Error('Round highlight takesLead names seat s9, absent from game g1')]);

    expect(testApp().errorLog.entries).toHaveLength(1);
  });

  it('logs each distinct failure', async () => {
    const { rerender } = await renderHook((failures: readonly Error[]) => useRecordOnce(failures), {
      initialProps: [new Error('first')],
      wrapper: TestProviders,
    });

    await rerender([new Error('first'), new Error('second')]);

    expect(testApp().errorLog.entries.map((e) => (e.error instanceof Error ? e.error.message : e.error))).toEqual(['first', 'second']);
  });
});
