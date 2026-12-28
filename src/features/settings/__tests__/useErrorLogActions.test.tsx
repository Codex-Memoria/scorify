import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { useErrorLogActions } from '@/features/settings/hooks/useErrorLogActions';
import { openDialogs } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

const keysOf = (actions: readonly { key: string }[]): string[] => actions.map((a) => a.key);

beforeEach(() => {
  resetApp();
});

describe('useErrorLogActions', () => {
  it('keeps sharing available once the log holds errors', async () => {
    testApp().errorLog.record('error', new Error('disk full'));
    const { result } = await renderHook(() => useErrorLogActions(), { wrapper: TestProviders });

    expect(required(result.current[0], 'a share action').disabled).toBeFalsy();
  });

  it('follows a log filled or emptied elsewhere', async () => {
    const { result } = await renderHook(() => useErrorLogActions(), { wrapper: TestProviders });
    expect(keysOf(result.current)).toEqual(['share']);

    await act(async () => testApp().errorLog.record('console', new Error('disk full')));
    expect(keysOf(result.current)).toEqual(['share', 'clear']);

    await act(async () => testApp().services.errors.clear());
    expect(keysOf(result.current)).toEqual(['share']);
  });

  it('shares a log that holds errors', async () => {
    testApp().errorLog.record('error', new Error('disk full'));
    const { result } = await renderHook(() => useErrorLogActions(), { wrapper: TestProviders });

    await act(async () => required(result.current[0], 'a share action').onPress());

    await waitFor(() => expect(testApp().errorLog.shared).toEqual([fr.errorLog.shareTitle]));
    expect(openDialogs(screen)).toEqual([]);
  });

  it('keeps the log and the clear row when the user cancels', async () => {
    testApp().errorLog.record('error', new Error('disk full'));
    const { result } = await renderHook(() => useErrorLogActions(), { wrapper: TestProviders });

    await act(async () => required(result.current[1], 'a clear action').onPress());
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    await act(async () => undefined);
    expect(testApp().errorLog.count()).toBe(1);
    expect(keysOf(result.current)).toEqual(['share', 'clear']);
  });

  it('clears the log once confirmed, and stops offering to', async () => {
    testApp().errorLog.record('error', new Error('disk full'));
    const { result } = await renderHook(() => useErrorLogActions(), { wrapper: TestProviders });
    expect(keysOf(result.current)).toEqual(['share', 'clear']);

    await act(async () => required(result.current[1], 'a clear action').onPress());
    await userEvent.press(await screen.findByRole('button', { name: fr.errorLog.clearConfirm }));

    await waitFor(() => expect(keysOf(result.current)).toEqual(['share']));
    expect(testApp().errorLog.count()).toBe(0);
    expect(required(result.current[0], 'a share action').disabled).toBe(true);
  });
});
