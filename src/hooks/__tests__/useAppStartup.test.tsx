import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { NewerDatabaseError } from '@/domain/errors';
import { useAppStartup } from '@/hooks/useAppStartup';
import { TestProviders } from '@/test/render';
import { resetRouter } from '@/test/router';
import type { TestApp } from '@/test/testApp';
import { resetApp } from '@/test/testApp';

let app: TestApp;

beforeEach(() => {
  app = resetApp();
  resetRouter();
});

describe('useAppStartup', () => {
  it('says the start failed, logs why, and starts again on retry', async () => {
    const open = app.db.openDatabase;
    app.db.openDatabase = () => Promise.reject(new Error('disk I/O error'));
    const { result } = await renderHook(() => useAppStartup(), { wrapper: TestProviders });

    await waitFor(() => expect(result.current.failure).toBe('other'));
    expect(app.errorLog.entries.map((e) => e.error)).toEqual([expect.objectContaining({ message: 'disk I/O error' })]);

    app.db.openDatabase = open;
    await act(() => result.current.retry());

    await waitFor(() => expect(app.store.getState().ready).toBe(true));
    expect(result.current.failure).toBeNull();
  });

  it('tells data from a newer version of the app apart from other failures, and logs it', async () => {
    const newer = new NewerDatabaseError(5, 4);
    app.db.openDatabase = () => Promise.reject(newer);

    const { result } = await renderHook(() => useAppStartup(), { wrapper: TestProviders });

    await waitFor(() => expect(result.current.failure).toBe('newerData'));
    expect(app.errorLog.entries.map((e) => e.error)).toEqual([newer]);
  });
});
