import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Pressable, Text } from 'react-native';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import { DomainError } from '@/domain/errors';
import fr from '@/i18n/fr';
import { renderApp, TestProviders } from '@/test/render';
import { resetRouter, setFocused } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { useAction } from '@/hooks/useAction';
import { useErrorMessage } from '@/hooks/useErrorMessage';

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('useErrorMessage', () => {
  it('names the broken rule, and hides anything else behind the fallback, logged', async () => {
    const { result } = await renderHook(() => useErrorMessage(), { wrapper: TestProviders });
    const errorMessage = result.current;

    expect(errorMessage(new DomainError('nameTaken'))).toBe(fr.errors.nameTaken);
    expect(testApp().errorLog.count()).toBe(0);
    expect(errorMessage(new Error('SQLITE_BUSY: database is locked'))).toBe(fr.errors.actionFailed);
    expect(errorMessage(new Error('x'), fr.errors.saveFailed)).toBe(fr.errors.saveFailed);
    expect(testApp().errorLog.count()).toBe(2);
  });
});

function Harness({ action }: { action: () => Promise<unknown> }) {
  const [run, busy] = useAction(action);
  return (
    <Pressable onPress={run} accessibilityRole="button">
      <Text>{busy ? 'busy' : 'idle'}</Text>
    </Pressable>
  );
}

describe('useAction', () => {
  it('ignores taps while the action runs', async () => {
    let finish = () => {};
    const action = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await renderApp(<Harness action={action} />);
    await userEvent.press(screen.getByRole('button'));
    await userEvent.press(screen.getByRole('button'));
    expect(action).toHaveBeenCalledTimes(1);
    expect(screen.getByText('busy')).toBeOnTheScreen();
    finish();
    await waitFor(() => expect(screen.getByText('idle')).toBeOnTheScreen());
  });

  it('stays busy after an action that leaves the screen, until the screen is focused again', async () => {
    // Blurring the screen stands for the router.replace that ends « Revanche » or « Lancer ».
    const action = jest.fn(async () => setFocused(false));
    await renderApp(<Harness action={action} />);
    await userEvent.press(screen.getByRole('button'));
    await act(async () => {});
    await userEvent.press(screen.getByRole('button'));
    expect(action).toHaveBeenCalledTimes(1);
    expect(screen.getByText('busy')).toBeOnTheScreen();
    await act(async () => setFocused(true));
    expect(screen.getByText('idle')).toBeOnTheScreen();
  });

  it('tells the user when the action fails', async () => {
    await renderApp(<Harness action={() => Promise.reject(new Error('disk full'))} />);
    await userEvent.press(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByText(fr.errors.actionFailed)).toBeOnTheScreen());
    expect(screen.queryByText('disk full')).toBeNull();
  });

  it('frees its button and tells the user when the action throws before it starts waiting', async () => {
    function action(): Promise<void> {
      throw new Error('bug before any await');
    }
    await renderApp(<Harness action={action} />);
    await userEvent.press(screen.getByRole('button', { name: 'idle' }));

    await waitFor(() => expect(screen.getByText(fr.errors.actionFailed)).toBeOnTheScreen());
    expect(screen.getByText('idle')).toBeOnTheScreen();
  });
});
