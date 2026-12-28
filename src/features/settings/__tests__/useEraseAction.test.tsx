import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { useEraseAction } from '@/features/settings/hooks/useEraseAction';
import { openDialogs } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

/** Presses the erase row, collecting what the settings are told to show: `undefined` is a notice taken down. */
async function pressErase(): Promise<(NoticeContent | undefined)[]> {
  const told: (NoticeContent | undefined)[] = [];
  const { result } = await renderHook(() => useEraseAction((notice) => told.push(notice)), { wrapper: TestProviders });
  await act(async () => result.current.onPress());
  return told;
}

beforeEach(async () => {
  resetApp();
  await testApp().services.players.save({ name: 'Ana', avatar: 'superhero' });
});

describe('useEraseAction', () => {
  it('erases everything once the user confirms, and says so in the screen', async () => {
    const told = await pressErase();

    await userEvent.press(await screen.findByRole('button', { name: fr.erase.confirm }));

    await waitFor(() => expect(told.at(-1)).toEqual({ kind: 'success', title: fr.erase.done, message: fr.erase.doneBody }));
    expect(testApp().store.getState().players).toEqual([]);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('keeps the data and says nothing when the user cancels', async () => {
    const told = await pressErase();

    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(testApp().store.getState().players).toHaveLength(1);
    expect(told.filter(Boolean)).toEqual([]);
  });

  it('tells the user when the erasure failed', async () => {
    testApp().db.runInTransaction = () => Promise.reject(new Error('disk full'));
    const told = await pressErase();

    await userEvent.press(await screen.findByRole('button', { name: fr.erase.confirm }));

    expect(await screen.findByText(fr.erase.failed)).toBeOnTheScreen();
    expect(testApp().store.getState().players).toHaveLength(1);
    expect(told.filter(Boolean)).toEqual([]);
  });

  it('tells the user when the error log could not be cleared', async () => {
    testApp().errorLog.clear = () => {
      throw new Error('Error log not cleared');
    };
    const told = await pressErase();

    await userEvent.press(await screen.findByRole('button', { name: fr.erase.confirm }));

    expect(await screen.findByText(fr.erase.failed)).toBeOnTheScreen();
    expect(told.filter(Boolean)).toEqual([]);
  });
});
